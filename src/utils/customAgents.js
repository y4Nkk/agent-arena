// 自定义 Agent 唯一所有者:完整字段 CRUD + normalize
// 存储契约:localStorage key = CUSTOM_AGENTS_STORAGE_KEY,所有读写必须经过此模块
//
// 字段契约与 config.json 内置 Agent 完全一致,确保 3D 场景/ChatWindow/api.js 无差别消费。
// title 字段为派生字段(agentName · agentTitle),normalize 时自动生成,不单独存储。
// agentRole / agentCapabilities 为 Agent 架构预留接口,供后续 Agent 化扩展使用。

const CUSTOM_AGENTS_STORAGE_KEY = "agent-arena-custom-agents-v1";

// accentColor 预设色板(供 UI 选择)
export const ACCENT_COLOR_PRESETS = [
  { value: "#C8A96E", label: "暖金" },
  { value: "#2563eb", label: "专业蓝" },
  { value: "#d97706", label: "技术橙" },
  { value: "#7c3aed", label: "行为紫" },
  { value: "#06b6d4", label: "架构青" },
  { value: "#dc2626", label: "压力红" },
  { value: "#16a34a", label: "成长绿" },
  { value: "#ec4899", label: "终面粉" },
];

// 生成自定义 Agent ID
function generateCustomId() {
  return `custom_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * 创建一条空的自定义 Agent(用于 UI 新增)
 * 字段与 config.json 内置 Agent 完全对齐
 */
export function createEmptyAgent() {
  return {
    id: generateCustomId(),
    companyName: "",
    companyIntro: "",
    agentName: "",
    agentTitle: "",
    agentRole: "",
    agentCapabilities: [],
    name: "",
    interviewType: "",
    roleBadge: "自定义",
    evaluationFocus: [],
    avatar: "/avatars/professional.svg",
    backgroundColor: "#f0f4f8",
    accentColor: "#C8A96E",
    openingMessage: "",
    quickReplies: [],
    errorMessage: "",
    systemPrompt: "",
    mockReply: {
      high: [],
      medium: [],
      low: [],
      followUps: [],
    },
    isCustom: true,
  };
}

/**
 * normalize 单个 Agent:校验 + 默认值 + 派生 title
 * 唯一的字段规范入口 —— 任何读取都必须经过此函数
 */
function normalizeAgent(raw) {
  if (!raw || typeof raw !== "object") return null;

  const agentName = raw.agentName || "";
  const agentTitle = raw.agentTitle || "";

  return {
    id: raw.id || generateCustomId(),
    companyName: raw.companyName || "",
    companyIntro: raw.companyIntro || "",
    agentName,
    agentTitle,
    agentRole: raw.agentRole || (agentTitle ? `${agentTitle} Agent` : "自定义 Agent"),
    agentCapabilities: Array.isArray(raw.agentCapabilities) ? raw.agentCapabilities.filter(Boolean) : [],
    name: raw.name || agentName || "自定义 Agent",
    // title 为派生字段,统一由 agentName + agentTitle 生成
    title: agentName ? `${agentName}${agentTitle ? ` · ${agentTitle}` : ""}` : "自定义 Agent",
    interviewType: raw.interviewType || "自定义面试",
    roleBadge: raw.roleBadge || "自定义",
    evaluationFocus: Array.isArray(raw.evaluationFocus) ? raw.evaluationFocus.filter(Boolean) : [],
    avatar: raw.avatar || "/avatars/professional.svg",
    backgroundColor: raw.backgroundColor || "#f0f4f8",
    accentColor: raw.accentColor || "#C8A96E",
    openingMessage: raw.openingMessage || "你好,我是自定义 Agent。请先做一个简短的自我介绍。",
    quickReplies: Array.isArray(raw.quickReplies) ? raw.quickReplies.filter(Boolean) : [],
    errorMessage: raw.errorMessage || "当前面试连接中断了,请稍后重试。",
    systemPrompt: raw.systemPrompt || "你是一位由 Agent 驱动的 AI 面试官。请像真实面试一样提问,基于候选人的回答继续追问,并给出 0 到 10 分评分。",
    mockReply: {
      high: Array.isArray(raw.mockReply?.high) ? raw.mockReply.high.filter(Boolean) : [],
      medium: Array.isArray(raw.mockReply?.medium) ? raw.mockReply.medium.filter(Boolean) : [],
      low: Array.isArray(raw.mockReply?.low) ? raw.mockReply.low.filter(Boolean) : [],
      followUps: Array.isArray(raw.mockReply?.followUps) ? raw.mockReply.followUps.filter(Boolean) : [],
    },
    isCustom: true,
  };
}

/**
 * 从 localStorage 加载自定义 Agent 列表
 * @returns {Object[]} normalize 后的 Agent 数组
 */
export function loadCustomAgents() {
  try {
    const raw = localStorage.getItem(CUSTOM_AGENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeAgent)
      .filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * 保存自定义 Agent 列表
 * @param {Object[]} agents
 * @returns {boolean}
 */
export function saveCustomAgents(agents) {
  try {
    const data = (Array.isArray(agents) ? agents : [])
      .map(normalizeAgent)
      .filter(Boolean);
    localStorage.setItem(CUSTOM_AGENTS_STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

/**
 * 新增一个 Agent 到列表
 * @param {Object[]} agents 当前列表
 * @param {Object} newAgent 新 Agent(未 normalize)
 * @returns {Object[]} 新列表(新对象)
 */
export function addCustomAgent(agents, newAgent) {
  const normalized = normalizeAgent(newAgent);
  if (!normalized) return agents || [];
  return [...(agents || []), normalized];
}

/**
 * 更新指定 id 的 Agent
 * @param {Object[]} agents
 * @param {string} id
 * @param {Object} patch 部分字段
 * @returns {Object[]} 新列表
 */
export function updateCustomAgent(agents, id, patch) {
  return (agents || []).map((it) =>
    it.id === id ? normalizeAgent({ ...it, ...patch }) : it
  );
}

/**
 * 删除指定 id 的 Agent
 * @param {Object[]} agents
 * @param {string} id
 * @returns {Object[]} 新列表
 */
export function deleteCustomAgent(agents, id) {
  return (agents || []).filter((it) => it.id !== id);
}

/**
 * 判断 Agent 是否为自定义(用于 UI 区分内置/自定义)
 */
export function isCustomAgent(agent) {
  return !!agent?.isCustom || (agent?.id || "").startsWith("custom_");
}
