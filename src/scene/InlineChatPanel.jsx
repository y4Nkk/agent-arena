import { useState, useRef, useEffect } from "react";
import { Html } from "@react-three/drei";

// SVG Icons
const RestartIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
    <path d="M3 3v5h5"/>
  </svg>
);

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const SendIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13"/>
    <polygon points="22 2 15 22 11 13 2 9 22 2"/>
  </svg>
);

const ClockIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <polyline points="12 6 12 12 16 14"/>
  </svg>
);

const CheckIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

const DoubleCheckIcon = () => (
  <svg width="14" height="12" viewBox="0 0 28 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
    <polyline points="26 6 15 17 12 14"/>
  </svg>
);

const ScoreIcon = ({ score }) => {
  if (score >= 8) {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" stroke="#16a34a" fill="none"/>
        <path d="M8 14s1.5 2 4 2 4-2 4-2" stroke="#16a34a"/>
        <line x1="9" y1="9" x2="9.01" y2="9" stroke="#16a34a" strokeWidth="3"/>
        <line x1="15" y1="9" x2="15.01" y2="9" stroke="#16a34a" strokeWidth="3"/>
      </svg>
    );
  } else if (score >= 5) {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" stroke="#ca8a04" fill="none"/>
        <line x1="8" y1="15" x2="16" y2="15" stroke="#ca8a04"/>
        <circle cx="9" cy="10" r="1" fill="#ca8a04"/>
        <circle cx="15" cy="10" r="1" fill="#ca8a04"/>
      </svg>
    );
  } else {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" stroke="#dc2626" fill="none"/>
        <path d="M16 16s-1.5-2-4-2-4 2-4 2" stroke="#dc2626"/>
        <line x1="9" y1="9" x2="9.01" y2="9" stroke="#dc2626" strokeWidth="3"/>
        <line x1="15" y1="9" x2="15.01" y2="9" stroke="#dc2626" strokeWidth="3"/>
      </svg>
    );
  }
};

const QUICK_REPLIES = [];

function formatTimestamp(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  return d.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
}

function MessageStatus({ status }) {
  if (!status) return null;
  if (status === "sent") return <CheckIcon />;
  if (status === "delivered") return <DoubleCheckIcon />;
  if (status === "read") return <span style={{ color: "#3b82f6" }}><DoubleCheckIcon /></span>;
  return null;
}

