import { useState, useCallback, useEffect, useMemo } from "react";
import styles from "./config.json";
import VenueScene from "./scene/VenueScene";
import { generateMockReply } from "./utils/mock";
import { sendMessage, isApiConfigured } from "./utils/api";
import { useInterviewTimer } from "./hooks/useInterviewTimer";
import { playSendSound, playReceiveSound } from "./utils/sounds";
import { loadKnowledge, saveKnowledge } from "./utils/knowledge";
import {
  loadMemory,
  saveMemory,
  updateInterviewMemory,
  resetInterviewMemory,
} from "./utils/memory";
import {
  loadCustomAgents,
  saveCustomAgents,
  addCustomAgent,
  updateCustomAgent,
  deleteCustomAgent,
} from "./utils/customAgents";

const STORAGE_KEY = "agent-arena-v1";

function createAssistantMessage(content, extra = {}) {
  return { role: "assistant", content, timestamp: Date.now(), ...extra };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export default function App() {
  const [activeStyleId, setActiveStyleId] = useState(null);
  const [allMessages, setAllMessages] = useState(() => {
    const saved = loadState();
    return saved.allMessages || {};
  });
  const [isLoading, setIsLoading] = useState(false);
  // 知识库状态(简历+经历)
  const [knowledge, setKnowledge] = useState(() => loadKnowledge());
  // 记忆库状态(跨 Agent 记忆链)
  const [memory, setMemory] = useState(() => loadMemory());
  // 自定义 Agent 状态(与内置 9 官合并为完整列表)
  const [customAgents, setCustomAgents] = useState(() => loadCustomAgents());
  const { formatted: timerFormatted, reset: resetTimer } = useInterviewTimer(!!activeStyleId);

  // 合并内置 + 自定义 Agent(单一来源,下游统一消费)
  const allAgents = useMemo(() => [...styles, ...customAgents], [customAgents]);

  const activeStyle = activeStyleId
    ? allAgents.find((s) => s.id === activeStyleId)
    : null;
  const messages = activeStyleId ? allMessages[activeStyleId] || [] : [];
  const lastScore =
    messages.length > 0
      ? [...messages].reverse().find((m) => m.score !== undefined)?.score ?? 0
      : 0;

  useEffect(() => {
    saveState({ allMessages });
  }, [allMessages]);

  // 初始化每个角色的 greeting
  useEffect(() => {
    styles.forEach((s) => {
      if (!allMessages[s.id]) {
        setAllMessages((prev) => ({
          ...prev,
          [s.id]: [createAssistantMessage(s.openingMessage)],
        }));
      }
    });
  }, []);

  const handleSelectPod = useCallback(
    (id) => {
      setActiveStyleId(id);
      if (!allMessages[id]) {
        setAllMessages((prev) => ({
          ...prev,
          [id]: [createAssistantMessage(styles.find((s) => s.id === id).openingMessage)],
        }));
      }
    },
    [allMessages]
  );

  const handleCloseChat = useCallback(() => {
    setActiveStyleId(null);
  }, []);

  const handleSend = useCallback(
    async (text) => {
      if (!activeStyleId || !activeStyle) return;

      const userMsg = { role: "user", content: text, timestamp: Date.now(), status: "sent" };
      setAllMessages((prev) => ({
        ...prev,
        [activeStyleId]: [...(prev[activeStyleId] || []), userMsg],
      }));
      setIsLoading(true);
      playSendSound();

      // Mark as delivered after 300ms
      setTimeout(() => {
        setAllMessages((prev) => {
          const msgs = prev[activeStyleId] || [];
          const lastIdx = msgs.length - 1;
          if (msgs[lastIdx]?.role === "user" && msgs[lastIdx]?.status === "sent") {
            const updated = [...msgs];
            updated[lastIdx] = { ...updated[lastIdx], status: "delivered" };
            return { ...prev, [activeStyleId]: updated };
          }
          return prev;
        });
      }, 300);

      try {
        let reply;
        // 注入上下文:知识库 + 记忆库
        const context = { knowledge, memory };
        if (isApiConfigured()) {
          reply = await sendMessage(
            text,
            [...(allMessages[activeStyleId] || []), userMsg],
            activeStyle,
            context
          );
        } else {
          await new Promise((r) => setTimeout(r, 800 + Math.random() * 1200));
          reply = generateMockReply(
            text,
            activeStyle,
            [...(allMessages[activeStyleId] || []), userMsg],
            context
          );
        }

        // Mark user message as read
        setAllMessages((prev) => {
          const msgs = prev[activeStyleId] || [];
          const updated = msgs.map((m) =>
            m.role === "user" && m.status === "delivered" ? { ...m, status: "read" } : m
          );
          return { ...prev, [activeStyleId]: updated };
        });

        playReceiveSound();

        const assistantMsg = createAssistantMessage(reply.content, { score: reply.score });
        setAllMessages((prev) => ({
          ...prev,
          [activeStyleId]: [...(prev[activeStyleId] || []), assistantMsg],
        }));

        // 更新记忆库(跨 Agent 记忆链)
        setMemory((prev) => {
          const next = updateInterviewMemory(prev, activeStyle, reply);
          saveMemory(next);
          return next;
        });
      } catch (err) {
        setAllMessages((prev) => ({
          ...prev,
          [activeStyleId]: [
            ...(prev[activeStyleId] || []),
            createAssistantMessage(activeStyle.errorMessage, { score: 0 }),
          ],
        }));
      } finally {
        setIsLoading(false);
      }
    },
    [activeStyleId, activeStyle, allMessages, knowledge, memory]
  );

  const handleRestart = useCallback(() => {
    if (!activeStyleId || !activeStyle) return;
    resetTimer();
    setAllMessages((prev) => ({
      ...prev,
      [activeStyleId]: [createAssistantMessage(activeStyle.openingMessage)],
    }));
    // 同步重置该场面试的记忆条目(对话被清空,记忆也应清空)
    setMemory((prev) => {
      const next = resetInterviewMemory(prev, activeStyleId);
      saveMemory(next);
      return next;
    });
  }, [activeStyleId, activeStyle, resetTimer]);

  // 档案室:保存知识库
  const handleSaveKnowledge = useCallback((next) => {
    setKnowledge(next);
    saveKnowledge(next);
  }, []);

  // 档案室:重置单场面试记忆
  const handleResetInterviewMemory = useCallback((styleId) => {
    setMemory((prev) => {
      const next = resetInterviewMemory(prev, styleId);
      saveMemory(next);
      return next;
    });
  }, []);

  // 自定义 Agent CRUD
  const handleAddAgent = useCallback((newAgent) => {
    setCustomAgents((prev) => {
      const next = addCustomAgent(prev, newAgent);
      saveCustomAgents(next);
      return next;
    });
  }, []);

  const handleUpdateAgent = useCallback((id, patch) => {
    setCustomAgents((prev) => {
      const next = updateCustomAgent(prev, id, patch);
      saveCustomAgents(next);
      return next;
    });
  }, []);

  const handleDeleteAgent = useCallback((id) => {
    setCustomAgents((prev) => {
      const next = deleteCustomAgent(prev, id);
      saveCustomAgents(next);
      return next;
    });
    // 若删除的是当前激活的 Agent,关闭对话
    if (activeStyleId === id) {
      setActiveStyleId(null);
    }
  }, [activeStyleId]);

  return (
    <VenueScene
      agents={allAgents}
      activeId={activeStyleId}
      onSelectPod={handleSelectPod}
      onCloseChat={handleCloseChat}
      messages={messages}
      isLoading={isLoading}
      onSend={handleSend}
      onRestart={handleRestart}
      lastScore={lastScore}
      timerFormatted={timerFormatted}
      activeStyle={activeStyle}
      knowledge={knowledge}
      memory={memory}
      onSaveKnowledge={handleSaveKnowledge}
      onResetInterviewMemory={handleResetInterviewMemory}
      customAgents={customAgents}
      onAddAgent={handleAddAgent}
      onUpdateAgent={handleUpdateAgent}
      onDeleteAgent={handleDeleteAgent}
    />
  );
}
