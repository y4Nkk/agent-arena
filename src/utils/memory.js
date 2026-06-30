// 记忆库唯一所有者:跨 Agent 记忆链
// 存储契约:localStorage key = MEMORY_STORAGE_KEY,所有读写必须经过此模块
//
// 记忆链语义:每场面试结束后,记录该 Agent 对候选人的印象。
// 后续 Agent 通过 buildMemoryDigest 看到前面 Agent 的反馈,可针对性追问。

const MEMORY_STORAGE_KEY = "agent-arena-memory-v1";

// 薄弱项关键词识别规则(用于从低分回复中提取薄弱标签)
// 简化规则:命中关键词 → 加入 weaknessTags
const WEAKNESS_RULES = [
  { tag: "表达模糊", keywords: ["不够具体", "比较泛", "不够清晰", "讲不清", "没有说明"] },
  { tag: "缺少量化", keywords: ["量化", "数据", "指标", "结果可验证", "具体数字"] },
  { tag: "技术深度不足", keywords: ["技术深度", "实现细节", "底层", "原理", "名词"] },
  { tag: "结构不清晰", keywords: ["结构", "STAR", "层次", "条理", "逻辑"] },
  { tag: "缺少复盘", keywords: ["复盘", "反思", "重新做", "改进", "做得不一样"] },
  { tag: "岗位匹配弱", keywords: ["匹配", "岗位", "适合", "不适合", "方向"] },
  { tag: "缺少行动证据", keywords: ["你做了什么", "你的贡献", "个人贡献", "动作", "具体行动"] },
  { tag: "系统性不足", keywords: ["架构", "容量", "稳定性", "权衡", "边界"] },
];

// 单场面试记忆的工厂函数
function createInterviewMemory(style) {
  return {
    styleId: style.id,
    styleName: style.name,
    agentName: style.agentName,
    companyName: style.companyName,
    interviewType: style.interviewType,
    accentColor: style.accentColor,
    avatar: style.avatar,
    startedAt: Date.now(),
    lastActiveAt: Date.now(),
    rounds: 0,
    avgScore: 0,
    lastScore: 0,
    scoreSum: 0,
    weaknessTags: [],
    summary: "",
  };
}

function createEmptyMemory() {
  return {
    interviews: {}, // styleId -> interview memory
    crossWeaknesses: [],
    updatedAt: 0,
  };
}

/**
 * 从 localStorage 加载记忆库
 * @returns {Object}
 */
export function loadMemory() {
  try {
    const raw = localStorage.getItem(MEMORY_STORAGE_KEY);
    if (!raw) return createEmptyMemory();
    const parsed = JSON.parse(raw);
    return {
      interviews: parsed.interviews && typeof parsed.interviews === "object" ? parsed.interviews : {},
      crossWeaknesses: Array.isArray(parsed.crossWeaknesses) ? parsed.crossWeaknesses : [],
      updatedAt: parsed.updatedAt || 0,
    };
  } catch {
    return createEmptyMemory();
  }
}

/**
 * 保存记忆库
 * @param {Object} memory
 * @returns {boolean}
 */