export default function InlineChatPanel({
  styleData,
  messages,
  isLoading,
  onSend,
  onClose,
  onRestart,
  lastScore,
  timerFormatted,
  interviewerTitle,
}) {
  const [input, setInput] = useState("");
  const [isHovered, setIsHovered] = useState(null);
  const [showQuickReplies, setShowQuickReplies] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  useEffect(() => {
    if (messages.some((m) => m.role === "user")) {
      setShowQuickReplies(false);
    }
  }, [messages]);

  const handleSend = (text) => {
    const val = (text || input).trim();
    if (!val || isLoading) return;
    onSend(val);
    setInput("");
    setShowQuickReplies(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const percentage = Math.min(Math.max(lastScore * 10, 0), 100);
  const accentColor = styleData.accentColor || "#2563EB";
  const bgColor = styleData.backgroundColor || "#F8FAFC";

  const getScoreColor = (score) => {
    if (score >= 8) return { bg: "#dcfce7", text: "#16a34a", border: "#86efac" };
    if (score >= 5) return { bg: "#fef9c3", text: "#ca8a04", border: "#fde047" };
    return { bg: "#fee2e2", text: "#dc2626", border: "#fca5a5" };
  };

  return (
    <Html
      position={[0, 2.8, 0]}
      center
      distanceFactor={5}
      zIndexRange={[100, 0]}
      style={{ pointerEvents: "auto" }}
    >
      <link
        href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap"
        rel="stylesheet"
      />

      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "480px",
          maxHeight: "620px",
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(20px)",
          WebkitBackdropFilter: "blur(20px)",
          borderRadius: "20px",
          border: "1px solid rgba(255, 255, 255, 0.6)",
          boxShadow: `
            0 25px 60px rgba(0, 0, 0, 0.25),
            0 0 0 1px rgba(255, 255, 255, 0.1) inset,
            0 2px 4px rgba(0, 0, 0, 0.05) inset
          `,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          fontFamily: "'Poppins', -apple-system, BlinkMacSystemFont, sans-serif",
          position: "relative",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "14px 20px",
            background: `linear-gradient(135deg, ${bgColor} 0%, ${bgColor}dd 100%)`,
            borderBottom: "1px solid rgba(0, 0, 0, 0.06)",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div style={{ position: "relative", width: "40px", height: "40px" }}>
            <img
              src={styleData.avatar}
              alt={styleData.title}
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "50%",
                border: "2.5px solid white",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
                objectFit: "cover",
              }}
            />
            <div
              style={{
                position: "absolute",
                bottom: "0",
                right: "0",
                width: "12px",
                height: "12px",
                background: "#22c55e",
                borderRadius: "50%",
                border: "2px solid white",
                boxShadow: "0 2px 4px rgba(0, 0, 0, 0.1)",
              }}
            />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: "15px", fontWeight: 600, color: "#1e293b", letterSpacing: "-0.01em" }}>
              {styleData.companyName} · {styleData.interviewerName}
            </div>
            <div style={{ fontSize: "12px", color: "#64748b", fontWeight: 400, marginTop: "2px" }}>
              {styleData.interviewType}
            </div>
          </div>
          {/* Timer */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              padding: "4px 10px",
              background: "rgba(0, 0, 0, 0.04)",
              borderRadius: "8px",
              fontSize: "12px",
              color: "#64748b",
              fontWeight: 500,
              fontFamily: "'Poppins', monospace",
            }}
          >
            <ClockIcon />
            {timerFormatted || "00:00"}
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            <button
              onClick={(e) => { e.stopPropagation(); onRestart(); }}
              title="重新开始面试"
              aria-label="重新开始面试"
              style={{
                background: isHovered === "restart" ? "rgba(0, 0, 0, 0.08)" : "rgba(0, 0, 0, 0.04)",
                border: "none",
                cursor: "pointer",
                padding: "8px",
                borderRadius: "10px",
                color: "#64748b",
                transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: isHovered === "restart" ? "rotate(-45deg) scale(1.05)" : "rotate(0) scale(1)",
              }}
              onMouseEnter={() => setIsHovered("restart")}
              onMouseLeave={() => setIsHovered(null)}
            >
              <RestartIcon />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onClose(); }}
              title="关闭面试"
              aria-label="关闭面试"
              style={{
                background: isHovered === "close" ? "rgba(239, 68, 68, 0.15)" : "rgba(239, 68, 68, 0.08)",
                border: "none",
                cursor: "pointer",
                padding: "8px",
                borderRadius: "10px",
                color: "#dc2626",
                transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: isHovered === "close" ? "scale(1.1)" : "scale(1)",
              }}
              onMouseEnter={() => setIsHovered("close")}
              onMouseLeave={() => setIsHovered(null)}
            >
              <CloseIcon />
            </button>
          </div>
        </div>

        {/* Progress */}
        <div style={{ padding: "10px 20px", background: "white", borderBottom: "1px solid rgba(0, 0, 0, 0.04)" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px", alignItems: "center" }}>
            <span style={{ fontSize: "11px", color: "#94a3b8", fontWeight: 500, letterSpacing: "0.02em", textTransform: "uppercase" }}>
              面试进度
            </span>
            <span style={{ fontSize: "12px", fontWeight: 600, color: accentColor }}>
              {percentage}%
            </span>
          </div>
          <div style={{ height: "5px", background: "#f1f5f9", borderRadius: "3px", overflow: "hidden" }}>
            <div
              style={{
                height: "100%",
                width: `${percentage}%`,
                background: `linear-gradient(90deg, ${accentColor} 0%, ${accentColor}cc 100%)`,
                borderRadius: "3px",
                transition: "width 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
                boxShadow: `0 0 8px ${accentColor}40`,
              }}
            />
          </div>
        </div>

        {/* Messages */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "14px 16px",
            background: "linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)",
            minHeight: "220px",
            maxHeight: "340px",
          }}
        >
          {messages.map((msg, i) => {
            const isUser = msg.role === "user";
            const scoreColors = msg.score !== undefined ? getScoreColor(msg.score) : null;

            return (
              <div key={i} style={{ marginBottom: "12px", animation: "fadeInUp 0.3s ease-out" }}>
                <div style={{ display: "flex", gap: "10px", justifyContent: isUser ? "flex-end" : "flex-start" }}>
                  {!isUser && (
                    <img
                      src={styleData.avatar}
                      alt=""
                      style={{
                        width: "28px",
                        height: "28px",
                        borderRadius: "50%",
                        border: "1.5px solid #e2e8f0",
                        flexShrink: 0,
                        marginTop: "2px",
                        boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)",
                        objectFit: "cover",
                      }}
                    />
                  )}
                  <div style={{ maxWidth: "78%", display: "flex", flexDirection: "column", alignItems: isUser ? "flex-end" : "flex-start" }}>
                    <div
                      style={{
                        padding: "10px 14px",
                        borderRadius: isUser ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
                        background: isUser
                          ? `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}dd 100%)`
                          : "white",
                        color: isUser ? "white" : "#1e293b",
                        border: isUser ? "none" : "1px solid #e2e8f0",
                        fontSize: "13px",
                        lineHeight: "1.6",
                        whiteSpace: "pre-wrap",
                        boxShadow: isUser
                          ? `0 4px 12px ${accentColor}30`
                          : "0 2px 8px rgba(0, 0, 0, 0.04)",
                      }}
                    >
                      {msg.content}
                      {msg.score !== undefined && scoreColors && (
                        <div
                          style={{
                            marginTop: "8px",
                            paddingTop: "8px",
                            borderTop: `1px solid ${isUser ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.06)"}`,
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                          }}
                        >
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "5px",
                              padding: "3px 9px",
                              borderRadius: "10px",
                              background: isUser ? "rgba(255,255,255,0.2)" : scoreColors.bg,
                              color: isUser ? "white" : scoreColors.text,
                              fontWeight: 500,
                              fontSize: "11px",
                              border: isUser ? "none" : `1px solid ${scoreColors.border}`,
                            }}
                          >
                            <ScoreIcon score={msg.score} />
                            {msg.score}/10
                          </span>
                        </div>
                      )}
                    </div>
                    {/* Timestamp + Status */}
                    <div style={{ display: "flex", alignItems: "center", gap: "4px", marginTop: "4px", padding: "0 4px" }}>
                      <span style={{ fontSize: "10px", color: "#94a3b8" }}>
                        {formatTimestamp(msg.timestamp)}
                      </span>
                      {isUser && (
                        <span style={{ color: msg.status === "read" ? "#3b82f6" : "#94a3b8", display: "flex" }}>
                          <MessageStatus status={msg.status} />
                        </span>
                      )}
                    </div>
                  </div>
                  {isUser && (
                    <div
                      style={{
                        width: "28px",
                        height: "28px",
                        borderRadius: "50%",
                        background: `linear-gradient(135deg, ${accentColor}20 0%, ${accentColor}10 100%)`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        marginTop: "2px",
                        border: `1.5px solid ${accentColor}30`,
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill={accentColor}>
                        <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                      </svg>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isLoading && (
            <div style={{ marginBottom: "12px", animation: "fadeInUp 0.3s ease-out" }}>
              <div style={{ display: "flex", gap: "10px", justifyContent: "flex-start" }}>
                <img
                  src={styleData.avatar}
                  alt=""
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "50%",
                    border: "1.5px solid #e2e8f0",
                    flexShrink: 0,
                    marginTop: "2px",
                    objectFit: "cover",
                  }}
                />
                <div>
                  <div
                    style={{
                      background: "white",
                      border: "1px solid #e2e8f0",
                      borderRadius: "16px 16px 16px 4px",
                      padding: "12px 16px",
                      display: "flex",
                      gap: "5px",
                      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.04)",
                    }}
                  >
                    {[0, 0.15, 0.3].map((delay) => (
                      <span
                        key={delay}
                        style={{
                          width: "7px",
                          height: "7px",
                          background: accentColor,
                          borderRadius: "50%",
                          animation: `bounce 1.2s infinite ${delay}s`,
                          opacity: 0.6,
                        }}
                      />
                    ))}
                  </div>
                  <div style={{ fontSize: "10px", color: "#94a3b8", marginTop: "4px", paddingLeft: "4px" }}>
                    {interviewerTitle || styleData.title} 正在输入...
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Quick Replies */}
          {showQuickReplies && !isLoading && messages.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "8px", paddingLeft: "38px" }}>
              {(Array.isArray(styleData?.quickReplies) ? styleData.quickReplies : []).map((reply) => (
                <button
                  key={reply}
                  onClick={() => handleSend(reply)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: "12px",
                    border: `1px solid ${accentColor}30`,
                    background: `${accentColor}08`,
                    color: accentColor,
                    fontSize: "11px",
                    fontWeight: 500,
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    fontFamily: "'Poppins', sans-serif",
                    whiteSpace: "nowrap",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = `${accentColor}18`;
                    e.currentTarget.style.borderColor = `${accentColor}50`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = `${accentColor}08`;
                    e.currentTarget.style.borderColor = `${accentColor}30`;
                  }}
                >
                  {reply}
                </button>
              ))}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div style={{ padding: "14px 16px", background: "white", borderTop: "1px solid rgba(0, 0, 0, 0.06)" }}>
          <div style={{ display: "flex", gap: "10px", alignItems: "flex-end" }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="输入你的回答..."
              rows={1}
              disabled={isLoading}
              aria-label="输入面试回答"
              style={{
                flex: 1,
                resize: "none",
                borderRadius: "14px",
                border: "1.5px solid #e2e8f0",
                padding: "10px 14px",
                fontSize: "13px",
                outline: "none",
                fontFamily: "'Poppins', sans-serif",
                lineHeight: "1.5",
                transition: "all 0.2s ease",
                background: isLoading ? "#f8fafc" : "white",
                color: "#1e293b",
                minHeight: "42px",
                maxHeight: "80px",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = accentColor;
                e.target.style.boxShadow = `0 0 0 3px ${accentColor}15`;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "#e2e8f0";
                e.target.style.boxShadow = "none";
              }}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              aria-label="发送消息"
              style={{
                padding: "10px 18px",
                background: input.trim() && !isLoading
                  ? `linear-gradient(135deg, ${accentColor} 0%, ${accentColor}dd 100%)`
                  : "#e2e8f0",
                color: input.trim() && !isLoading ? "white" : "#94a3b8",
                border: "none",
                borderRadius: "14px",
                fontSize: "13px",
                fontWeight: 600,
                cursor: input.trim() && !isLoading ? "pointer" : "not-allowed",
                transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                fontFamily: "'Poppins', sans-serif",
                minHeight: "42px",
                boxShadow: input.trim() && !isLoading ? `0 4px 12px ${accentColor}25` : "none",
                transform: input.trim() && !isLoading && isHovered === "send" ? "scale(1.02)" : "scale(1)",
              }}
              onMouseEnter={() => setIsHovered("send")}
              onMouseLeave={() => setIsHovered(null)}
            >
              <SendIcon />
              发送
            </button>
          </div>
        </div>
      </div>

      <style>
        {`
          @keyframes bounce {
            0%, 80%, 100% { transform: translateY(0); }
            40% { transform: translateY(-8px); }
          }
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}
      </style>
    </Html>
  );
}
