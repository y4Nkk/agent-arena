import { useState, useCallback, useEffect } from "react";
import styles from "./config.json";
import VenueScene from "./scene/VenueScene";
import { generateMockReply } from "./utils/mock";
import { sendMessage, isApiConfigured } from "./utils/api";
import { useInterviewTimer } from "./hooks/useInterviewTimer";
import { playSendSound, playReceiveSound } from "./utils/sounds";

const STORAGE_KEY = "ai-interview-arena-v3";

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
  const { elapsed, formatted: timerFormatted, reset: resetTimer } = useInterviewTimer(!!activeStyleId);

  const activeStyle = activeStyleId
    ? styles.find((s) => s.id === activeStyleId)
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
        if (isApiConfigured()) {
          reply = await sendMessage(
            text,
            [...(allMessages[activeStyleId] || []), userMsg],
            activeStyle
          );
        } else {
          await new Promise((r) => setTimeout(r, 800 + Math.random() * 1200));
          reply = generateMockReply(
            text,
            activeStyle,
            [...(allMessages[activeStyleId] || []), userMsg]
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

        setAllMessages((prev) => ({
          ...prev,
          [activeStyleId]: [
            ...(prev[activeStyleId] || []),
            createAssistantMessage(reply.content, { score: reply.score }),
          ],
        }));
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
    [activeStyleId, activeStyle, allMessages]
  );

  const handleRestart = useCallback(() => {
    if (!activeStyleId || !activeStyle) return;
    resetTimer();
    setAllMessages((prev) => ({
      ...prev,
      [activeStyleId]: [createAssistantMessage(activeStyle.openingMessage)],
    }));
  }, [activeStyleId, activeStyle, resetTimer]);

  return (
    <VenueScene
      styles={styles}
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
    />
  );
}
