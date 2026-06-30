import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import {
  createEmptyExperience,
  EXPERIENCE_TYPES,
  isKnowledgeEmpty,
} from "../utils/knowledge";
import {
  getInterviewedCount,
  getOverallAvgScore,
} from "../utils/memory";
import SettingsTab from "./SettingsTab";

export const TABS = [
  {
    key: "resume",
    label: "我的简历",
    desc: "知识库",
    icon: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="8" y1="13" x2="16" y2="13" />
        <line x1="8" y1="17" x2="13" y2="17" />
      </>
    ),
  },
  {
    key: "memory",
    label: "记忆链",
    desc: "跨 Agent",
    icon: (
      <>
        <path d="M12 2a4 4 0 0 0-4 4v1a4 4 0 0 0-4 4v1a4 4 0 0 0 4 4v1a4 4 0 0 0 8 0v-1a4 4 0 0 0 4-4v-1a4 4 0 0 0-4-4V6a4 4 0 0 0-4-4z" />
        <line x1="12" y1="6" x2="12" y2="18" />
        <line x1="8" y1="10" x2="8" y2="14" />
        <line x1="16" y1="10" x2="16" y2="14" />
      </>
    ),
  },
  {
    key: "track",
    label: "面试轨迹",
    desc: "数据复盘",
    icon: (
      <>
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
      </>
    ),
  },
  {
    key: "settings",
    label: "设置",
    desc: "API · 音效",
    icon: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </>
    ),
  },
];

