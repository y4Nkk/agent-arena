import { useState, useEffect } from "react";
import {
  loadApiConfig,
  saveApiConfig,
  testApiConnection,
  PROVIDERS,
} from "../utils/api";

const providerKeys = Object.keys(PROVIDERS);

// 共用样式(与 DossierPanel 内的 styles 对齐)
const sharedStyles = {
  label: {
    fontSize: "12px",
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
  card: {
    padding: "16px",
    borderRadius: "12px",
    background: "rgba(139, 115, 85, 0.04)",
    border: "1px solid rgba(200, 169, 110, 0.12)",
  },
};

const inputFocusStyle = {
  borderColor: "#C8A96E",
  background: "rgba(255, 255, 255, 0.85)",
  boxShadow: "0 0 0 3px rgba(200, 169, 110, 0.1)",
};
function focusHandler(e) {
  Object.assign(e.target.style, inputFocusStyle);
}
function blurHandler(e) {
  e.target.style.borderColor = "rgba(200, 169, 110, 0.2)";
  e.target.style.background = "rgba(139, 115, 85, 0.03)";
  e.target.style.boxShadow = "none";
}

/**
 * 设置 Tab —— 作为档案室第 4 个 Tab 内嵌
 * 每次激活时从 localStorage 重新读取最新配置
 */
export default function SettingsTab({ active }) {
  const [activeProvider, setActiveProvider] = useState("");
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
    const saved = localStorage.getItem("agent-arena-sound");
    return saved !== null ? saved === "true" : true;
  });

  // 每次激活时刷新配置
  useEffect(() => {
    if (!active) return;
    const loaded = loadApiConfig();
    const provider = loaded.provider || "";
    setActiveProvider(provider || providerKeys[0]);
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
  }, [active]);

  useEffect(() => {
    localStorage.setItem("agent-arena-sound", soundEnabled.toString());
  }, [soundEnabled]);

  const switchProvider = (key) => {
    setActiveProvider(key);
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

  const preset = PROVIDERS[activeProvider];
  const models = preset?.models || [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Provider 选择 */}
      <div style={sharedStyles.card}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "#3D2E1F", marginBottom: "12px" }}>
          LLM 供应商
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          {providerKeys.map((key) => {
            const isActive = activeProvider === key;
            return (
              <button
                key={key}
                onClick={() => switchProvider(key)}
                style={{
                  flex: 1,
                  padding: "10px 8px",
                  borderRadius: "10px",
                  border: isActive
                    ? "1.5px solid #C8A96E"
                    : "1.5px solid rgba(200, 169, 110, 0.15)",
                  background: isActive
                    ? "rgba(200, 169, 110, 0.1)"
                    : "rgba(255, 255, 255, 0.5)",
                  color: isActive ? "#3D2E1F" : "#8B7355",
                  fontSize: "12px",
                  fontWeight: isActive ? 600 : 500,
                  fontFamily: "'Inter', -apple-system, sans-serif",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  boxShadow: isActive ? "0 2px 8px rgba(200, 169, 110, 0.15)" : "none",
                }}
              >
                {PROVIDERS[key].name}
              </button>
            );
          })}
        </div>
      </div>

      {/* API 配置 */}
      <div style={sharedStyles.card}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "#3D2E1F", marginBottom: "12px" }}>
          API 配置
        </div>

        {/* API Key */}
        <div style={{ marginBottom: "12px" }}>
          <label style={sharedStyles.label}>API Key</label>
          <input
            type="password"
            value={config.apiKey}
            onChange={(e) => handleChange("apiKey", e.target.value)}
            placeholder={preset?.keyPlaceholder || "输入 API Key"}
            style={sharedStyles.input}
            onFocus={focusHandler}
            onBlur={blurHandler}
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
        <div style={{ marginBottom: "12px" }}>
          <label style={sharedStyles.label}>API 端点</label>
          <input
            type="url"
            value={config.apiBaseUrl}
            onChange={(e) => handleChange("apiBaseUrl", e.target.value)}
            placeholder="https://..."
            style={sharedStyles.input}
            onFocus={focusHandler}
            onBlur={blurHandler}
          />
        </div>

        {/* Model Name */}
        <div>
          <label style={sharedStyles.label}>模型名称</label>
          <select
            value={useCustomModel ? "__custom__" : config.modelName}
            onChange={(e) => handleModelSelect(e.target.value)}
            style={{
              ...sharedStyles.input,
              cursor: "pointer",
              appearance: "none",
              paddingRight: "36px",
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%238B7355' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`,
              backgroundRepeat: "no-repeat",
              backgroundPosition: "right 12px center",
            }}
            onFocus={focusHandler}
            onBlur={blurHandler}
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
              style={{ ...sharedStyles.input, marginTop: "8px" }}
              onFocus={focusHandler}
              onBlur={blurHandler}
            />
          )}
        </div>
      </div>

      {/* 音效开关 */}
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
            background: soundEnabled ? "#C8A96E" : "rgba(139, 115, 85, 0.15)",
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

      {/* 测试结果 */}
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

      {/* 保存成功提示 */}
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

      {/* 操作按钮 */}
      <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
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
            cursor: isTesting || !config.apiKey ? "not-allowed" : "pointer",
            opacity: isTesting || !config.apiKey ? 0.4 : 1,
            transition: "all 0.2s ease",
            display: "flex",
            alignItems: "center",
            gap: "6px",
          }}
          onMouseEnter={(e) => {
            if (!isTesting && config.apiKey) {
              e.currentTarget.style.background = "rgba(139, 115, 85, 0.06)";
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
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
                <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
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
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(200, 169, 110, 0.35)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "#C8A96E";
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 2px 8px rgba(200, 169, 110, 0.25)";
          }}
        >
          保存配置
        </button>
      </div>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
