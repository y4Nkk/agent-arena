import { extractKnowledgeKeywords } from "./knowledge";

function clampScore(score) {
  return Math.max(4, Math.min(9, score));
}

function hashText(text) {
  return [...text].reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

function pickBySeed(items, seed) {
  if (!Array.isArray(items) || items.length === 0) {
    return "";
  }
  return items[Math.abs(seed) % items.length];
}

function scoreMessage(userMessage, knowledgeKeywords = []) {
  const normalized = userMessage.trim();
  // 通用关键词
  const genericKeywords = ["项目", "结果", "指标", "优化", "复盘", "协作", "性能", "方案"];
  const keywordHits = genericKeywords.filter((word) => normalized.includes(word)).length;
  // 简历关键词命中(知识库注入):让用户用简历里的真实技能/项目名时得分更高
  const resumeHits = knowledgeKeywords.filter((k) => normalized.includes(k)).length;
  const baseScore = normalized.length >= 120 ? 8 : normalized.length >= 60 ? 7 : normalized.length >= 25 ? 6 : 5;
  // 简历关键词最多 +2,通用关键词最多 +1
  return clampScore(baseScore + Math.min(1, keywordHits) + Math.min(2, resumeHits));
}

function getFeedbackPool(style, score) {
  const feedback = style.mockReply?.[score >= 8 ? "high" : score >= 6 ? "medium" : "low"];
  if (!Array.isArray(feedback) || feedback.length === 0) {
    return [""];
  }
  return feedback;
}

/**
 * 离线模拟回复
 * @param {string} userMessage
 * @param {Object} style Agent 配置
 * @param {Array} chatHistory
 * @param {Object} [context] 注入上下文 { knowledge } —— 用于命中简历关键词加分
 * @returns {{content: string, score: number}}
 */
export function generateMockReply(userMessage, style, chatHistory = [], context) {
  const knowledgeKeywords = context?.knowledge
    ? extractKnowledgeKeywords(context.knowledge)
    : [];
  const score = scoreMessage(userMessage, knowledgeKeywords);
  const seed = hashText(userMessage) + chatHistory.filter((msg) => msg.role === "user").length;
  const feedback = pickBySeed(getFeedbackPool(style, score), seed);

  // 若命中简历关键词,在反馈中追加提示(让离线模式也体现知识库注入效果)
  const hitResumeKeywords = knowledgeKeywords.filter((k) => userMessage.includes(k));
  let bonus = "";
  if (hitResumeKeywords.length > 0 && score >= 7) {
    bonus = `\n\n(注意到你提到了简历中的「${hitResumeKeywords.slice(0, 3).join("、")}」,这与岗位匹配度较高。)`;
  }

  const followUp = pickBySeed(style.mockReply?.followUps, seed + 7);

  return {
    content: followUp ? `${feedback}${bonus}\n\n${followUp}` : `${feedback}${bonus}`,
    score,
  };
}
