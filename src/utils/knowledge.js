// 知识库唯一所有者:用户简历 + 经历
// 存储契约:localStorage key = KNOWLEDGE_STORAGE_KEY,所有读写必须经过此模块

const KNOWLEDGE_STORAGE_KEY = "agent-arena-knowledge-v1";

// 经历类型枚举(单一来源)
export const EXPERIENCE_TYPES = [
  { value: "work", label: "工作经历" },
  { value: "project", label: "项目经历" },
  { value: "education", label: "教育经历" },
];

// 默认空知识库
function createEmptyKnowledge() {
  return {
    basic: {
      name: "",
      targetRole: "",
      targetLevel: "",
      skills: [],
      selfIntro: "",
    },
    experiences: [],
    updatedAt: 0,
  };
}

// 生成经历 ID
function generateExpId() {
  return `exp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

/**
 * 从 localStorage 加载知识库
 * @returns {Object} 知识库对象
 */
export function loadKnowledge() {
  try {
    const raw = localStorage.getItem(KNOWLEDGE_STORAGE_KEY);
    if (!raw) return createEmptyKnowledge();
    const parsed = JSON.parse(raw);
    return {
      basic: {
        name: parsed.basic?.name || "",
        targetRole: parsed.basic?.targetRole || "",
        targetLevel: parsed.basic?.targetLevel || "",
        skills: Array.isArray(parsed.basic?.skills) ? parsed.basic.skills : [],
        selfIntro: parsed.basic?.selfIntro || "",
      },
      experiences: Array.isArray(parsed.experiences)
        ? parsed.experiences.map((e) => ({
            id: e.id || generateExpId(),
            type: EXPERIENCE_TYPES.some((t) => t.value === e.type) ? e.type : "work",
            title: e.title || "",
            org: e.org || "",
            period: e.period || "",
            description: e.description || "",
            highlights: Array.isArray(e.highlights) ? e.highlights : [],
          }))
        : [],
      updatedAt: parsed.updatedAt || 0,
    };
  } catch {
    return createEmptyKnowledge();
  }
}

/**
 * 保存知识库
 * @param {Object} knowledge 知识库对象
 * @returns {boolean} 是否保存成功
 */
export function saveKnowledge(knowledge) {
  try {
    const data = {
      basic: {
        name: knowledge.basic?.name || "",
        targetRole: knowledge.basic?.targetRole || "",
        targetLevel: knowledge.basic?.targetLevel || "",
        skills: Array.isArray(knowledge.basic?.skills) ? knowledge.basic.skills : [],
        selfIntro: knowledge.basic?.selfIntro || "",
      },
      experiences: (knowledge.experiences || []).map((e) => ({
        id: e.id || generateExpId(),
        type: e.type || "work",
        title: e.title || "",
        org: e.org || "",
        period: e.period || "",
        description: e.description || "",
        highlights: Array.isArray(e.highlights) ? e.highlights : [],
      })),
      updatedAt: Date.now(),
    };
    localStorage.setItem(KNOWLEDGE_STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

/**
 * 创建一条空经历(用于 UI 新增)
 */
export function createEmptyExperience() {
  return {
    id: generateExpId(),
    type: "work",
    title: "",
    org: "",
    period: "",
    description: "",
    highlights: [],
  };
}

/**
 * 判断知识库是否为空(用于决定是否注入 prompt)
 * @param {Object} knowledge
 * @returns {boolean}
 */
export function isKnowledgeEmpty(knowledge) {
  if (!knowledge) return true;
  const b = knowledge.basic || {};
  const hasBasic = b.name || b.targetRole || b.selfIntro || (b.skills && b.skills.length > 0);
  const hasExp = Array.isArray(knowledge.experiences) && knowledge.experiences.length > 0;
  return !hasBasic && !hasExp;
}

/**
 * 将知识库压缩为 prompt 摘要(供 api.js / mock.js 消费)
 * 唯一的摘要生成入口 —— 任何 prompt 注入都从这里取
 * @param {Object} knowledge
 * @returns {string} 摘要文本,空则返回 ""
 */
export function buildKnowledgeDigest(knowledge) {
  if (isKnowledgeEmpty(knowledge)) return "";
  const b = knowledge.basic || {};
  const lines = [];
  if (b.name) lines.push(`姓名: ${b.name}`);
  if (b.targetRole) lines.push(`目标岗位: ${b.targetRole}${b.targetLevel ? ` · ${b.targetLevel}` : ""}`);
  if (b.skills && b.skills.length > 0) lines.push(`技能栈: ${b.skills.join("、")}`);
  if (b.selfIntro) lines.push(`自我介绍: ${b.selfIntro}`);

  const validExps = (knowledge.experiences || []).filter((e) => e.title || e.org || e.description);
  if (validExps.length > 0) {
    lines.push("");
    lines.push("经历:");
    validExps.slice(0, 5).forEach((e, i) => {
      const typeLabel = EXPERIENCE_TYPES.find((t) => t.value === e.type)?.label || "经历";
      const header = `[${i + 1}] ${typeLabel} · ${e.title || "未命名"}${e.org ? ` @ ${e.org}` : ""}${e.period ? ` (${e.period})` : ""}`;
      lines.push(header);
      if (e.description) lines.push(`  描述: ${e.description}`);
      if (e.highlights && e.highlights.length > 0) {
        e.highlights.slice(0, 3).forEach((h) => lines.push(`  · ${h}`));
      }
    });
  }
  return lines.join("\n");
}

/**
 * 提取知识库中的关键词(供 mock 离线评分使用)
 * @param {Object} knowledge
 * @returns {string[]} 关键词数组
 */
export function extractKnowledgeKeywords(knowledge) {
  if (!knowledge) return [];
  const keywords = new Set();
  const b = knowledge.basic || {};
  if (b.targetRole) b.targetRole.split(/[\s/、,，]+/).forEach((s) => s && keywords.add(s));
  if (b.skills) b.skills.forEach((s) => s && keywords.add(s));
  (knowledge.experiences || []).forEach((e) => {
    if (e.title) keywords.add(e.title);
    if (e.org) keywords.add(e.org);
  });
  return [...keywords].filter((k) => k.length >= 2);
}
