import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  createEmptyAgent,
  ACCENT_COLOR_PRESETS,
  isCustomAgent,
} from "../utils/customAgents";

// Agent 管理面板 —— 独立面板(从主界面底部"Agent"按钮进入)
// 列表区:内置 9 官只读 + 自定义可编辑/删除
// 编辑区:完整字段表单(含 mockReply 4 个数组)

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 1000,
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
    padding: "16px 16px 96px",
  },
  backdrop: {
    position: "absolute",
    inset: 0,
    background: "rgba(61, 46, 31, 0.4)",
    backdropFilter: "blur(8px)",
    WebkitBackdropFilter: "blur(8px)",
  },
  panel: {
    position: "relative",
    width: "100%",
    maxWidth: "820px",
    maxHeight: "calc(100vh - 120px)",
    background: "linear-gradient(180deg, #FDFBF7 0%, #F8F2E8 100%)",
    borderRadius: "20px 20px 12px 12px",
    border: "1px solid rgba(200, 169, 110, 0.15)",
    boxShadow: "0 24px 64px rgba(139, 115, 85, 0.2), 0 4px 16px rgba(0,0,0,0.06)",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    animation: "panelAppear 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
    zIndex: 1,
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "18px 24px",
    borderBottom: "1px solid rgba(200, 169, 110, 0.1)",
    flexShrink: 0,
  },
  title: {
    fontSize: "16px",
    fontWeight: 600,
    color: "#3D2E1F",
    fontFamily: "'Inter', -apple-system, sans-serif",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  closeBtn: {
    width: "32px",
    height: "32px",
    borderRadius: "8px",
    border: "none",
    background: "rgba(139, 115, 85, 0.06)",
    color: "#8B7355",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.2s ease",
  },
  body: {
    flex: 1,
    overflowY: "auto",
    padding: "20px 24px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  footer: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "12px 24px",
    borderTop: "1px solid rgba(200, 169, 110, 0.1)",
    background: "rgba(139, 115, 85, 0.03)",
    flexShrink: 0,
  },
  field: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "12px",
    fontWeight: 500,
    color: "#5C4F43",
    fontFamily: "'Inter', -apple-system, sans-serif",
  },
  input: {
    width: "100%",
    padding: "10px 14px",
    borderRadius: "10px",
    border: "1.5px solid rgba(200, 169, 110, 0.2)",
    background: "rgba(255, 255, 255, 0.7)",
    fontSize: "13px",
    color: "#3D2E1F",
    outline: "none",
    fontFamily: "'Inter', -apple-system, sans-serif",
    transition: "all 0.2s ease",
    boxSizing: "border-box",
  },
  textarea: {
    width: "100%",
    padding: "10px 14px",
    borderRadius: "10px",
    border: "1.5px solid rgba(200, 169, 110, 0.2)",
    background: "rgba(255, 255, 255, 0.7)",
    fontSize: "13px",
    color: "#3D2E1F",
    outline: "none",
    fontFamily: "'Inter', -apple-system, sans-serif",
    transition: "all 0.2s ease",
    boxSizing: "border-box",
    resize: "vertical",
    minHeight: "60px",
    lineHeight: "1.5",
  },
  row: {
    display: "flex",
    gap: "12px",
  },
  card: {
    padding: "14px",
    borderRadius: "12px",
    background: "rgba(139, 115, 85, 0.04)",
    border: "1px solid rgba(200, 169, 110, 0.1)",
  },
};

const inputFocusStyle = {
  borderColor: "#C8A96E",
  background: "rgba(255, 255, 255, 0.95)",
  boxShadow: "0 0 0 3px rgba(200, 169, 110, 0.1)",
};
function focusHandler(e) {
  Object.assign(e.target.style, inputFocusStyle);
}
function blurHandler(e) {
  e.target.style.borderColor = "rgba(200, 169, 110, 0.2)";
  e.target.style.background = "rgba(255, 255, 255, 0.7)";
  e.target.style.boxShadow = "none";
}

// 多行文本 -> 数组(每行一条)
function textToArr(text) {
  return text.split("\n").map((s) => s.trim()).filter(Boolean);
}
function arrToText(arr) {
  return Array.isArray(arr) ? arr.join("\n") : "";
}