export function saveMemory(memory) {
  try {
    const data = {
      interviews: memory.interviews || {},
      crossWeaknesses: memory.crossWeaknesses || [],
      updatedAt: Date.now(),
    };
    localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

/**
 * 从低分回复中提取薄弱项标签
 * @param {number} score
 * @param {string} aiReplyContent
 * @returns {string[]} 薄弱标签(去重)
 */
function detectWeaknesses(score, aiReplyContent) {
  if (score >= 7 || !aiReplyContent) return [];
  const tags = new Set();
  const text = aiReplyContent.toLowerCase();
  for (const rule of WEAKNESS_RULES) {
    if (rule.keywords.some((k) => text.includes(k.toLowerCase()))) {
      tags.add(rule.tag);
    }
  }
  return [...tags];
}

/**
 * 生成单场面试的简短总结
 * @param {Object} mem 单场面试记忆
 * @param {string} lastReply 最后一条 AI 回复
 * @returns {string}
 */
function buildInterviewSummary(mem, lastReply) {
  if (!lastReply) return mem.summary || "";
  // 取最后一条回复的前 80 字符作为总结,去掉换行
  const clean = lastReply.replace(/\s+/g, " ").trim();
  return clean.length > 80 ? clean.slice(0, 78) + "…" : clean;
}

/**
 * 更新一场面试的记忆
 * 唯一的更新入口 —— App.jsx 在每轮 AI 回复后调用
 *
 * @param {Object} memory 当前完整记忆库
 * @param {Object} style 当前 Agent style
 * @param {Object} aiReply 本轮 AI 回复 { content, score }
 * @returns {Object} 更新后的记忆库(新对象,不可变)
 */
export function updateInterviewMemory(memory, style, aiReply) {
  const next = {
    interviews: { ...(memory?.interviews || {}) },
    crossWeaknesses: memory?.crossWeaknesses || [],
    updatedAt: Date.now(),
  };

  const existing = next.interviews[style.id] || createInterviewMemory(style);
  const newRounds = existing.rounds + 1;
  const newScoreSum = (existing.scoreSum || 0) + (aiReply.score || 0);
  const newAvg = Math.round((newScoreSum / newRounds) * 10) / 10;

  // 提取本轮新增薄弱项
  const newWeaknesses = detectWeaknesses(aiReply.score || 0, aiReply.content || "");
  const weaknessSet = new Set([...(existing.weaknessTags || []), ...newWeaknesses]);

  next.interviews[style.id] = {
    ...existing,
    rounds: newRounds,
    scoreSum: newScoreSum,
    avgScore: newAvg,
    lastScore: aiReply.score || 0,
    lastActiveAt: Date.now(),
    weaknessTags: [...weaknessSet],
    summary: buildInterviewSummary(existing, aiReply.content || ""),
  };

  // 重新计算跨 Agent 共性薄弱项(出现 ≥ 2 次)
  const tagCount = new Map();
  Object.values(next.interviews).forEach((m) => {
    (m.weaknessTags || []).forEach((t) => {
      tagCount.set(t, (tagCount.get(t) || 0) + 1);
    });
  });
  next.crossWeaknesses = [...tagCount.entries()]
    .filter(([, count]) => count >= 2)
    .sort((a, b) => b[1] - a[1])
    .map(([tag, count]) => ({ tag, count }));

  return next;
}

/**
 * 重置单场面试记忆(用户在档案室点击"重置该场记忆"时使用)
 * @param {Object} memory
 * @param {string} styleId
 * @returns {Object}
 */
export function resetInterviewMemory(memory, styleId) {
  const next = {
    interviews: { ...(memory?.interviews || {}) },
    crossWeaknesses: memory?.crossWeaknesses || [],
    updatedAt: Date.now(),
  };
  delete next.interviews[styleId];
  // 重新计算共性薄弱项
  const tagCount = new Map();
  Object.values(next.interviews).forEach((m) => {
    (m.weaknessTags || []).forEach((t) => {
      tagCount.set(t, (tagCount.get(t) || 0) + 1);
    });
  });
  next.crossWeaknesses = [...tagCount.entries()]
    .filter(([, count]) => count >= 2)
    .map(([tag, count]) => ({ tag, count }));
  return next;
}

/**
 * 构造记忆链 prompt 摘要(供当前 Agent 消费)
 * 只返回当前 Agent "之前"的 Agent 反馈,按面试时间排序
 *
 * @param {Object} memory
 * @param {string} currentStyleId 当前 Agent ID(排除自己)
 * @returns {string} 摘要文本,空则返回 ""
 */
export function buildMemoryDigest(memory, currentStyleId) {
  if (!memory?.interviews) return "";
  const prior = Object.values(memory.interviews)
    .filter((m) => m.styleId !== currentStyleId && m.rounds > 0)
    .sort((a, b) => (a.lastActiveAt || 0) - (b.lastActiveAt || 0));

  if (prior.length === 0) return "";

  const lines = ["【前序 Agent 对候选人的反馈记忆】"];
  prior.forEach((m, i) => {
    const weaknessStr = (m.weaknessTags || []).length > 0 ? m.weaknessTags.join("、") : "暂无明显薄弱项";
    lines.push(
      `${i + 1}. ${m.companyName} · ${m.agentName}(${m.interviewType}) — 共 ${m.rounds} 轮,平均 ${m.avgScore} 分,最近 ${m.lastScore} 分`
    );
    lines.push(`   薄弱项: ${weaknessStr}`);
    if (m.summary) lines.push(`   总结: ${m.summary}`);
  });

  // 附加共性薄弱项
  if (memory.crossWeaknesses && memory.crossWeaknesses.length > 0) {
    lines.push("");
    lines.push(
      `【跨 Agent 共性薄弱项】${memory.crossWeaknesses.map((w) => `${w.tag}(${w.count}次)`).join("、")}`
    );
    lines.push("请在本面试中重点验证/追问这些共性薄弱项是否仍然存在。");
  }

  lines.push("");
  lines.push("请基于上述前序反馈,在本场面试中针对性地考察候选人,既验证其是否改进,也挖掘新的薄弱点。");
  return lines.join("\n");
}

/**
 * 获取已面试 Agent 数量(用于 UI 统计)
 */
export function getInterviewedCount(memory) {
  if (!memory?.interviews) return 0;
  return Object.values(memory.interviews).filter((m) => m.rounds > 0).length;
}

/**
 * 获取所有 Agent 的平均分(用于 UI 总览)
 */
export function getOverallAvgScore(memory) {
  if (!memory?.interviews) return 0;
  const valid = Object.values(memory.interviews).filter((m) => m.rounds > 0);
  if (valid.length === 0) return 0;
  const total = valid.reduce((sum, m) => sum + m.avgScore, 0);
  return Math.round((total / valid.length) * 10) / 10;
}
