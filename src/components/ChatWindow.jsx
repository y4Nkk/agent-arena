import { useState, useRef, useEffect } from "react";

// SVG Icons
const SendIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

const CloseIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const RestartIcon = () => (
  <svg
    width="15"
    height="15"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

const ClockIcon = () => (
  <svg
    width="13"
    height="13"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const MicIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
    <line x1="12" y1="19" x2="12" y2="23" />
    <line x1="8" y1="23" x2="16" y2="23" />
  </svg>
);

const CheckIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const DoubleCheckIcon = () => (
  <svg
    width="14"
    height="12"
    viewBox="0 0 28 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20 6 9 17 4 12" />
    <polyline points="26 6 15 17 12 14" />
  </svg>
);

const ScoreIcon = ({ score }) => {
  if (score >= 8) {
    return (
      <svg width="14" height="14" viewBox="0 0 24 24" fill="#16a34a">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
      </svg>
    );
  } else if (score >= 5) {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#ca8a04"
        strokeWidth="2"
      >
        <circle cx="12" cy="12" r="10" />
        <line x1="8" y1="15" x2="16" y2="15" />
        <circle cx="9" cy="10" r="1" fill="#ca8a04" />
        <circle cx="15" cy="10" r="1" fill="#ca8a04" />
      </svg>
    );
  } else {
    return (
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#dc2626"
        strokeWidth="2"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M16 16s-1.5-2-4-2-4 2-4 2" />
        <line x1="9" y1="9" x2="9.01" y2="9" strokeWidth="3" />
        <line x1="15" y1="9" x2="15.01" y2="9" strokeWidth="3" />
      </svg>
    );
  }
};

function formatTimestamp(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  return d.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
}

function MessageStatus({ status }) {
  if (!status) return null;
  if (status === "sent")
    return (
      <span style={{ color: "#B8A88A" }}>
        <CheckIcon />
      </span>
    );
  if (status === "delivered")
    return (
      <span style={{ color: "#B8A88A" }}>
        <DoubleCheckIcon />
      </span>
    );
  if (status === "read")
    return (
      <span style={{ color: "#C8A96E" }}>
        <DoubleCheckIcon />
      </span>
    );
  return null;
}