// ---------- 共用样式 ----------
const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 1000,
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
    padding: "16px 16px 96px",
  },
  backdrop: {
    position: "absolute",
    inset: 0,
    background: "rgba(61, 46, 31, 0.4)",
    backdropFilter: "blur(8px)",
    WebkitBackdropFilter: "blur(8px)",
  },
  panel: {
    position: "relative",
    width: "100%",
    maxWidth: "760px",
    maxHeight: "calc(100vh - 120px)",
    background: "rgba(255, 255, 255, 0.96)",
    backdropFilter: "blur(24px)",
    WebkitBackdropFilter: "blur(24px)",
    borderRadius: "20px 20px 12px 12px",
    border: "1px solid rgba(200, 169, 110, 0.15)",
    boxShadow: "0 24px 64px rgba(139, 115, 85, 0.2), 0 4px 16px rgba(0,0,0,0.06)",
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    animation: "dossierAppear 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
    zIndex: 1,
  },
  header: {
    padding: "20px 24px 16px",
    borderBottom: "1px solid rgba(200, 169, 110, 0.1)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexShrink: 0,
  },
  title: {
    fontSize: "18px",
    fontWeight: 700,
    color: "#3D2E1F",
    fontFamily: "'Inter', -apple-system, sans-serif",
  },
  subtitle: {
    fontSize: "12px",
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
  body: {
    flex: 1,
    overflowY: "auto",
    padding: "20px 24px",
    scrollbarWidth: "thin",
  },
  footer: {
    padding: "14px 24px",
    borderTop: "1px solid rgba(200, 169, 110, 0.1)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px",
    flexShrink: 0,
  },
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
  textarea: {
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
    resize: "vertical",
    minHeight: "80px",
    lineHeight: "1.6",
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

// ---------- 简历编辑 Tab ----------
function ResumeTab({ knowledge, onChange }) {
  const updateBasic = (field, value) => {
    onChange({
      ...knowledge,
      basic: { ...knowledge.basic, [field]: value },
    });
  };

  const updateSkillText = (text) => {
    const skills = text
      .split(/[,，、\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    updateBasic("skills", skills);
  };

  const addExperience = () => {
    onChange({
      ...knowledge,
      experiences: [...(knowledge.experiences || []), createEmptyExperience()],
    });
  };

  const updateExperience = (id, patch) => {
    onChange({
      ...knowledge,
      experiences: (knowledge.experiences || []).map((e) =>
        e.id === id ? { ...e, ...patch } : e
      ),
    });
  };

  const removeExperience = (id) => {
    onChange({
      ...knowledge,
      experiences: (knowledge.experiences || []).filter((e) => e.id !== id),
    });
  };

  const updateHighlightsText = (id, text) => {
    const highlights = text
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    updateExperience(id, { highlights });
  };

  const empty = isKnowledgeEmpty(knowledge);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {empty && (
        <div
          style={{
            padding: "12px 16px",
            borderRadius: "10px",
            background: "rgba(200, 169, 110, 0.08)",
            border: "1px solid rgba(200, 169, 110, 0.2)",
            fontSize: "12px",
            color: "#8B7355",
            lineHeight: 1.6,
          }}
        >
          填写简历后,9 位 Agent 会基于你的真实经历提问与深挖,而不是让你凭空编造。
          简历保存在本机 localStorage,不会上传任何服务器。
        </div>
      )}

      {/* 基本信息 */}
      <div style={styles.card}>
        <div
          style={{
            fontSize: "13px",
            fontWeight: 600,
            color: "#3D2E1F",
            marginBottom: "12px",
          }}
        >
          基本信息
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "12px",
            marginBottom: "12px",
          }}
        >
          <div>
            <label style={styles.label}>姓名</label>
            <input
              type="text"
              value={knowledge.basic?.name || ""}
              onChange={(e) => updateBasic("name", e.target.value)}
              placeholder="如:张小明"
              style={styles.input}
              onFocus={focusHandler}
              onBlur={blurHandler}
            />
          </div>
          <div>
            <label style={styles.label}>目标岗位</label>
            <input
              type="text"
              value={knowledge.basic?.targetRole || ""}
              onChange={(e) => updateBasic("targetRole", e.target.value)}
              placeholder="如:前端工程师"
              style={styles.input}
              onFocus={focusHandler}
              onBlur={blurHandler}
            />
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "12px" }}>
          <div>
            <label style={styles.label}>目标级别</label>
            <input
              type="text"
              value={knowledge.basic?.targetLevel || ""}
              onChange={(e) => updateBasic("targetLevel", e.target.value)}
              placeholder="如:P6 / 中级"
              style={styles.input}
              onFocus={focusHandler}
              onBlur={blurHandler}
            />
          </div>
          <div>
            <label style={styles.label}>技能栈(逗号/顿号分隔)</label>
            <input
              type="text"
              value={(knowledge.basic?.skills || []).join("、")}
              onChange={(e) => updateSkillText(e.target.value)}
              placeholder="如:React、TypeScript、Node.js"
              style={styles.input}
              onFocus={focusHandler}
              onBlur={blurHandler}
            />
          </div>
        </div>

        <div>
          <label style={styles.label}>自我介绍</label>
          <textarea
            value={knowledge.basic?.selfIntro || ""}
            onChange={(e) => updateBasic("selfIntro", e.target.value)}
            placeholder="一段话概括你的背景、优势与求职方向"
            style={styles.textarea}
            onFocus={focusHandler}
            onBlur={blurHandler}
          />
        </div>
      </div>

      {/* 经历列表 */}
      <div style={styles.card}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "12px",
          }}
        >
          <div style={{ fontSize: "13px", fontWeight: 600, color: "#3D2E1F" }}>
            经历({(knowledge.experiences || []).length})
          </div>
          <button
            onClick={addExperience}
            style={{
              padding: "6px 12px",
              borderRadius: "8px",
              border: "1px solid rgba(200, 169, 110, 0.25)",
              background: "rgba(200, 169, 110, 0.08)",
              color: "#8B7355",
              fontSize: "11px",
              fontWeight: 500,
              cursor: "pointer",
              fontFamily: "'Inter', sans-serif",
              display: "flex",
              alignItems: "center",
              gap: "4px",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(200, 169, 110, 0.15)";
              e.currentTarget.style.color = "#3D2E1F";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(200, 169, 110, 0.08)";
              e.currentTarget.style.color = "#8B7355";
            }}
          >
            + 添加经历
          </button>
        </div>

        {(knowledge.experiences || []).length === 0 ? (
          <div
            style={{
              padding: "20px",
              textAlign: "center",
              fontSize: "12px",
              color: "#B8A88A",
            }}
          >
            还没有经历,点击右上角添加
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {(knowledge.experiences || []).map((exp, idx) => (
              <ExperienceCard
                key={exp.id}
                exp={exp}
                index={idx}
                onUpdate={(patch) => updateExperience(exp.id, patch)}
                onRemove={() => removeExperience(exp.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ExperienceCard({ exp, index, onUpdate, onRemove }) {
  const [expanded, setExpanded] = useState(!exp.title);

  return (
    <div
      style={{
        padding: "12px",
        borderRadius: "10px",
        background: "rgba(255, 255, 255, 0.5)",
        border: "1px solid rgba(200, 169, 110, 0.12)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          marginBottom: expanded ? "10px" : "0",
        }}
      >
        <button
          onClick={() => setExpanded(!expanded)}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "#8B7355",
            fontSize: "11px",
            padding: "2px 6px",
            borderRadius: "4px",
          }}
        >
          {expanded ? "▼" : "▶"} #{index + 1}
        </button>
        <span style={{ fontSize: "12px", fontWeight: 500, color: "#3D2E1F", flex: 1 }}>
          {exp.title || "(未命名经历)"} {exp.org && `@ ${exp.org}`}
        </span>
        <button
          onClick={onRemove}
          style={{
            background: "rgba(220, 38, 38, 0.06)",
            border: "none",
            cursor: "pointer",
            color: "#dc2626",
            fontSize: "11px",
            padding: "4px 8px",
            borderRadius: "6px",
          }}
        >
          删除
        </button>
      </div>

      {expanded && (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "120px 1fr 1fr", gap: "8px" }}>
            <select
              value={exp.type}
              onChange={(e) => onUpdate({ type: e.target.value })}
              style={{ ...styles.input, cursor: "pointer" }}
              onFocus={focusHandler}
              onBlur={blurHandler}
            >
              {EXPERIENCE_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={exp.title}
              onChange={(e) => onUpdate({ title: e.target.value })}
              placeholder="标题(如:高级前端工程师 / XX 系统)"
              style={styles.input}
              onFocus={focusHandler}
              onBlur={blurHandler}
            />
            <input
              type="text"
              value={exp.org}
              onChange={(e) => onUpdate({ org: e.target.value })}
              placeholder="机构(如:字节跳动)"
              style={styles.input}
              onFocus={focusHandler}
              onBlur={blurHandler}
            />
          </div>
          <input
            type="text"
            value={exp.period}
            onChange={(e) => onUpdate({ period: e.target.value })}
            placeholder="时间段(如:2023.07 - 至今)"
            style={styles.input}
            onFocus={focusHandler}
            onBlur={blurHandler}
          />
          <textarea
            value={exp.description}
            onChange={(e) => onUpdate({ description: e.target.value })}
            placeholder="简短描述你做了什么、用了什么、解决了什么"
            style={styles.textarea}
            onFocus={focusHandler}
            onBlur={blurHandler}
          />
          <div>
            <label style={styles.label}>关键成就(每行一条)</label>
            <textarea
              value={(exp.highlights || []).join("\n")}
              onChange={(e) => updateHighlightsText(exp.id, e.target.value)}
              placeholder={"如:\n性能优化使首屏加载从 4s 降到 1.2s\n主导 XX 模块从 0 到 1 落地"}
              style={{ ...styles.textarea, minHeight: "60px" }}
              onFocus={focusHandler}
              onBlur={blurHandler}
            />
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- 记忆链 Tab ----------
function MemoryTab({ agents: allStyles, memory, onReset }) {
  const interviewedCount = getInterviewedCount(memory);
  const overallAvg = getOverallAvgScore(memory);
  const crossWeaknesses = memory?.crossWeaknesses || [];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
      {/* 统计概览 */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "10px",
        }}
      >
        <div style={styles.card}>
          <div style={{ fontSize: "11px", color: "#8B7355", marginBottom: "4px" }}>
            已完成面试
          </div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#3D2E1F" }}>
            {interviewedCount}
            <span style={{ fontSize: "13px", color: "#B8A88A", fontWeight: 400 }}>
              {" "}
              / {allStyles.length}
            </span>
          </div>
        </div>
        <div style={styles.card}>
          <div style={{ fontSize: "11px", color: "#8B7355", marginBottom: "4px" }}>
            综合平均分
          </div>
          <div style={{ fontSize: "22px", fontWeight: 700, color: "#C8A96E" }}>
            {overallAvg || "—"}
            {overallAvg > 0 && (
              <span style={{ fontSize: "13px", color: "#B8A88A", fontWeight: 400 }}>
                {" "}
                / 10
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 共性薄弱项 */}
      {crossWeaknesses.length > 0 && (
        <div
          style={{
            padding: "12px 16px",
            borderRadius: "12px",
            background: "rgba(220, 38, 38, 0.05)",
            border: "1px solid rgba(220, 38, 38, 0.15)",
          }}
        >
          <div
            style={{
              fontSize: "11px",
              fontWeight: 600,
              color: "#dc2626",
              marginBottom: "8px",
              letterSpacing: "0.05em",
            }}
          >
            ⚠ 跨 Agent 共性薄弱项
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
            {crossWeaknesses.map((w) => (
              <span
                key={w.tag}
                style={{
                  padding: "4px 10px",
                  borderRadius: "8px",
                  background: "rgba(220, 38, 38, 0.08)",
                  border: "1px solid rgba(220, 38, 38, 0.15)",
                  color: "#dc2626",
                  fontSize: "11px",
                  fontWeight: 500,
                }}
              >
                {w.tag} · {w.count}次
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 9 位 Agent 记忆链 */}
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <div style={{ fontSize: "12px", fontWeight: 600, color: "#3D2E1F" }}>
          Agent 记忆链
        </div>
        {allStyles.map((s) => {
          const mem = memory?.interviews?.[s.id];
          const has = mem && mem.rounds > 0;
          return (
            <MemoryRow
              key={s.id}
              style={s}
              mem={mem}
              has={has}
              onReset={() => onReset(s.id)}
            />
          );
        })}
      </div>
    </div>
  );
}

function MemoryRow({ style, mem, has, onReset }) {
  const [expanded, setExpanded] = useState(false);
  const accent = style.accentColor || "#C8A96E";

  return (
    <div
      style={{
        padding: "12px",
        borderRadius: "12px",
        background: has ? "rgba(255, 255, 255, 0.6)" : "rgba(139, 115, 85, 0.03)",
        border: `1px solid ${has ? `${accent}25` : "rgba(200, 169, 110, 0.08)"}`,
        opacity: has ? 1 : 0.55,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <img
          src={style.avatar}
          alt=""
          style={{
            width: "36px",
            height: "36px",
            borderRadius: "10px",
            border: `1.5px solid ${accent}25`,
            objectFit: "cover",
            flexShrink: 0,
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: "13px", fontWeight: 600, color: "#3D2E1F" }}>
            {style.companyName} · {style.agentName}
          </div>
          <div style={{ fontSize: "11px", color: "#8B7355", marginTop: "2px" }}>
            {style.interviewType}
          </div>
        </div>
        {has ? (
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div
              style={{
                padding: "4px 10px",
                borderRadius: "8px",
                background: `${accent}12`,
                color: accent,
                fontSize: "12px",
                fontWeight: 600,
              }}
            >
              {mem.avgScore} 分
            </div>
            <div
              style={{
                padding: "3px 8px",
                borderRadius: "6px",
                background: "rgba(139, 115, 85, 0.08)",
                color: "#8B7355",
                fontSize: "10px",
              }}
            >
              {mem.rounds} 轮
            </div>
            <button
              onClick={() => setExpanded(!expanded)}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                color: "#8B7355",
                fontSize: "11px",
                padding: "4px",
              }}
            >
              {expanded ? "▲" : "▼"}
            </button>
          </div>
        ) : (
          <span
            style={{
              fontSize: "10px",
              color: "#B8A88A",
              padding: "3px 8px",
              borderRadius: "6px",
              background: "rgba(139, 115, 85, 0.04)",
            }}
          >
            未面
          </span>
        )}
      </div>

      {has && expanded && (
        <div
          style={{
            marginTop: "10px",
            paddingTop: "10px",
            borderTop: "1px solid rgba(200, 169, 110, 0.1)",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          {(mem.weaknessTags || []).length > 0 && (
            <div>
              <div style={{ fontSize: "10px", color: "#8B7355", marginBottom: "4px" }}>
                薄弱项
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                {mem.weaknessTags.map((t) => (
                  <span
                    key={t}
                    style={{
                      padding: "2px 8px",
                      borderRadius: "6px",
                      background: "rgba(220, 38, 38, 0.06)",
                      border: "1px solid rgba(220, 38, 38, 0.12)",
                      color: "#dc2626",
                      fontSize: "10px",
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
          {mem.summary && (
            <div>
              <div style={{ fontSize: "10px", color: "#8B7355", marginBottom: "4px" }}>
                最后印象
              </div>
              <div
                style={{
                  fontSize: "12px",
                  color: "#5C4F43",
                  lineHeight: 1.6,
                  padding: "8px 10px",
                  background: "rgba(139, 115, 85, 0.04)",
                  borderRadius: "8px",
                }}
              >
                {mem.summary}
              </div>
            </div>
          )}
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <button
              onClick={onReset}
              style={{
                padding: "4px 10px",
                borderRadius: "6px",
                border: "1px solid rgba(220, 38, 38, 0.2)",
                background: "rgba(220, 38, 38, 0.04)",
                color: "#dc2626",
                fontSize: "11px",
                cursor: "pointer",
              }}
            >
              清除此 Agent 记忆
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- 面试轨迹 Tab ----------
function TrackTab({ agents: allStyles, memory }) {
  const data = useMemo(() => {
    return allStyles.map((s) => {
      const mem = memory?.interviews?.[s.id];
      return {
        style: s,
        avgScore: mem?.rounds > 0 ? mem.avgScore : 0,
        rounds: mem?.rounds || 0,
        interviewed: mem?.rounds > 0,
      };
    });
  }, [allStyles, memory]);

  const maxScore = 10;
  const interviewed = data.filter((d) => d.interviewed);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <div style={styles.card}>
        <div style={{ fontSize: "13px", fontWeight: 600, color: "#3D2E1F", marginBottom: "12px" }}>
          各 Agent 平均分对比
        </div>
        {interviewed.length === 0 ? (
          <div
            style={{
              padding: "24px",
              textAlign: "center",
              fontSize: "12px",
              color: "#B8A88A",
            }}
          >
            还没有面试记录,先去 3D 会场和 Agent 聊几轮吧
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {data.map((d) => {
              const accent = d.style.accentColor || "#C8A96E";
              const widthPct = (d.avgScore / maxScore) * 100;
              return (
                <div key={d.style.id} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div
                    style={{
                      width: "120px",
                      fontSize: "11px",
                      color: d.interviewed ? "#3D2E1F" : "#B8A88A",
                      fontWeight: d.interviewed ? 500 : 400,
                      flexShrink: 0,
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                    title={`${d.style.companyName} · ${d.style.agentName}`}
                  >
                    {d.style.agentName}
                  </div>
                  <div
                    style={{
                      flex: 1,
                      height: "20px",
                      background: "rgba(139, 115, 85, 0.06)",
                      borderRadius: "6px",
                      overflow: "hidden",
                      position: "relative",
                    }}
                  >
                    {d.interviewed && (
                      <div
                        style={{
                          height: "100%",
                          width: `${widthPct}%`,
                          background: `linear-gradient(90deg, ${accent}cc, ${accent})`,
                          borderRadius: "6px",
                          transition: "width 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "flex-end",
                          paddingRight: "8px",
                          color: "#FFFFFF",
                          fontSize: "10px",
                          fontWeight: 600,
                        }}
                      >
                        {d.avgScore}
                      </div>
                    )}
                  </div>
                  <div
                    style={{
                      width: "40px",
                      fontSize: "10px",
                      color: "#8B7355",
                      textAlign: "right",
                      flexShrink: 0,
                    }}
                  >
                    {d.interviewed ? `${d.rounds}轮` : "—"}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {interviewed.length >= 2 && (
        <div style={styles.card}>
          <div style={{ fontSize: "13px", fontWeight: 600, color: "#3D2E1F", marginBottom: "8px" }}>
            雷达图(9 维能力分布)
          </div>
          <RadarChart data={data} />
        </div>
      )}
    </div>
  );
}

function RadarChart({ data }) {
  const interviewed = data.filter((d) => d.interviewed);
  const size = 280;
  const center = size / 2;
  const radius = 110;
  const n = interviewed.length;
  if (n < 3) {
    return (
      <div
        style={{
          padding: "20px",
          textAlign: "center",
          fontSize: "11px",
          color: "#B8A88A",
        }}
      >
        需至少完成 3 场面试才能绘制雷达图
      </div>
    );
  }
  // 计算多边形顶点
  const points = interviewed.map((d, i) => {
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
    const r = (d.avgScore / 10) * radius;
    return {
      x: center + Math.cos(angle) * r,
      y: center + Math.sin(angle) * r,
      labelX: center + Math.cos(angle) * (radius + 18),
      labelY: center + Math.sin(angle) * (radius + 18),
      d,
    };
  });
  const polygon = points.map((p) => `${p.x},${p.y}`).join(" ");

  // 网格圆(5 圈)
  const gridCircles = [2, 4, 6, 8, 10].map((s) => (s / 10) * radius);

  return (
    <div style={{ display: "flex", justifyContent: "center" }}>
      <svg width={size} height={size} style={{ maxWidth: "100%" }}>
        {/* 网格 */}
        {gridCircles.map((r, i) => (
          <circle
            key={i}
            cx={center}
            cy={center}
            r={r}
            fill="none"
            stroke="rgba(139, 115, 85, 0.1)"
            strokeWidth="1"
          />
        ))}
        {/* 轴线 */}
        {points.map((p, i) => {
          const angle = (i / n) * Math.PI * 2 - Math.PI / 2;
          return (
            <line
              key={i}
              x1={center}
              y1={center}
              x2={center + Math.cos(angle) * radius}
              y2={center + Math.sin(angle) * radius}
              stroke="rgba(139, 115, 85, 0.08)"
              strokeWidth="1"
            />
          );
        })}
        {/* 数据多边形 */}
        <polygon
          points={polygon}
          fill="rgba(200, 169, 110, 0.2)"
          stroke="#C8A96E"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* 顶点 */}
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="3" fill="#C8A96E" />
        ))}
        {/* 标签 */}
        {points.map((p, i) => (
          <text
            key={i}
            x={p.labelX}
            y={p.labelY}
            fill="#5C4F43"
            fontSize="9"
            fontFamily="'Inter', sans-serif"
            textAnchor="middle"
            dominantBaseline="middle"
          >
            {p.d.style.agentName}
          </text>
        ))}
      </svg>
    </div>
  );
}

// ---------- 主组件 ----------
export default function DossierPanel({
  isOpen,
  onClose,
  agents: allStyles,
  knowledge,
  memory,
  onSaveKnowledge,
  onResetInterviewMemory,
  activeTab,
}) {
  const [draft, setDraft] = useState(knowledge);
  const [savedFlash, setSavedFlash] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setDraft(knowledge);
      setSavedFlash(false);
    }
  }, [isOpen, knowledge]);

  if (!isOpen) return null;

  const tab = activeTab || "resume";
  const dirty = JSON.stringify(draft) !== JSON.stringify(knowledge);

  const handleManualSave = () => {
    onSaveKnowledge(draft);
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1800);
  };

  return createPortal(
    <div style={styles.overlay}>
      <div style={styles.backdrop} onClick={onClose} />

      <div style={styles.panel}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <div style={styles.title}>档案室</div>
            <div style={styles.subtitle}>知识库 · 跨 Agent 记忆链 · 面试轨迹</div>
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
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div style={styles.body}>
          {tab === "resume" && (
            <ResumeTab knowledge={draft} onChange={setDraft} />
          )}
          {tab === "memory" && (
            <MemoryTab
              agents={allStyles}
              memory={memory}
              onReset={onResetInterviewMemory}
            />
          )}
          {tab === "track" && (
            <TrackTab agents={allStyles} memory={memory} />
          )}
          {tab === "settings" && (
            <SettingsTab active={tab === "settings"} />
          )}
        </div>

        {/* Footer:提示 + 保存按钮(仅简历 Tab) */}
        <div style={styles.footer}>
          <div style={{ fontSize: "11px", color: "#B8A88A" }}>
            {tab === "resume" &&
              (dirty ? "有未保存的修改" : "已保存到本机")}
            {tab === "memory" && "记忆链在每轮对话后自动更新"}
            {tab === "track" && "数据来自记忆库,实时同步"}
            {tab === "settings" && "API 配置保存在本机 localStorage"}
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            {savedFlash && (
              <span style={{ fontSize: "12px", color: "#16a34a", fontWeight: 500 }}>
                ✓ 已保存
              </span>
            )}
            {tab === "resume" && (
              <button
                onClick={handleManualSave}
                disabled={!dirty}
                style={{
                  padding: "8px 20px",
                  borderRadius: "10px",
                  border: "none",
                  background: dirty ? "#C8A96E" : "rgba(139, 115, 85, 0.15)",
                  color: dirty ? "#FFFFFF" : "#B8A88A",
                  fontSize: "13px",
                  fontWeight: 600,
                  fontFamily: "'Inter', sans-serif",
                  cursor: dirty ? "pointer" : "default",
                  transition: "all 0.2s ease",
                  boxShadow: dirty ? "0 2px 8px rgba(200, 169, 110, 0.25)" : "none",
                }}
                onMouseEnter={(e) => {
                  if (dirty) {
                    e.currentTarget.style.background = "#B8993E";
                    e.currentTarget.style.transform = "translateY(-1px)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (dirty) {
                    e.currentTarget.style.background = "#C8A96E";
                    e.currentTarget.style.transform = "translateY(0)";
                  }
                }}
              >
                保存简历
              </button>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes dossierAppear {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>,
    document.body
  );
}
