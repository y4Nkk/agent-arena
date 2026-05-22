import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  loadApiConfig,
  saveApiConfig,
  testApiConnection,
  PROVIDERS,
} from "../utils/api";

const providerKeys = Object.keys(PROVIDERS);

export default function SettingsPanel({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState("");
  const [config, setConfig] = useState({
    provider: "",
    apiBaseUrl: "",
    apiKey: "",
    modelName: "",
  });
  const [customModel, setCustomModel] = useState("");
  const [useCustomModel, setUseCustomModel] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [isTesting, setIsTesting] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem("ai-interview-arena-sound");
    return saved !== null ? saved === "true" : true;
  });

  useEffect(() => {
    if (isOpen) {
      const loaded = loadApiConfig();
      const provider = loaded.provider || "";
      setActiveTab(provider || providerKeys[0]);
      setConfig(loaded);
      if (provider && PROVIDERS[provider]) {
        const preset = PROVIDERS[provider];
        if (!preset.models.includes(loaded.modelName)) {
          setUseCustomModel(true);
          setCustomModel(loaded.modelName || "");
        } else {
          setUseCustomModel(false);
          setCustomModel("");
        }
      } else {
        setUseCustomModel(true);
        setCustomModel(loaded.modelName || "");
      }
      setTestResult(null);
      setSaveSuccess(false);
    }
  }, [isOpen]);

  useEffect(() => {
    localStorage.setItem("ai-interview-arena-sound", soundEnabled.toString());
  }, [soundEnabled]);

  const switchTab = (key) => {
    setActiveTab(key);
    const preset = PROVIDERS[key];
    setConfig((prev) => ({
      ...prev,
      provider: key,
      apiBaseUrl: preset.apiBaseUrl,
      modelName: preset.models[0],
    }));
    setUseCustomModel(false);
    setCustomModel("");
    setTestResult(null);
    setSaveSuccess(false);
  };

  const handleChange = (field, value) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
    setTestResult(null);
    setSaveSuccess(false);
  };

  const handleModelSelect = (value) => {
    if (value === "__custom__") {
      setUseCustomModel(true);
      handleChange("modelName", customModel);
    } else {
      setUseCustomModel(false);
      setCustomModel("");
      handleChange("modelName", value);
    }
  };

  const handleCustomModelChange = (value) => {
    setCustomModel(value);
    handleChange("modelName", value);
  };

  const handleSave = () => {
    const success = saveApiConfig(config);
    if (success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    }
  };

  const handleTest = async () => {
    setIsTesting(true);
    setTestResult(null);
    saveApiConfig(config);
    const result = await testApiConnection();
    setTestResult(result);
    setIsTesting(false);
  };

  if (!isOpen) return null;

  const preset = PROVIDERS[activeTab];
  const models = preset?.models || [];

  const styles = {
    overlay: {
      position: "fixed",
      inset: 0,
      zIndex: 1000,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "16px",
    },
    backdrop: {
      position: "absolute",
      inset: 0,
      background: "rgba(61, 46, 31, 0.3)",
      backdropFilter: "blur(8px)",
      WebkitBackdropFilter: "blur(8px)",
    },
    panel: {
      position: "relative",
      width: "100%",
      maxWidth: "480px",
      background: "rgba(255, 255, 255, 0.95)",
      backdropFilter: "blur(24px)",
      WebkitBackdropFilter: "blur(24px)",
      borderRadius: "20px",
      border: "1px solid rgba(200, 169, 110, 0.15)",
      boxShadow: "0 24px 64px rgba(139, 115, 85, 0.2), 0 4px 16px rgba(0,0,0,0.06)",
      overflow: "hidden",
      animation: "panelAppear 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
      zIndex: 1,
    },
    header: {
      padding: "20px 24px 16px",
      borderBottom: "1px solid rgba(200, 169, 110, 0.1)",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
    },
    title: {
      fontSize: "18px",
      fontWeight: 700,
      color: "#3D2E1F",
      fontFamily: "'Inter', -apple-system, sans-serif",
    },
    subtitle: {
      fontSize: "13px",
      color: "#8B7355",
      marginTop: "2px",
      fontFamily: "'Inter', -apple-system, sans-serif",
    },
    closeBtn: {
      width: "36px",
      height: "36px",
      borderRadius: "10px",
      background: "rgba(139, 115, 85, 0.06)",
      border: "none",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      color: "#8B7355",
      transition: "all 0.2s ease",
    },
    tab: (isActive) => ({
      flex: 1,
      padding: "10px 0",
      fontSize: "13px",
      fontWeight: isActive ? 600 : 400,
      fontFamily: "'Inter', -apple-system, sans-serif",
      color: isActive ? "#3D2E1F" : "#8B7355",
      background: isActive ? "rgba(200, 169, 110, 0.08)" : "transparent",
      border: "none",
      borderBottom: isActive
        ? "2px solid #C8A96E"
        : "2px solid transparent",
      cursor: "pointer",
      transition: "all 0.2s ease",
    }),
    label: {
      fontSize: "13px",
      fontWeight: 500,
      color: "#5C4F43",
      marginBottom: "6px",
      display: "block",
      fontFamily: "'Inter', -apple-system, sans-serif",
    },
    input: {
      width: "100%",
      padding: "10px 14px",
      borderRadius: "10px",
      border: "1.5px solid rgba(200, 169, 110, 0.2)",
      background: "rgba(139, 115, 85, 0.03)",
      fontSize: "13px",
      color: "#3D2E1F",
      outline: "none",
      fontFamily: "'Inter', -apple-system, sans-serif",
      transition: "all 0.2s ease",
      boxSizing: "border-box",
    },
    footer: {
      padding: "16px 24px",
      borderTop: "1px solid rgba(200, 169, 110, 0.1)",
      display: "flex",
      justifyContent: "flex-end",
      alignItems: "center",
      gap: "10px",
    },
  };

  const inputFocusStyle = {
    borderColor: "#C8A96E",
    background: "rgba(255, 255, 255, 0.8)",
    boxShadow: "0 0 0 3px rgba(200, 169, 110, 0.1)",
  };

  return createPortal(
    <div style={styles.overlay}>
      <div style={styles.backdrop} onClick={onClose} />

      <div style={styles.panel}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <div style={styles.title}>设置</div>
            <div style={styles.subtitle}>API 连接参数配置</div>
          </div>
          <button
            onClick={onClose}
            style={styles.closeBtn}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(139, 115, 85, 0.12)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(139, 115, 85, 0.06)";
            }}
          >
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
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Provider Tabs */}
        <div
          style={{
            display: "flex",
            padding: "0 24px",
            gap: "0",
            borderBottom: "1px solid rgba(200, 169, 110, 0.08)",
          }}
        >
          {providerKeys.map((key) => (
            <button
              key={key}
              onClick={() => switchTab(key)}
              style={styles.tab(activeTab === key)}
            >
              {PROVIDERS[key].name}
            </button>
          ))}
        </div>

        {/* Content */}
        <div style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: "16px" }}>
          {/* API Key */}
          <div>
            <label style={styles.label}>API Key</label>
            <input
              type="password"
              value={config.apiKey}
              onChange={(e) => handleChange("apiKey", e.target.value)}
              placeholder={preset?.keyPlaceholder || "输入 API Key"}
              style={styles.input}
              onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
              onBlur={(e) => {
                e.target.style.borderColor = "rgba(200, 169, 110, 0.2)";
                e.target.style.background = "rgba(139, 115, 85, 0.03)";
                e.target.style.boxShadow = "none";
              }}
            />
            {preset?.keyLink && (
              <p
                style={{
                  fontSize: "11px",
                  color: "#B8A88A",
                  marginTop: "4px",
                  fontFamily: "'Inter', -apple-system, sans-serif",
                }}
              >
                在{" "}
                <a
                  href={preset.keyLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: "#C8A96E",
                    textDecoration: "underline",
                    textUnderlineOffset: "2px",
                  }}
                >
                  {preset.keyLinkText}
                </a>{" "}
                获取 API Key
              </p>
            )}
          </div>

          {/* API Endpoint */}
          <div>
            <label style={styles.label}>API 端点</label>
            <input
              type="url"
              value={config.apiBaseUrl}
              onChange={(e) => handleChange("apiBaseUrl", e.target.value)}
              placeholder="https://..."
              style={styles.input}
              onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
              onBlur={(e) => {
                e.target.style.borderColor = "rgba(200, 169, 110, 0.2)";
                e.target.style.background = "rgba(139, 115, 85, 0.03)";
                e.target.style.boxShadow = "none";
              }}
            />
          </div>

          {/* Model Name */}
          <div>
            <label style={styles.label}>模型名称</label>
            <select
              value={useCustomModel ? "__custom__" : config.modelName}
              onChange={(e) => handleModelSelect(e.target.value)}
              style={{
                ...styles.input,
                cursor: "pointer",
                appearance: "none",
                paddingRight: "36px",
                backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%238B7355' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`,
                backgroundRepeat: "no-repeat",
                backgroundPosition: "right 12px center",
              }}
              onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
              onBlur={(e) => {
                e.target.style.borderColor = "rgba(200, 169, 110, 0.2)";
                e.target.style.background = "rgba(139, 115, 85, 0.03)";
                e.target.style.boxShadow = "none";
              }}
            >
              {models.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
              <option value="__custom__">自定义...</option>
            </select>

            {useCustomModel && (
              <input
                type="text"
                value={customModel}
                onChange={(e) => handleCustomModelChange(e.target.value)}
                placeholder="输入自定义模型名称"
                style={{ ...styles.input, marginTop: "8px" }}
                onFocus={(e) => Object.assign(e.target.style, inputFocusStyle)}
                onBlur={(e) => {
                  e.target.style.borderColor = "rgba(200, 169, 110, 0.2)";
                  e.target.style.background = "rgba(139, 115, 85, 0.03)";
                  e.target.style.boxShadow = "none";
                }}
              />
            )}
          </div>

          {/* Sound Toggle */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "14px 16px",
              background: "rgba(139, 115, 85, 0.04)",
              borderRadius: "12px",
              border: "1px solid rgba(200, 169, 110, 0.1)",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: 500,
                  color: "#3D2E1F",
                  fontFamily: "'Inter', -apple-system, sans-serif",
                }}
              >
                音效反馈
              </div>
              <div
                style={{
                  fontSize: "11px",
                  color: "#B8A88A",
                  marginTop: "2px",
                  fontFamily: "'Inter', -apple-system, sans-serif",
                }}
              >
                消息发送/接收提示音
              </div>
            </div>
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              style={{
                position: "relative",
                width: "48px",
                height: "26px",
                borderRadius: "13px",
                border: "none",
                cursor: "pointer",
                background: soundEnabled
                  ? "#C8A96E"
                  : "rgba(139, 115, 85, 0.15)",
                transition: "all 0.2s ease",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "3px",
                  left: soundEnabled ? "25px" : "3px",
                  width: "20px",
                  height: "20px",
                  borderRadius: "50%",
                  background: "#FFFFFF",
                  boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
                  transition: "all 0.2s ease",
                }}
              />
            </button>
          </div>

          {/* Test Result */}
          {testResult && (
            <div
              style={{
                padding: "12px 16px",
                borderRadius: "10px",
                background: testResult.success
                  ? "rgba(22, 163, 74, 0.06)"
                  : "rgba(220, 38, 38, 0.06)",
                border: `1px solid ${
                  testResult.success
                    ? "rgba(22, 163, 74, 0.15)"
                    : "rgba(220, 38, 38, 0.15)"
                }`,
                fontSize: "13px",
                color: testResult.success ? "#16a34a" : "#dc2626",
                fontFamily: "'Inter', -apple-system, sans-serif",
              }}
            >
              {testResult.message}
            </div>
          )}

          {/* Save Success */}
          {saveSuccess && (
            <div
              style={{
                padding: "12px 16px",
                borderRadius: "10px",
                background: "rgba(22, 163, 74, 0.06)",
                border: "1px solid rgba(22, 163, 74, 0.15)",
                fontSize: "13px",
                color: "#16a34a",
                fontFamily: "'Inter', -apple-system, sans-serif",
              }}
            >
              配置已保存
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={styles.footer}>
          <button
            onClick={handleTest}
            disabled={isTesting || !config.apiKey}
            style={{
              padding: "10px 20px",
              borderRadius: "10px",
              border: "1.5px solid rgba(200, 169, 110, 0.2)",
              background: "transparent",
              color: "#5C4F43",
              fontSize: "13px",
              fontWeight: 500,
              fontFamily: "'Inter', -apple-system, sans-serif",
              cursor:
                isTesting || !config.apiKey ? "not-allowed" : "pointer",
              opacity: isTesting || !config.apiKey ? 0.4 : 1,
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
            onMouseEnter={(e) => {
              if (!isTesting && config.apiKey) {
                e.currentTarget.style.background =
                  "rgba(139, 115, 85, 0.06)";
              }
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "transparent";
            }}
          >
            {isTesting ? (
              <>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  style={{ animation: "spin 1s linear infinite" }}
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="3"
                    opacity="0.25"
                  />
                  <path
                    d="M12 2a10 10 0 0 1 10 10"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
                测试中...
              </>
            ) : (
              "测试连接"
            )}
          </button>
          <button
            onClick={handleSave}
            style={{
              padding: "10px 24px",
              borderRadius: "10px",
              border: "none",
              background: "#C8A96E",
              color: "#FFFFFF",
              fontSize: "13px",
              fontWeight: 600,
              fontFamily: "'Inter', -apple-system, sans-serif",
              cursor: "pointer",
              transition: "all 0.2s ease",
              boxShadow: "0 2px 8px rgba(200, 169, 110, 0.25)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "#B8993E";
              e.currentTarget.style.transform = "translateY(-1px)";
              e.currentTarget.style.boxShadow =
                "0 4px 12px rgba(200, 169, 110, 0.35)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "#C8A96E";
              e.currentTarget.style.transform = "translateY(0)";
              e.currentTarget.style.boxShadow =
                "0 2px 8px rgba(200, 169, 110, 0.25)";
            }}
          >
            保存配置
          </button>
        </div>
      </div>

      <style>{`
        @keyframes panelAppear {
          from {
            opacity: 0;
            transform: scale(0.96) translateY(8px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>,
    document.body
  );
}
