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

function scoreMessage(userMessage) {
  const normalized = userMessage.trim();
  const keywords = ["项目", "结果", "指标", "优化", "复盘", "协作", "性能", "方案"];
  const keywordHits = keywords.filter((word) => normalized.includes(word)).length;
  const baseScore = normalized.length >= 120 ? 8 : normalized.length >= 60 ? 7 : normalized.length >= 25 ? 6 : 5;
  return clampScore(baseScore + Math.min(1, keywordHits));
}

function getFeedbackPool(style, score) {
  const feedback = style.mockReply?.[score >= 8 ? "high" : score >= 6 ? "medium" : "low"];
  if (!Array.isArray(feedback) || feedback.length === 0) {
    return [""];
  }
  return feedback;
}

export function generateMockReply(userMessage, style, chatHistory = []) {
  const score = scoreMessage(userMessage);
  const seed = hashText(userMessage) + chatHistory.filter((msg) => msg.role === "user").length;
  const feedback = pickBySeed(getFeedbackPool(style, score), seed);
  const followUp = pickBySeed(style.mockReply?.followUps, seed + 7);

  return {
    content: followUp ? `${feedback}\n\n${followUp}` : feedback,
    score,
  };
}