// 列表项
function AgentListItem({ agent, onEdit, onDelete, isSelected }) {
  const custom = isCustomAgent(agent);
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "12px 14px",
        borderRadius: "12px",
        background: isSelected ? "rgba(200, 169, 110, 0.1)" : "rgba(255, 255, 255, 0.5)",
        border: isSelected
          ? "1.5px solid #C8A96E"
          : "1.5px solid rgba(200, 169, 110, 0.12)",
        transition: "all 0.2s ease",
        cursor: custom ? "pointer" : "default",
      }}
      onClick={() => custom && onEdit(agent)}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "10px", flex: 1, minWidth: 0 }}>
        <div
          style={{
            width: "36px",
            height: "36px",
            borderRadius: "8px",
            background: `${agent.accentColor}20`,
            border: `1.5px solid ${agent.accentColor}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "14px",
            fontWeight: 700,
            color: agent.accentColor,
            flexShrink: 0,
          }}
        >
          {agent.agentName?.[0] || "?"}
        </div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: "13px", fontWeight: 600, color: "#3D2E1F", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {agent.title}
          </div>
          <div style={{ fontSize: "11px", color: "#8B7355", marginTop: "2px" }}>
            {agent.companyName} · {agent.interviewType}
          </div>
        </div>
      </div>
      <div style={{ display: "flex", gap: "6px", flexShrink: 0 }}>
        {!custom && (
          <span style={{ fontSize: "10px", color: "#B8A88A", padding: "3px 8px", background: "rgba(139, 115, 85, 0.06)", borderRadius: "6px" }}>
            内置
          </span>
        )}
        {custom && onDelete && (
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(agent.id); }}
            title="删除"
            style={{
              width: "28px",
              height: "28px",
              borderRadius: "6px",
              border: "none",
              background: "rgba(220, 38, 38, 0.08)",
              color: "#dc2626",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(220, 38, 38, 0.15)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(220, 38, 38, 0.08)"; }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-2 14a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2L5 6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

// 字段编辑器
function FieldEditor({ draft, setDraft }) {
  const update = (field, value) => setDraft((prev) => ({ ...prev, [field]: value }));
  const updateMock = (key, value) => setDraft((prev) => ({
    ...prev,
    mockReply: { ...prev.mockReply, [key]: value },
  }));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
      {/* 基本信息 */}
      <div style={styles.card}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "#3D2E1F", marginBottom: "12px" }}>
          基本信息
        </div>
        <div style={{ ...styles.row, marginBottom: "12px" }}>
          <div style={{ ...styles.field, flex: 1 }}>
            <label style={styles.label}>Agent 姓名 *</label>
            <input style={styles.input} value={draft.agentName}
              onChange={(e) => update("agentName", e.target.value)}
              onFocus={focusHandler} onBlur={blurHandler} placeholder="如:张明" />
          </div>
          <div style={{ ...styles.field, flex: 1 }}>
            <label style={styles.label}>Agent 职位 *</label>
            <input style={styles.input} value={draft.agentTitle}
              onChange={(e) => update("agentTitle", e.target.value)}
              onFocus={focusHandler} onBlur={blurHandler} placeholder="如:技术总监" />
          </div>
        </div>
        <div style={{ ...styles.row, marginBottom: "12px" }}>
          <div style={{ ...styles.field, flex: 1 }}>
            <label style={styles.label}>公司名称 *</label>
            <input style={styles.input} value={draft.companyName}
              onChange={(e) => update("companyName", e.target.value)}
              onFocus={focusHandler} onBlur={blurHandler} placeholder="如:星辰科技" />
          </div>
          <div style={{ ...styles.field, flex: 1 }}>
            <label style={styles.label}>角色标签</label>
            <input style={styles.input} value={draft.roleBadge}
              onChange={(e) => update("roleBadge", e.target.value)}
              onFocus={focusHandler} onBlur={blurHandler} placeholder="如:技术/压力/终面" />
          </div>
        </div>
        <div style={{ ...styles.row, marginBottom: "12px" }}>
          <div style={{ ...styles.field, flex: 1 }}>
            <label style={styles.label}>面试类型</label>
            <input style={styles.input} value={draft.interviewType}
              onChange={(e) => update("interviewType", e.target.value)}
              onFocus={focusHandler} onBlur={blurHandler} placeholder="如:技术深度面" />
          </div>
          <div style={{ ...styles.field, flex: 1 }}>
            <label style={styles.label}>面试名称</label>
            <input style={styles.input} value={draft.name}
              onChange={(e) => update("name", e.target.value)}
              onFocus={focusHandler} onBlur={blurHandler} placeholder="如:技术深度面(留空则用姓名)" />
          </div>
        </div>
        <div style={styles.field}>
          <label style={styles.label}>公司简介</label>
          <textarea style={styles.textarea} value={draft.companyIntro}
            onChange={(e) => update("companyIntro", e.target.value)}
            onFocus={focusHandler} onBlur={blurHandler} placeholder="公司业务与面试风格简介" />
        </div>
      </div>

      {/* 视觉配置 */}
      <div style={styles.card}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "#3D2E1F", marginBottom: "12px" }}>
          主题色(3D 工位发光 + 对话界面强调色)
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {ACCENT_COLOR_PRESETS.map((c) => {
            const isActive = draft.accentColor === c.value;
            return (
              <button key={c.value} onClick={() => update("accentColor", c.value)}
                title={c.label}
                style={{
                  width: "36px", height: "36px", borderRadius: "10px",
                  border: isActive ? "2px solid #3D2E1F" : "2px solid transparent",
                  background: c.value, cursor: "pointer",
                  boxShadow: isActive ? "0 0 0 2px #C8A96E40" : "none",
                  transition: "all 0.2s ease",
                  transform: isActive ? "scale(1.1)" : "scale(1)",
                }}
              />
            );
          })}
        </div>
      </div>

      {/* 面试内容 */}
      <div style={styles.card}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "#3D2E1F", marginBottom: "12px" }}>
          面试内容
        </div>
        <div style={{ ...styles.field, marginBottom: "12px" }}>
          <label style={styles.label}>考察重点(每行一条)</label>
          <textarea style={styles.textarea} value={arrToText(draft.evaluationFocus)}
            onChange={(e) => update("evaluationFocus", textToArr(e.target.value))}
            onFocus={focusHandler} onBlur={blurHandler}
            placeholder={"技术栈\n项目实现\n排障能力"} />
        </div>
        <div style={{ ...styles.field, marginBottom: "12px" }}>
          <label style={styles.label}>系统提示词(System Prompt)*</label>
          <textarea style={{ ...styles.textarea, minHeight: "100px" }} value={draft.systemPrompt}
            onChange={(e) => update("systemPrompt", e.target.value)}
            onFocus={focusHandler} onBlur={blurHandler}
            placeholder="你是一位由 Agent 驱动的 AI 面试官,负责考察..." />
        </div>
        <div style={{ ...styles.field, marginBottom: "12px" }}>
          <label style={styles.label}>开场白 *</label>
          <textarea style={styles.textarea} value={draft.openingMessage}
            onChange={(e) => update("openingMessage", e.target.value)}
            onFocus={focusHandler} onBlur={blurHandler}
            placeholder="你好,我是XX公司的..." />
        </div>
        <div style={styles.field}>
          <label style={styles.label}>错误提示</label>
          <input style={styles.input} value={draft.errorMessage}
            onChange={(e) => update("errorMessage", e.target.value)}
            onFocus={focusHandler} onBlur={blurHandler}
            placeholder="当前面试连接中断了,请稍后重试。" />
        </div>
      </div>

      {/* 快捷回复 */}
      <div style={styles.card}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "#3D2E1F", marginBottom: "12px" }}>
          快捷回复(每行一条,显示在对话输入框上方)
        </div>
        <textarea style={styles.textarea} value={arrToText(draft.quickReplies)}
          onChange={(e) => update("quickReplies", textToArr(e.target.value))}
          onFocus={focusHandler} onBlur={blurHandler}
          placeholder={"我先做自我介绍\n我讲最近的项目"} />
      </div>

      {/* 离线模拟回复 */}
      <div style={styles.card}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "#3D2E1F", marginBottom: "4px" }}>
          离线模拟回复
        </div>
        <div style={{ fontSize: "11px", color: "#B8A88A", marginBottom: "12px" }}>
          未配置 API Key 时启用离线模式,按评分档位返回这些回复(每行一条)
        </div>
        <div style={{ ...styles.field, marginBottom: "12px" }}>
          <label style={styles.label}>高分回复(8-10 分)</label>
          <textarea style={styles.textarea} value={arrToText(draft.mockReply.high)}
            onChange={(e) => updateMock("high", textToArr(e.target.value))}
            onFocus={focusHandler} onBlur={blurHandler}
            placeholder={"你的回答结构清晰,技术细节到位。"} />
        </div>
        <div style={{ ...styles.field, marginBottom: "12px" }}>
          <label style={styles.label}>中分回复(5-7 分)</label>
          <textarea style={styles.textarea} value={arrToText(draft.mockReply.medium)}
            onChange={(e) => updateMock("medium", textToArr(e.target.value))}
            onFocus={focusHandler} onBlur={blurHandler}
            placeholder={"方向对,但细节还不够具体。"} />
        </div>
        <div style={{ ...styles.field, marginBottom: "12px" }}>
          <label style={styles.label}>低分回复(0-4 分)</label>
          <textarea style={styles.textarea} value={arrToText(draft.mockReply.low)}
            onChange={(e) => updateMock("low", textToArr(e.target.value))}
            onFocus={focusHandler} onBlur={blurHandler}
            placeholder={"回答过于笼统,无法判断你的能力。"} />
        </div>
        <div style={styles.field}>
          <label style={styles.label}>追问问题(轮换使用)</label>
          <textarea style={styles.textarea} value={arrToText(draft.mockReply.followUps)}
            onChange={(e) => updateMock("followUps", textToArr(e.target.value))}
            onFocus={focusHandler} onBlur={blurHandler}
            placeholder={"请补充一个具体例子。\n你当时是怎么决策的?"} />
        </div>
      </div>
    </div>
  );
}

export default function AgentPanel({
  isOpen,
  onClose,
  builtinAgents,
  customAgents,
  onAdd,
  onUpdate,
  onDelete,
}) {
  const [mode, setMode] = useState("list"); // "list" | "edit"
  const [editingId, setEditingId] = useState(null); // null = 新建
  const [draft, setDraft] = useState(null);

  // 打开面板时重置到列表
  useEffect(() => {
    if (isOpen) {
      setMode("list");
      setEditingId(null);
      setDraft(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleNew = () => {
    const empty = createEmptyAgent();
    setDraft(empty);
    setEditingId(null);
    setMode("edit");
  };

  const handleEdit = (agent) => {
    setDraft({ ...agent });
    setEditingId(agent.id);
    setMode("edit");
  };

  const handleSave = () => {
    if (!draft) return;
    // 必填校验
    if (!draft.agentName.trim() || !draft.companyName.trim() || !draft.systemPrompt.trim() || !draft.openingMessage.trim()) {
      alert("请填写:Agent 姓名、公司名称、系统提示词、开场白");
      return;
    }
    if (editingId) {
      onUpdate(editingId, draft);
    } else {
      onAdd(draft);
    }
    setMode("list");
    setEditingId(null);
    setDraft(null);
  };

  const handleCancel = () => {
    setMode("list");
    setEditingId(null);
    setDraft(null);
  };

  const handleDelete = (id) => {
    if (confirm("删除这位自定义 Agent?相关对话记录会保留,但 Agent 将不再出现在会场。")) {
      onDelete(id);
    }
  };

  const isEditingExisting = editingId !== null;
  const customCount = customAgents.length;

  return createPortal(
    <>
      <div style={styles.overlay}>
        <div style={styles.backdrop} onClick={onClose} />
        <div style={styles.panel}>
          {/* Header */}
          <div style={styles.header}>
            <div style={styles.title}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C8A96E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="8.5" cy="7" r="4" />
                <line x1="20" y1="8" x2="20" y2="14" />
                <line x1="23" y1="11" x2="17" y2="11" />
              </svg>
              {mode === "list" ? "Agent 管理" : (isEditingExisting ? "编辑 Agent" : "新建 Agent")}
            </div>
            <button style={styles.closeBtn} onClick={onClose} title="关闭">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Body */}
          <div style={styles.body}>
            {mode === "list" ? (
              <>
                {/* 自定义 Agent 区 */}
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
                    <div style={{ fontSize: "12px", fontWeight: 600, color: "#5C4F43", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                      自定义 Agent ({customCount})
                    </div>
                    <button onClick={handleNew}
                      style={{
                        padding: "6px 14px", borderRadius: "8px", border: "none",
                        background: "#C8A96E", color: "#FFFFFF", fontSize: "12px",
                        fontWeight: 600, cursor: "pointer", fontFamily: "'Inter', sans-serif",
                        display: "flex", alignItems: "center", gap: "4px",
                        transition: "all 0.2s ease",
                        boxShadow: "0 2px 8px rgba(200, 169, 110, 0.25)",
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = "#B8993E"; e.currentTarget.style.transform = "translateY(-1px)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = "#C8A96E"; e.currentTarget.style.transform = "translateY(0)"; }}
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                        <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                      新建
                    </button>
                  </div>
                  {customCount === 0 ? (
                    <div style={{ padding: "24px", textAlign: "center", color: "#B8A88A", fontSize: "12px", background: "rgba(255,255,255,0.4)", borderRadius: "12px", border: "1px dashed rgba(200,169,110,0.2)" }}>
                      还没有自定义 Agent,点击"新建"创建一位
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      {customAgents.map((it) => (
                        <AgentListItem key={it.id} agent={it}
                          onEdit={handleEdit} onDelete={handleDelete}
                          isSelected={editingId === it.id && mode === "edit"} />
                      ))}
                    </div>
                  )}
                </div>

                {/* 内置 Agent 区(只读) */}
                <div>
                  <div style={{ fontSize: "12px", fontWeight: 600, color: "#5C4F43", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: "10px" }}>
                    内置 Agent ({builtinAgents.length}) · 只读
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {builtinAgents.map((it) => (
                      <AgentListItem key={it.id} agent={it} onEdit={() => {}} onDelete={null} isSelected={false} />
                    ))}
                  </div>
                </div>
              </>
            ) : (
              draft && <FieldEditor draft={draft} setDraft={setDraft} />
            )}
          </div>

          {/* Footer */}
          <div style={styles.footer}>
            <div style={{ fontSize: "11px", color: "#B8A88A" }}>
              {mode === "list" && `共 ${builtinAgents.length + customCount} 位 Agent · 自定义 ${customCount} 位`}
              {mode === "edit" && (isEditingExisting ? "编辑模式 · 修改后点击保存生效" : "新建模式 · 填写完成后点击保存")}
            </div>
            {mode === "edit" && (
              <div style={{ display: "flex", gap: "8px" }}>
                <button onClick={handleCancel}
                  style={{
                    padding: "8px 18px", borderRadius: "10px",
                    border: "1.5px solid rgba(200, 169, 110, 0.2)",
                    background: "transparent", color: "#5C4F43",
                    fontSize: "13px", fontWeight: 500, cursor: "pointer",
                    fontFamily: "'Inter', sans-serif", transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(139,115,85,0.06)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }}
                >
                  取消
                </button>
                <button onClick={handleSave}
                  style={{
                    padding: "8px 22px", borderRadius: "10px", border: "none",
                    background: "#C8A96E", color: "#FFFFFF",
                    fontSize: "13px", fontWeight: 600, cursor: "pointer",
                    fontFamily: "'Inter', sans-serif", transition: "all 0.2s ease",
                    boxShadow: "0 2px 8px rgba(200, 169, 110, 0.25)",
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "#B8993E"; e.currentTarget.style.transform = "translateY(-1px)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "#C8A96E"; e.currentTarget.style.transform = "translateY(0)"; }}
                >
                  保存
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes panelAppear {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </>,
    document.body
  );
}