export default function ChatWindow({
  messages,
  onSend,
  isLoading,
  style,
  timerFormatted,
  interviewerTitle,
  onClose,
  onRestart,
  lastScore,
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
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const accentColor = style?.accentColor || "#2563EB";
  const percentage = Math.min(Math.max(lastScore * 10, 0), 100);
  const quickReplies = Array.isArray(style?.quickReplies)
    ? style.quickReplies
    : [];

  const getScoreColor = (score) => {
    if (score >= 8)
      return {
        bg: "rgba(22, 163, 74, 0.08)",
        text: "#16a34a",
        border: "rgba(22, 163, 74, 0.15)",
      };
    if (score >= 5)
      return {
        bg: "rgba(202, 138, 4, 0.08)",
        text: "#a16207",
        border: "rgba(202, 138, 4, 0.15)",
      };
    return {
      bg: "rgba(220, 38, 38, 0.08)",
      text: "#dc2626",
      border: "rgba(220, 38, 38, 0.15)",
    };
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        color: "#3D2E1F",
      }}
    >
      <link
        href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
        rel="stylesheet"
      />

      {/* Header */}
      <div
        style={{
          padding: "16px 20px",
          background: "rgba(255, 255, 255, 0.6)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(200, 169, 110, 0.1)",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          flexShrink: 0,
        }}
      >
        <div style={{ position: "relative" }}>
          <img
            src={style.avatar}
            alt={style.title}
            style={{
              width: "44px",
              height: "44px",
              borderRadius: "12px",
              border: "2px solid rgba(200, 169, 110, 0.15)",
              objectFit: "cover",
              boxShadow: "0 2px 8px rgba(139, 115, 85, 0.1)",
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "-2px",
              right: "-2px",
              width: "13px",
              height: "13px",
              background: "#22c55e",
              borderRadius: "50%",
              border: "2.5px solid #FFFFFF",
            }}
          />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: "15px",
              fontWeight: 600,
              color: "#3D2E1F",
              letterSpacing: "-0.01em",
              lineHeight: 1.2,
            }}
          >
            {style.companyName} · {style.interviewerName}
          </div>
          <div
            style={{
              fontSize: "11px",
              color: "#8B7355",
              fontWeight: 400,
              marginTop: "3px",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <span
              style={{
                width: "6px",
                height: "6px",
                borderRadius: "50%",
                background: "#22c55e",
                display: "inline-block",
              }}
            />
            {style.interviewType}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "4px",
            padding: "5px 10px",
            background: "rgba(139, 115, 85, 0.06)",
            borderRadius: "8px",
            fontSize: "12px",
            color: "#8B7355",
            fontWeight: 500,
            fontFamily: "'Inter', monospace",
            letterSpacing: "0.03em",
          }}
        >
          <ClockIcon />
          {timerFormatted || "00:00"}
        </div>

        <div style={{ display: "flex", gap: "4px" }}>
          <button
            onClick={onRestart}
            title="重新开始面试"
            aria-label="重新开始面试"
            style={{
              background:
                isHovered === "restart"
                  ? "rgba(139, 115, 85, 0.1)"
                  : "rgba(139, 115, 85, 0.05)",
              border: "none",
              cursor: "pointer",
              padding: "8px",
              borderRadius: "10px",
              color: "#8B7355",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform:
                isHovered === "restart" ? "rotate(-45deg)" : "none",
            }}
            onMouseEnter={() => setIsHovered("restart")}
            onMouseLeave={() => setIsHovered(null)}
          >
            <RestartIcon />
          </button>
          <button
            onClick={onClose}
            title="关闭面试"
            aria-label="关闭面试"
            style={{
              background:
                isHovered === "close"
                  ? "rgba(220, 38, 38, 0.1)"
                  : "rgba(220, 38, 38, 0.05)",
              border: "none",
              cursor: "pointer",
              padding: "8px",
              borderRadius: "10px",
              color: "#dc2626",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
            onMouseEnter={() => setIsHovered("close")}
            onMouseLeave={() => setIsHovered(null)}
          >
            <CloseIcon />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div
        style={{
          padding: "10px 20px",
          background: "rgba(139, 115, 85, 0.03)",
          borderBottom: "1px solid rgba(200, 169, 110, 0.08)",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "8px",
            alignItems: "center",
          }}
        >
          <span
            style={{
              fontSize: "10px",
              color: "#8B7355",
              fontWeight: 600,
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            面试进度
          </span>
          <span
            style={{
              fontSize: "12px",
              fontWeight: 700,
              color: accentColor,
            }}
          >
            {percentage}%
          </span>
        </div>
        <div
          style={{
            height: "4px",
            background: "rgba(139, 115, 85, 0.08)",
            borderRadius: "2px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${percentage}%`,
              background: accentColor,
              borderRadius: "2px",
              transition: "width 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
              opacity: 0.85,
            }}
          />
        </div>
      </div>

      {/* Company Info & Evaluation Focus */}
      {style.companyIntro && (
        <div
          style={{
            padding: "10px 20px",
            background: "rgba(139, 115, 85, 0.02)",
            borderBottom: "1px solid rgba(200, 169, 110, 0.06)",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              fontSize: "11px",
              color: "#8B7355",
              lineHeight: 1.5,
              marginBottom: "6px",
            }}
          >
            {style.companyIntro}
          </div>
          {Array.isArray(style.evaluationFocus) &&
            style.evaluationFocus.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                {style.evaluationFocus.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      padding: "2px 8px",
                      borderRadius: "6px",
                      background: `${accentColor}10`,
                      color: accentColor,
                      fontSize: "10px",
                      fontWeight: 500,
                      border: `1px solid ${accentColor}18`,
                    }}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
        </div>
      )}

      {/* Messages */}
      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "16px 16px 8px",
          background: "rgba(139, 115, 85, 0.02)",
          scrollbarWidth: "thin",
          scrollbarColor: "rgba(139, 115, 85, 0.15) transparent",
        }}
      >
        {messages.map((msg, i) => {
          const isUser = msg.role === "user";
          const scoreColors =
            msg.score !== undefined ? getScoreColor(msg.score) : null;

          return (
            <div
              key={i}
              style={{
                marginBottom: "12px",
                animation: "fadeInUp 0.3s ease-out",
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  justifyContent: isUser ? "flex-end" : "flex-start",
                }}
              >
                {!isUser && (
                  <img
                    src={style.avatar}
                    alt=""
                    style={{
                      width: "30px",
                      height: "30px",
                      borderRadius: "10px",
                      border: "1.5px solid rgba(200, 169, 110, 0.12)",
                      flexShrink: 0,
                      marginTop: "2px",
                      objectFit: "cover",
                    }}
                  />
                )}

                <div
                  style={{
                    maxWidth: "80%",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: isUser ? "flex-end" : "flex-start",
                  }}
                >
                  <div
                    style={{
                      padding: "10px 14px",
                      borderRadius: isUser
                        ? "14px 14px 4px 14px"
                        : "14px 14px 14px 4px",
                      background: isUser
                        ? accentColor
                        : "rgba(139, 115, 85, 0.06)",
                      color: isUser ? "#FFFFFF" : "#3D2E1F",
                      border: isUser
                        ? "none"
                        : "1px solid rgba(200, 169, 110, 0.1)",
                      fontSize: "13px",
                      lineHeight: "1.6",
                      whiteSpace: "pre-wrap",
                      boxShadow: isUser
                        ? `0 2px 12px ${accentColor}25`
                        : "0 1px 4px rgba(139, 115, 85, 0.06)",
                    }}
                  >
                    {msg.content}
                    {msg.score !== undefined && scoreColors && (
                      <div
                        style={{
                          marginTop: "8px",
                          paddingTop: "8px",
                          borderTop: `1px solid ${
                            isUser
                              ? "rgba(255,255,255,0.2)"
                              : "rgba(200,169,110,0.1)"
                          }`,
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
                            padding: "3px 10px",
                            borderRadius: "8px",
                            background: isUser
                              ? "rgba(255,255,255,0.2)"
                              : scoreColors.bg,
                            color: isUser ? "#FFFFFF" : scoreColors.text,
                            fontWeight: 600,
                            fontSize: "11px",
                            border: `1px solid ${
                              isUser
                                ? "rgba(255,255,255,0.15)"
                                : scoreColors.border
                            }`,
                          }}
                        >
                          <ScoreIcon score={msg.score} />
                          {msg.score}/10
                        </span>
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                      marginTop: "4px",
                      padding: "0 4px",
                    }}
                  >
                    <span style={{ fontSize: "10px", color: "#B8A88A" }}>
                      {formatTimestamp(msg.timestamp)}
                    </span>
                    {isUser && <MessageStatus status={msg.status} />}
                  </div>
                </div>

                {isUser && (
                  <div
                    style={{
                      width: "30px",
                      height: "30px",
                      borderRadius: "10px",
                      background: `${accentColor}12`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      marginTop: "2px",
                      border: `1.5px solid ${accentColor}18`,
                    }}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill={accentColor}
                    >
                      <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                    </svg>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Typing Indicator */}
        {isLoading && (
          <div
            style={{ marginBottom: "12px", animation: "fadeInUp 0.3s ease-out" }}
          >
            <div
              style={{
                display: "flex",
                gap: "10px",
                justifyContent: "flex-start",
              }}
            >
              <img
                src={style.avatar}
                alt=""
                style={{
                  width: "30px",
                  height: "30px",
                  borderRadius: "10px",
                  border: "1.5px solid rgba(200, 169, 110, 0.12)",
                  flexShrink: 0,
                  marginTop: "2px",
                  objectFit: "cover",
                }}
              />
              <div>
                <div
                  style={{
                    background: "rgba(139, 115, 85, 0.06)",
                    border: "1px solid rgba(200, 169, 110, 0.1)",
                    borderRadius: "14px 14px 14px 4px",
                    padding: "12px 16px",
                    display: "flex",
                    gap: "5px",
                  }}
                >
                  {[0, 0.15, 0.3].map((delay) => (
                    <span
                      key={delay}
                      style={{
                        width: "7px",
                        height: "7px",
                        background: "#B8A88A",
                        borderRadius: "50%",
                        animation: `bounce 1.2s infinite ${delay}s`,
                        opacity: 0.6,
                      }}
                    />
                  ))}
                </div>
                <div
                  style={{
                    fontSize: "10px",
                    color: "#B8A88A",
                    marginTop: "4px",
                    paddingLeft: "4px",
                  }}
                >
                  {interviewerTitle || style.title} 正在输入...
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Quick Replies */}
        {showQuickReplies &&
          !isLoading &&
          messages.length > 0 &&
          quickReplies.length > 0 && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "6px",
                marginTop: "8px",
                paddingLeft: "40px",
                marginBottom: "4px",
              }}
            >
              {quickReplies.map((reply) => (
                <button
                  key={reply}
                  onClick={() => handleSend(reply)}
                  style={{
                    padding: "6px 14px",
                    borderRadius: "10px",
                    border: `1px solid ${accentColor}20`,
                    background: `${accentColor}08`,
                    color: accentColor,
                    fontSize: "11px",
                    fontWeight: 500,
                    cursor: "pointer",
                    transition: "all 0.2s ease",
                    fontFamily: "'Inter', sans-serif",
                    whiteSpace: "nowrap",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = `${accentColor}15`;
                    e.currentTarget.style.borderColor = `${accentColor}30`;
                    e.currentTarget.style.transform = "translateY(-1px)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = `${accentColor}08`;
                    e.currentTarget.style.borderColor = `${accentColor}20`;
                    e.currentTarget.style.transform = "translateY(0)";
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
      <div
        style={{
          padding: "12px 16px 16px",
          background: "rgba(255, 255, 255, 0.6)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          borderTop: "1px solid rgba(200, 169, 110, 0.08)",
          flexShrink: 0,
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "10px",
            alignItems: "flex-end",
          }}
        >
          <div style={{ flex: 1, position: "relative" }}>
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
                width: "100%",
                resize: "none",
                borderRadius: "12px",
                border: "1.5px solid rgba(200, 169, 110, 0.15)",
                padding: "12px 44px 12px 14px",
                fontSize: "13px",
                outline: "none",
                fontFamily: "'Inter', sans-serif",
                lineHeight: "1.5",
                transition: "all 0.2s ease",
                background: "rgba(139, 115, 85, 0.04)",
                color: "#3D2E1F",
                minHeight: "44px",
                maxHeight: "100px",
                boxSizing: "border-box",
              }}
              onFocus={(e) => {
                e.target.style.borderColor = `${accentColor}50`;
                e.target.style.background = "rgba(255, 255, 255, 0.8)";
                e.target.style.boxShadow = `0 0 0 3px ${accentColor}10`;
              }}
              onBlur={(e) => {
                e.target.style.borderColor = "rgba(200, 169, 110, 0.15)";
                e.target.style.background = "rgba(139, 115, 85, 0.04)";
                e.target.style.boxShadow = "none";
              }}
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              aria-label="发送消息"
              style={{
                position: "absolute",
                right: "6px",
                bottom: "6px",
                width: "32px",
                height: "32px",
                background:
                  input.trim() && !isLoading
                    ? accentColor
                    : "rgba(139, 115, 85, 0.08)",
                color: input.trim() && !isLoading ? "#FFFFFF" : "#B8A88A",
                border: "none",
                borderRadius: "8px",
                cursor:
                  input.trim() && !isLoading ? "pointer" : "default",
                transition: "all 0.2s ease",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow:
                  input.trim() && !isLoading
                    ? `0 2px 8px ${accentColor}25`
                    : "none",
              }}
            >
              <SendIcon />
            </button>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: "8px",
            padding: "0 4px",
          }}
        >
          <span style={{ fontSize: "10px", color: "#B8A88A" }}>
            Enter 发送 · Shift+Enter 换行
          </span>
          <div style={{ display: "flex", gap: "8px" }}>
            <button
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#B8A88A",
                padding: "4px",
                borderRadius: "6px",
                transition: "all 0.2s ease",
                display: "flex",
                alignItems: "center",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "#8B7355";
                e.currentTarget.style.background =
                  "rgba(139, 115, 85, 0.06)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "#B8A88A";
                e.currentTarget.style.background = "none";
              }}
              title="语音输入"
            >
              <MicIcon />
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
          div::-webkit-scrollbar {
            width: 4px;
          }
          div::-webkit-scrollbar-track {
            background: transparent;
          }
          div::-webkit-scrollbar-thumb {
            background: rgba(139, 115, 85, 0.15);
            border-radius: 2px;
          }
          div::-webkit-scrollbar-thumb:hover {
            background: rgba(139, 115, 85, 0.25);
          }
        `}
      </style>
    </div>
  );
}
