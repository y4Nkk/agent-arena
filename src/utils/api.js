import { loadKnowledge, buildKnowledgeDigest } from "./knowledge";
import { loadMemory, buildMemoryDigest } from "./memory";

// 配置存储键名
const CONFIG_STORAGE_KEY = "agent-arena-api-config";

// Provider 预设
export const PROVIDERS = {
  modelscope: {
    name: "魔搭社区",
    apiBaseUrl: "https://api-inference.modelscope.cn/v1/chat/completions",
    keyPlaceholder: "ModelScope-xxxxxxxx",
    keyLink: "https://www.modelscope.cn/my/myaccesstoken",
    keyLinkText: "魔搭社区",
    models: [
      "deepseek-ai/DeepSeek-V3",
      "deepseek-ai/DeepSeek-R1",
      "Qwen/Qwen2.5-72B-Instruct",
      "Qwen/Qwen2.5-32B-Instruct",
      "Qwen/Qwen2.5-Coder-32B-Instruct",
    ],
  },
  huggingface: {
    name: "Hugging Face",
    apiBaseUrl: "https://api-inference.huggingface.co/v1/chat/completions",
    keyPlaceholder: "hf_xxxxxxxxxx",
    keyLink: "https://huggingface.co/settings/tokens",
    keyLinkText: "Hugging Face",
    models: [
      "deepseek-ai/DeepSeek-V3-0324",
      "Qwen/Qwen2.5-72B-Instruct",
      "meta-llama/Llama-3.3-70B-Instruct",
      "mistralai/Mistral-Small-24B-Instruct-2501",
    ],
  },
  deepseek: {
    name: "DeepSeek",
    apiBaseUrl: "https://api.deepseek.com/v1/chat/completions",
    keyPlaceholder: "sk-xxxxxxxxxx",
    keyLink: "https://platform.deepseek.com/api_keys",
    keyLinkText: "DeepSeek",
    models: ["deepseek-chat", "deepseek-reasoner"],
  },
};

// 默认配置：无硬编码 provider，用户必须自行选择
const DEFAULT_CONFIG = {
  provider: "",
  apiBaseUrl: "",
  apiKey: "",
  modelName: "",
};

/**
 * 从 localStorage 加载 API 配置
 */
export function loadApiConfig() {
  try {
    const saved = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        provider: parsed.provider || DEFAULT_CONFIG.provider,
        apiBaseUrl:
          parsed.apiBaseUrl ||
          import.meta.env.VITE_API_BASE_URL ||
          DEFAULT_CONFIG.apiBaseUrl,
        apiKey:
          parsed.apiKey ||
          import.meta.env.VITE_API_KEY ||
          DEFAULT_CONFIG.apiKey,
        modelName:
          parsed.modelName ||
          import.meta.env.VITE_MODEL_NAME ||
          DEFAULT_CONFIG.modelName,
      };
    }
  } catch {
    // ignore parse errors
  }

  return {
    provider: DEFAULT_CONFIG.provider,
    apiBaseUrl:
      import.meta.env.VITE_API_BASE_URL || DEFAULT_CONFIG.apiBaseUrl,
    apiKey: import.meta.env.VITE_API_KEY || DEFAULT_CONFIG.apiKey,
    modelName: import.meta.env.VITE_MODEL_NAME || DEFAULT_CONFIG.modelName,
  };
}

/**
 * 保存 API 配置到 localStorage
 */
export function saveApiConfig(config) {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
    return true;
  } catch {
    return false;
  }
}

/**
 * 检查 API 是否已配置
 */
export function isApiConfigured() {
  const config = loadApiConfig();
  return !!config.apiKey;
}

/**
 * 构造完整的 system prompt(注入知识库摘要 + 记忆链摘要)
 * 唯一的 system prompt 构造入口 —— api.js 与 mock.js 都通过此函数取
 *
 * @param {Object} style Agent 配置
 * @param {Object} knowledge 知识库对象(可选,不传则从 localStorage 读)
 * @param {Object} memory 记忆库对象(可选,不传则从 localStorage 读)
 * @returns {string}
 */
export function buildSystemPrompt(style, knowledge, memory) {
  const k = knowledge ?? loadKnowledge();
  const m = memory ?? loadMemory();

  const baseLines = [
    `【公司】${style.companyName}`,
    `【Agent】${style.agentName}，${style.agentTitle}`,
    `【Agent 角色】${style.agentRole || style.agentTitle || "面试 Agent"}`,
    `【面试类型】${style.interviewType}`,
    `【考察重点】${(style.evaluationFocus || []).join("、")}`,
    `【角色设定】${style.systemPrompt}`,
  ];

  const knowledgeDigest = buildKnowledgeDigest(k);
  if (knowledgeDigest) {
    baseLines.push("", "【候选人简历摘要】", knowledgeDigest);
    baseLines.push("请基于候选人的真实简历和经历进行提问与深挖,不要让候选人凭空编造。");
  }

  const memoryDigest = buildMemoryDigest(m, style.id);
  if (memoryDigest) {
    baseLines.push("", memoryDigest);
  }

  baseLines.push(
    "",
    "你必须严格按照以下JSON格式返回回复：",
    '{"content": "你的回复内容", "score": 评分数字(0-10)}',
    "不要返回任何其他内容，只返回JSON。"
  );

  return baseLines.join("\n");
}

/**
 * 发送消息到 AI 模型
 * @param {string} userMessage - 用户消息
 * @param {Array} chatHistory - 聊天历史
 * @param {Object} style - 面试风格配置
 * @param {Object} [context] - 注入上下文 { knowledge, memory },不传则从 localStorage 读
 * @returns {Promise<{content: string, score: number}>}
 */
export async function sendMessage(userMessage, chatHistory, style, context) {
  const config = loadApiConfig();

  if (!config.apiKey) {
    throw new Error("API key not configured");
  }

  const messages = [
    {
      role: "system",
      content: buildSystemPrompt(style, context?.knowledge, context?.memory),
    },
    ...chatHistory.map((msg) => ({
      role: msg.role,
      content: msg.content,
    })),
    { role: "user", content: userMessage },
  ];

  const response = await fetch(config.apiBaseUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.modelName,
      messages,
      temperature: 0.8,
      max_tokens: 500,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    throw new Error(
      `API error: ${response.status}${errorText ? ` - ${errorText}` : ""}`
    );
  }

  const data = await response.json();
  const content = data.choices[0].message.content;

  try {
    const parsed = JSON.parse(content);
    return {
      content: parsed.content,
      score: Math.min(10, Math.max(0, Number(parsed.score) || 5)),
    };
  } catch {
    return { content, score: 5 };
  }
}

/**
 * 测试 API 连接
 * @returns {Promise<{success: boolean, message: string}>}
 */
export async function testApiConnection() {
  const config = loadApiConfig();

  if (!config.apiKey) {
    return { success: false, message: "请先配置 API Key" };
  }

  try {
    const response = await fetch(config.apiBaseUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify({
        model: config.modelName,
        messages: [{ role: "user", content: "你好" }],
        max_tokens: 10,
      }),
    });

    if (response.ok) {
      return { success: true, message: "连接成功！" };
    } else {
      const errorText = await response.text().catch(() => "");
      return {
        success: false,
        message: `连接失败: ${response.status}${errorText ? ` - ${errorText}` : ""}`,
      };
    }
  } catch (error) {
    return { success: false, message: `连接错误: ${error.message}` };
  }
}
