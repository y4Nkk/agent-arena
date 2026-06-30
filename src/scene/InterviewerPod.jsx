import { useRef, useState, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";

// ─── Canvas-based monitor screen textures ────────────────────────

const SCREEN_W = 512;
const SCREEN_H = 320;

// Helper: draw rounded rect
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// ── HR candidate dashboard ──
function drawHrScreen(ctx) {
  // Background
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Top bar
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, SCREEN_W, 36);
  ctx.fillStyle = "#94a3b8";
  ctx.font = "13px sans-serif";
  ctx.fillText("● ● ●", 14, 24);
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText("候选人评估系统", 180, 24);

  // Sidebar
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 36, 110, SCREEN_H);
  const menuItems = ["待筛选", "面试中", "已通过", "已淘汰"];
  const menuColors = ["#3b82f6", "#f59e0b", "#22c55e", "#6b7280"];
  menuItems.forEach((item, i) => {
    ctx.fillStyle = i === 0 ? "#1e3a5f" : "transparent";
    roundRect(ctx, 8, 50 + i * 36, 94, 28, 6);
    ctx.fill();
    ctx.fillStyle = menuColors[i];
    ctx.beginPath();
    ctx.arc(22, 64 + i * 36, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = i === 0 ? "#e2e8f0" : "#94a3b8";
    ctx.font = "12px sans-serif";
    ctx.fillText(item, 32, 68 + i * 36);
  });

  // Main content — candidate cards
  const cards = [
    { name: "张伟", pos: "前端工程师", score: 85, status: "通过" },
    { name: "李娜", pos: "产品经理", score: 72, status: "待定" },
    { name: "王强", pos: "后端开发", score: 91, status: "通过" },
  ];
  cards.forEach((c, i) => {
    const y = 48 + i * 72;
    ctx.fillStyle = "#334155";
    roundRect(ctx, 120, y, 378, 60, 8);
    ctx.fill();
    // Avatar circle
    ctx.fillStyle = c.score > 80 ? "#3b82f6" : "#f59e0b";
    ctx.beginPath();
    ctx.arc(148, y + 30, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 14px sans-serif";
    ctx.fillText(c.name[0], 141, y + 35);
    // Name and position
    ctx.fillStyle = "#f1f5f9";
    ctx.font = "bold 13px sans-serif";
    ctx.fillText(c.name, 174, y + 24);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px sans-serif";
    ctx.fillText(c.pos, 174, y + 42);
    // Score bar
    ctx.fillStyle = "#1e293b";
    roundRect(ctx, 340, y + 18, 80, 8, 4);
    ctx.fill();
    ctx.fillStyle = c.score > 80 ? "#22c55e" : "#f59e0b";
    roundRect(ctx, 340, y + 18, (c.score / 100) * 80, 8, 4);
    ctx.fill();
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText(c.score + "%", 428, y + 26);
    // Status badge
    ctx.fillStyle = c.status === "通过" ? "rgba(34,197,94,0.2)" : "rgba(245,158,11,0.2)";
    roundRect(ctx, 430, y + 34, 52, 18, 9);
    ctx.fill();
    ctx.fillStyle = c.status === "通过" ? "#22c55e" : "#f59e0b";
    ctx.font = "10px sans-serif";
    ctx.fillText(c.status, 442, y + 47);
  });
}

// ── Tech code editor ──
function drawTechScreen(ctx) {
  ctx.fillStyle = "#1e1e2e";
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Tab bar
  ctx.fillStyle = "#181825";
  ctx.fillRect(0, 0, SCREEN_W, 30);
  const tabs = ["app.jsx", "api.js", "utils.ts"];
  tabs.forEach((tab, i) => {
    ctx.fillStyle = i === 0 ? "#1e1e2e" : "transparent";
    ctx.fillRect(i * 90, 0, 90, 30);
    ctx.fillStyle = i === 0 ? "#89b4fa" : "#6c7086";
    ctx.font = "11px monospace";
    ctx.fillText(tab, i * 90 + 14, 20);
  });

  // Line numbers
  ctx.fillStyle = "#313244";
  ctx.fillRect(0, 30, 36, SCREEN_H);
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = "#585b70";
    ctx.font = "10px monospace";
    ctx.fillText(String(i + 1).padStart(2, " "), 8, 48 + i * 20);
  }

  // Code lines with syntax highlighting
  const lines = [
    [{ t: "import", c: "#cba6f7" }, { t: " { useState } ", c: "#89dceb" }, { t: "from ", c: "#cba6f7" }, { t: "'react'", c: "#a6e3a1" }],
    [{ t: "import", c: "#cba6f7" }, { t: " { fetch } ", c: "#89dceb" }, { t: "from ", c: "#cba6f7" }, { t: "'./api'", c: "#a6e3a1" }],
    [],
    [{ t: "export default function ", c: "#cba6f7" }, { t: "App", c: "#89b4fa" }, { t: "() {", c: "#cdd6f4" }],
    [{ t: "  const [", c: "#cdd6f4" }, { t: "data", c: "#f9e2af" }, { t: ", ", c: "#cdd6f4" }, { t: "setData", c: "#f9e2af" }, { t: "] = ", c: "#cdd6f4" }, { t: "useState", c: "#89b4fa" }, { t: "([])", c: "#cdd6f4" }],
    [],
    [{ t: "  ", c: "#cdd6f4" }, { t: "useEffect", c: "#89b4fa" }, { t: "(() => {", c: "#cdd6f4" }],
    [{ t: "    ", c: "#cdd6f4" }, { t: "fetch", c: "#89b4fa" }, { t: "(", c: "#cdd6f4" }, { t: "'/api/interview'", c: "#a6e3a1" }, { t: ")", c: "#cdd6f4" }],
    [{ t: "      .", c: "#cdd6f4" }, { t: "then", c: "#89b4fa" }, { t: "(res => res.", c: "#cdd6f4" }, { t: "json", c: "#89b4fa" }, { t: "())", c: "#cdd6f4" }],
    [{ t: "      .", c: "#cdd6f4" }, { t: "then", c: "#89b4fa" }, { t: "(", c: "#cdd6f4" }, { t: "setData", c: "#f9e2af" }, { t: ")", c: "#cdd6f4" }],
    [{ t: "  }}, [])", c: "#cdd6f4" }],
    [],
    [{ t: "  return (", c: "#cdd6f4" }],
    [{ t: "    <div>", c: "#89b4fa" }, { t: "/* ... */", c: "#6c7086" }, { t: "</div>", c: "#89b4fa" }],
  ];
  lines.forEach((line, i) => {
    let x = 44;
    line.forEach((seg) => {
      ctx.fillStyle = seg.c;
      ctx.font = "11px monospace";
      ctx.fillText(seg.t, x, 48 + i * 20);
      x += ctx.measureText(seg.t).width;
    });
  });

  // Cursor blink line
  ctx.fillStyle = "#f5e0dc";
  ctx.fillRect(200, 48 + 4 * 20 - 12, 2, 14);

  // Minimap
  ctx.fillStyle = "#181825";
  ctx.fillRect(470, 30, 42, SCREEN_H);
  for (let i = 0; i < 30; i++) {
    ctx.fillStyle = i % 3 === 0 ? "#45475a" : "#313244";
    ctx.fillRect(476, 36 + i * 10, 20 + (i % 4) * 4, 4);
  }
}

// ── Behavioral STAR evaluation ──
function drawBehavioralScreen(ctx) {
  ctx.fillStyle = "#1a1625";
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Header
  ctx.fillStyle = "#2d2640";
  ctx.fillRect(0, 0, SCREEN_W, 36);
  ctx.fillStyle = "#c4b5fd";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText("STAR 行为评估面板", 180, 24);

  // STAR sections
  const sections = [
    { label: "S — 情境", color: "#a78bfa", w: 340 },
    { label: "T — 目标", color: "#818cf8", w: 280 },
    { label: "A — 行动", color: "#6366f1", w: 380 },
    { label: "R — 结果", color: "#7c3aed", w: 220 },
  ];
  sections.forEach((s, i) => {
    const y = 50 + i * 58;
    // Background bar
    ctx.fillStyle = "#2d2640";
    roundRect(ctx, 20, y, 472, 44, 8);
    ctx.fill();
    // Label
    ctx.fillStyle = s.color;
    ctx.font = "bold 12px sans-serif";
    ctx.fillText(s.label, 32, y + 18);
    // Progress
    ctx.fillStyle = "#1a1625";
    roundRect(ctx, 32, y + 26, 400, 8, 4);
    ctx.fill();
    ctx.fillStyle = s.color;
    roundRect(ctx, 32, y + 26, s.w / 380 * 340, 8, 4);
    ctx.fill();
    // Percentage
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "11px sans-serif";
    ctx.fillText(Math.round(s.w / 380 * 100) + "%", 440, y + 34);
  });

  // Score circle
  ctx.fillStyle = "#2d2640";
  roundRect(ctx, 20, 282, 472, 30, 8);
  ctx.fill();
  ctx.fillStyle = "#a78bfa";
  ctx.font = "bold 12px sans-serif";
  ctx.fillText("综合评分", 32, 302);
  // Stars
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < 4 ? "#a78bfa" : "#3b3558";
    ctx.font = "16px sans-serif";
    ctx.fillText("★", 380 + i * 20, 304);
  }
}

// ── Architecture system diagram ──
function drawArchScreen(ctx) {
  ctx.fillStyle = "#0c1222";
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Header
  ctx.fillStyle = "#162032";
  ctx.fillRect(0, 0, SCREEN_W, 36);
  ctx.fillStyle = "#22d3ee";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText("系统架构设计", 200, 24);

  // Architecture boxes
  const boxes = [
    { x: 200, y: 60, w: 100, h: 36, label: "API Gateway", color: "#06b6d4" },
    { x: 80, y: 130, w: 90, h: 36, label: "用户服务", color: "#3b82f6" },
    { x: 200, y: 130, w: 90, h: 36, label: "面试服务", color: "#8b5cf6" },
    { x: 320, y: 130, w: 90, h: 36, label: "评分服务", color: "#ec4899" },
    { x: 80, y: 210, w: 90, h: 36, label: "PostgreSQL", color: "#22c55e" },
    { x: 200, y: 210, w: 90, h: 36, label: "Redis", color: "#f97316" },
    { x: 320, y: 210, w: 90, h: 36, label: "消息队列", color: "#eab308" },
  ];

  // Draw connection lines
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 1.5;
  ctx.setLineDash([4, 4]);
  [[0, 1], [0, 2], [0, 3], [1, 4], [2, 5], [3, 6]].forEach(([from, to]) => {
    const f = boxes[from], t = boxes[to];
    ctx.beginPath();
    ctx.moveTo(f.x + f.w / 2, f.y + f.h);
    ctx.lineTo(t.x + t.w / 2, t.y);
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // Draw boxes
  boxes.forEach((b) => {
    ctx.fillStyle = "#1e293b";
    roundRect(ctx, b.x, b.y, b.w, b.h, 6);
    ctx.fill();
    ctx.strokeStyle = b.color;
    ctx.lineWidth = 1.5;
    roundRect(ctx, b.x, b.y, b.w, b.h, 6);
    ctx.stroke();
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "11px sans-serif";
    const tw = ctx.measureText(b.label).width;
    ctx.fillText(b.label, b.x + (b.w - tw) / 2, b.y + 22);
  });

  // Status bar
  ctx.fillStyle = "#162032";
  ctx.fillRect(0, 280, SCREEN_W, 40);
  ctx.fillStyle = "#22c55e";
  ctx.beginPath();
  ctx.arc(20, 300, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#94a3b8";
  ctx.font = "10px sans-serif";
  ctx.fillText("3 服务运行中", 30, 304);
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.arc(130, 300, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#94a3b8";
  ctx.fillText("QPS: 12,847", 140, 304);
  ctx.fillStyle = "#3b82f6";
  ctx.beginPath();
  ctx.arc(260, 300, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#94a3b8";
  ctx.fillText("延迟: 23ms", 270, 304);
}

// ── Project Kanban board ──
function drawProjectScreen(ctx) {
  ctx.fillStyle = "#1c1917";
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Header
  ctx.fillStyle = "#292524";
  ctx.fillRect(0, 0, SCREEN_W, 36);
  ctx.fillStyle = "#a8a29e";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText("项目复盘看板", 200, 24);

  // Columns
  const cols = [
    { title: "待办", color: "#78716c", cards: ["用户调研", "A/B 测试"] },
    { title: "进行中", color: "#f59e0b", cards: ["数据埋点", "性能优化"] },
    { title: "已完成", color: "#22c55e", cards: ["需求评审", "技术方案", "上线发布"] },
  ];
  cols.forEach((col, ci) => {
    const x = 16 + ci * 165;
    // Column header
    ctx.fillStyle = "#292524";
    roundRect(ctx, x, 44, 152, 28, 6);
    ctx.fill();
    ctx.fillStyle = col.color;
    ctx.beginPath();
    ctx.arc(x + 14, 58, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e7e5e4";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText(col.title, x + 24, 62);
    ctx.fillStyle = "#57534e";
    ctx.font = "10px sans-serif";
    ctx.fillText(String(col.cards.length), x + 130, 62);

    // Cards
    col.cards.forEach((card, ri) => {
      const y = 82 + ri * 52;
      ctx.fillStyle = "#292524";
      roundRect(ctx, x, y, 152, 44, 6);
      ctx.fill();
      ctx.fillStyle = "#e7e5e4";
      ctx.font = "11px sans-serif";
      ctx.fillText(card, x + 12, y + 18);
      // Tag
      ctx.fillStyle = col.color + "30";
      roundRect(ctx, x + 12, y + 26, 40, 12, 6);
      ctx.fill();
      ctx.fillStyle = col.color;
      ctx.font = "9px sans-serif";
      ctx.fillText("P" + (ri + 1), x + 22, y + 35);
    });
  });

  // Bottom metrics
  ctx.fillStyle = "#292524";
  roundRect(ctx, 16, 240, 480, 30, 6);
  ctx.fill();
  ctx.fillStyle = "#a8a29e";
  ctx.font = "10px sans-serif";
  ctx.fillText("完成率 72%", 28, 260);
  ctx.fillStyle = "#22c55e";
  roundRect(ctx, 110, 250, 120, 6, 3);
  ctx.fill();
  ctx.fillStyle = "#78716c";
  roundRect(ctx, 110, 250, 34, 6, 3);
  ctx.fillStyle = "#a8a29e";
  ctx.fillText("延期: 2 项", 280, 260);
  ctx.fillText("风险: 1 项", 370, 260);
}

// ── Collaboration communication dashboard ──
function drawCollabScreen(ctx) {
  ctx.fillStyle = "#1a1a1a";
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Header
  ctx.fillStyle = "#262626";
  ctx.fillRect(0, 0, SCREEN_W, 36);
  ctx.fillStyle = "#fb923c";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText("跨部门协作平台", 180, 24);

  // Left: channel list
  ctx.fillStyle = "#171717";
  ctx.fillRect(0, 36, 100, SCREEN_H);
  const channels = ["#产品-技术", "#设计评审", "#全员通知", "#项目-alpha"];
  channels.forEach((ch, i) => {
    ctx.fillStyle = i === 0 ? "#262626" : "transparent";
    ctx.fillRect(4, 48 + i * 32, 92, 28);
    ctx.fillStyle = i === 0 ? "#fb923c" : "#737373";
    ctx.font = "10px sans-serif";
    ctx.fillText(ch, 12, 66 + i * 32);
  });

  // Right: message thread
  const msgs = [
    { name: "唐宁", text: "需求评审排在周三，请各方确认", time: "10:30", color: "#fb923c" },
    { name: "张工", text: "技术侧没问题，已确认资源", time: "10:45", color: "#3b82f6" },
    { name: "李设计", text: "设计方案已同步到 Figma", time: "11:02", color: "#a78bfa" },
    { name: "唐宁", text: "好，我会更新排期并发会议邀请", time: "11:10", color: "#fb923c" },
  ];
  msgs.forEach((m, i) => {
    const y = 52 + i * 56;
    // Avatar
    ctx.fillStyle = m.color;
    ctx.beginPath();
    ctx.arc(124, y + 12, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 10px sans-serif";
    ctx.fillText(m.name[0], 119, y + 16);
    // Name & time
    ctx.fillStyle = "#e5e5e5";
    ctx.font = "bold 11px sans-serif";
    ctx.fillText(m.name, 140, y + 10);
    ctx.fillStyle = "#525252";
    ctx.font = "10px sans-serif";
    ctx.fillText(m.time, 180, y + 10);
    // Message bubble
    ctx.fillStyle = "#262626";
    roundRect(ctx, 114, y + 18, 380, 26, 6);
    ctx.fill();
    ctx.fillStyle = "#d4d4d4";
    ctx.font = "11px sans-serif";
    ctx.fillText(m.text, 124, y + 35);
  });

  // Input bar
  ctx.fillStyle = "#262626";
  roundRect(ctx, 110, 280, 390, 30, 8);
  ctx.fill();
  ctx.fillStyle = "#525252";
  ctx.font = "11px sans-serif";
  ctx.fillText("输入消息...", 124, 300);
}

// ── Pressure testing monitor ──
function drawPressureScreen(ctx) {
  ctx.fillStyle = "#1a0a00";
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Header
  ctx.fillStyle = "#2a1500";
  ctx.fillRect(0, 0, SCREEN_W, 36);
  ctx.fillStyle = "#f97316";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText("压力测试监控台", 180, 24);

  // Alert banner
  ctx.fillStyle = "rgba(239,68,68,0.15)";
  ctx.fillRect(0, 36, SCREEN_W, 28);
  ctx.fillStyle = "#ef4444";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText("⚠ P0 事故：支付链路超时 3200ms，影响 12% 订单", 20, 54);

  // Metrics grid
  const metrics = [
    { label: "响应时间", value: "847ms", trend: "↑ 23%", color: "#ef4444" },
    { label: "错误率", value: "3.2%", trend: "↑ 1.8%", color: "#f97316" },
    { label: "QPS", value: "45,230", trend: "正常", color: "#22c55e" },
    { label: "CPU", value: "89%", trend: "⚠ 高", color: "#eab308" },
  ];
  metrics.forEach((m, i) => {
    const x = 16 + (i % 2) * 248;
    const y = 78 + Math.floor(i / 2) * 80;
    ctx.fillStyle = "#2a1500";
    roundRect(ctx, x, y, 232, 66, 8);
    ctx.fill();
    ctx.fillStyle = "#92400e";
    ctx.font = "10px sans-serif";
    ctx.fillText(m.label, x + 12, y + 20);
    ctx.fillStyle = "#fef3c7";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText(m.value, x + 12, y + 48);
    ctx.fillStyle = m.color;
    ctx.font = "11px sans-serif";
    ctx.fillText(m.trend, x + 170, y + 48);
  });

  // Chart area — simple bar chart
  ctx.fillStyle = "#2a1500";
  roundRect(ctx, 16, 240, 480, 44, 8);
  ctx.fill();
  ctx.fillStyle = "#92400e";
  ctx.font = "9px sans-serif";
  ctx.fillText("最近 30 分钟响应时间", 28, 256);
  const bars = [40, 55, 38, 62, 48, 72, 85, 90, 78, 65, 50, 58];
  bars.forEach((h, i) => {
    ctx.fillStyle = h > 70 ? "#ef4444" : h > 50 ? "#f97316" : "#22c55e";
    ctx.fillRect(30 + i * 38, 276 - h / 3, 24, h / 3);
  });
}

// ── Management resource view ──
function drawManagementScreen(ctx) {
  ctx.fillStyle = "#1c1915";
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Header
  ctx.fillStyle = "#2a2520";
  ctx.fillRect(0, 0, SCREEN_W, 36);
  ctx.fillStyle = "#fbbf24";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText("团队管理仪表盘", 180, 24);

  // Team overview cards
  const team = [
    { name: "前端组", members: 6, tasks: 14, done: 78, color: "#3b82f6" },
    { name: "后端组", members: 8, tasks: 22, done: 65, color: "#22c55e" },
    { name: "设计组", members: 4, tasks: 8, done: 90, color: "#a78bfa" },
  ];
  team.forEach((t, i) => {
    const x = 16 + i * 162;
    ctx.fillStyle = "#2a2520";
    roundRect(ctx, x, 46, 150, 80, 8);
    ctx.fill();
    ctx.fillStyle = t.color;
    ctx.font = "bold 12px sans-serif";
    ctx.fillText(t.name, x + 12, 66);
    ctx.fillStyle = "#a8a29e";
    ctx.font = "10px sans-serif";
    ctx.fillText("成员: " + t.members + "人", x + 12, 84);
    ctx.fillText("任务: " + t.tasks + "项", x + 12, 100);
    // Progress
    ctx.fillStyle = "#1c1915";
    roundRect(ctx, x + 12, 108, 126, 6, 3);
    ctx.fill();
    ctx.fillStyle = t.color;
    roundRect(ctx, x + 12, 108, t.done / 100 * 126, 6, 3);
    ctx.fill();
    ctx.fillStyle = "#d6d3d1";
    ctx.font = "10px sans-serif";
    ctx.fillText(t.done + "%", x + 120, 84);
  });

  // Resource allocation chart
  ctx.fillStyle = "#2a2520";
  roundRect(ctx, 16, 140, 480, 60, 8);
  ctx.fill();
  ctx.fillStyle = "#d6d3d1";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText("资源分配", 28, 160);
  // Stacked bar
  const segments = [
    { w: 140, color: "#3b82f6", label: "新功能" },
    { w: 100, color: "#f97316", label: "Bug修复" },
    { w: 80, color: "#22c55e", label: "重构" },
    { w: 60, color: "#a78bfa", label: "技术债" },
  ];
  let sx = 28;
  segments.forEach((s) => {
    ctx.fillStyle = s.color;
    roundRect(ctx, sx, 172, s.w, 16, 4);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "9px sans-serif";
    ctx.fillText(s.label, sx + 8, 184);
    sx += s.w + 4;
  });

  // Upcoming reviews
  ctx.fillStyle = "#2a2520";
  roundRect(ctx, 16, 210, 480, 70, 8);
  ctx.fill();
  ctx.fillStyle = "#d6d3d1";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText("近期评审", 28, 230);
  const reviews = ["1:1 张工 (明天)", "Sprint Review (周五)", "技术方案评审 (下周一)"];
  reviews.forEach((r, i) => {
    ctx.fillStyle = "#a8a29e";
    ctx.font = "10px sans-serif";
    ctx.fillText("• " + r, 28, 248 + i * 14);
  });
}

// ── Final interview decision screen ──
function drawFinalScreen(ctx) {
  ctx.fillStyle = "#1a0a14";
  ctx.fillRect(0, 0, SCREEN_W, SCREEN_H);

  // Header
  ctx.fillStyle = "#2a1020";
  ctx.fillRect(0, 0, SCREEN_W, 36);
  ctx.fillStyle = "#f472b6";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText("录用决策面板", 200, 24);

  // Candidate summary
  ctx.fillStyle = "#2a1020";
  roundRect(ctx, 16, 46, 480, 60, 8);
  ctx.fill();
  ctx.fillStyle = "#ec4899";
  ctx.beginPath();
  ctx.arc(42, 76, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "bold 16px sans-serif";
  ctx.fillText("候", 34, 82);
  ctx.fillStyle = "#fce7f3";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText("候选人 #2024-089", 70, 70);
  ctx.fillStyle = "#9f1239";
  ctx.font = "11px sans-serif";
  ctx.fillText("高级前端工程师 · 5年经验 · 3轮面试通过", 70, 90);

  // Evaluation dimensions
  const dims = [
    { label: "技术能力", score: 88, color: "#ec4899" },
    { label: "沟通表达", score: 82, color: "#f472b6" },
    { label: "团队匹配", score: 90, color: "#a855f7" },
    { label: "成长潜力", score: 85, color: "#6366f1" },
  ];
  dims.forEach((d, i) => {
    const y = 118 + i * 36;
    ctx.fillStyle = "#2a1020";
    roundRect(ctx, 16, y, 480, 28, 6);
    ctx.fill();
    ctx.fillStyle = "#fce7f3";
    ctx.font = "11px sans-serif";
    ctx.fillText(d.label, 28, y + 18);
    // Score bar
    ctx.fillStyle = "#1a0a14";
    roundRect(ctx, 110, y + 8, 300, 10, 5);
    ctx.fill();
    ctx.fillStyle = d.color;
    roundRect(ctx, 110, y + 8, d.score / 100 * 300, 10, 5);
    ctx.fill();
    ctx.fillStyle = "#fce7f3";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText(d.score, 420, y + 18);
  });

  // Decision area
  ctx.fillStyle = "#2a1020";
  roundRect(ctx, 16, 264, 300, 40, 8);
  ctx.fill();
  ctx.fillStyle = "#22c55e";
  ctx.font = "bold 14px sans-serif";
  ctx.fillText("✓ 建议录用", 28, 290);
  ctx.fillStyle = "#9f1239";
  ctx.font = "11px sans-serif";
  ctx.fillText("综合评分 86/100", 170, 290);

  // Action buttons
  ctx.fillStyle = "rgba(34,197,94,0.2)";
  roundRect(ctx, 330, 268, 76, 30, 6);
  ctx.fill();
  ctx.fillStyle = "#22c55e";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText("发 Offer", 348, 288);

  ctx.fillStyle = "rgba(239,68,68,0.2)";
  roundRect(ctx, 416, 268, 76, 30, 6);
  ctx.fill();
  ctx.fillStyle = "#ef4444";
  ctx.font = "bold 11px sans-serif";
  ctx.fillText("待定", 440, 288);
}

// Map style ID to screen drawing function
const SCREEN_DRAWERS = {
  starzhun: drawHrScreen,
  yunzhan: drawTechScreen,
  hengshi: drawBehavioralScreen,
  beichen: drawArchScreen,
  yaoshi: drawProjectScreen,
  tongzhou: drawCollabScreen,
  jixian: drawPressureScreen,
  yuanjian: drawManagementScreen,
  qicheng: drawFinalScreen,
};

// Create a canvas texture for a given style ID
function createScreenTexture(styleId) {
  const canvas = document.createElement("canvas");
  canvas.width = SCREEN_W;
  canvas.height = SCREEN_H;
  const ctx = canvas.getContext("2d");
  const drawer = SCREEN_DRAWERS[styleId] || drawHrScreen;
  drawer(ctx);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// ─── Character appearance profiles ───────────────────────────────
const CHARACTER_PROFILES = {
  // 自定义 Agent 的中性默认形象(未知 id fallback 到此)
  default: {
    skinColor: "#E8C8A0", hairColor: "#3D2E1F", hairStyle: "short",
    shirtColor: "#5C4F43", shirtAccent: "#C8A96E",
    hasGlasses: false, hasTie: false, accessory: "none", gender: "neutral",
  },
  starzhun: {
    skinColor: "#F5D0B0", hairColor: "#2C1810", hairStyle: "long",
    shirtColor: "#E8EEF5", shirtAccent: "#2563EB",
    hasGlasses: false, hasTie: false, accessory: "earrings", gender: "female",
  },
  yunzhan: {
    skinColor: "#E8C8A0", hairColor: "#1A1A2E", hairStyle: "short",
    shirtColor: "#2D3748", shirtAccent: "#D97706",
    hasGlasses: true, glassesColor: "#4A5568", hasTie: false, accessory: "hoodie", gender: "male",
  },
  hengshi: {
    skinColor: "#F0D0A8", hairColor: "#1A1A1A", hairStyle: "short",
    shirtColor: "#F5F0E8", shirtAccent: "#7C3AED",
    hasGlasses: false, hasTie: true, tieColor: "#7C3AED", accessory: "pen", gender: "male",
  },
  beichen: {
    skinColor: "#E0C090", hairColor: "#333333", hairStyle: "short",
    shirtColor: "#E8E8EC", shirtAccent: "#06B6D4",
    hasGlasses: true, glassesColor: "#718096", hasTie: true, tieColor: "#06B6D4", accessory: "none", gender: "male",
  },
  yaoshi: {
    skinColor: "#E8C8A0", hairColor: "#2C2C2C", hairStyle: "short",
    shirtColor: "#6B6B6B", shirtAccent: "#57534E",
    hasGlasses: false, hasTie: false, accessory: "jacket", gender: "male",
  },
  tongzhou: {
    skinColor: "#F0D0B0", hairColor: "#1A1A2E", hairStyle: "medium",
    shirtColor: "#FFF5ED", shirtAccent: "#EA580C",
    hasGlasses: false, hasTie: false, accessory: "scarf", gender: "male",
  },
  jixian: {
    skinColor: "#D8B888", hairColor: "#0A0A0A", hairStyle: "buzz",
    shirtColor: "#1A1A1A", shirtAccent: "#F97316",
    hasGlasses: false, hasTie: true, tieColor: "#F97316", accessory: "none", gender: "male",
  },
  yuanjian: {
    skinColor: "#E8C898", hairColor: "#444444", hairStyle: "short",
    shirtColor: "#F5F0E0", shirtAccent: "#A16207",
    hasGlasses: true, glassesColor: "#8B7355", hasTie: true, tieColor: "#A16207", accessory: "none", gender: "male",
  },
  qicheng: {
    skinColor: "#F5D0B8", hairColor: "#3A2010", hairStyle: "bob",
    shirtColor: "#FCE7F3", shirtAccent: "#EC4899",
    hasGlasses: false, hasTie: false, accessory: "necklace", gender: "female",
  },
};

// ─── 3D Character Figure — rotated to face the monitor ──────────
function CharacterFigure({ profileId }) {
  const p = CHARACTER_PROFILES[profileId] || CHARACTER_PROFILES.default;
  const bodyRef = useRef();

  useFrame(({ clock }) => {
    if (bodyRef.current) {
      bodyRef.current.position.y = 0.9 + Math.sin(clock.elapsedTime * 1.2) * 0.008;
    }
  });

  return (
    // Rotated 180° so the character faces the monitor (negative Z)
    <group position={[0, 0, 0.35]} rotation={[0, Math.PI, 0]}>
      {/* Body / Torso */}
      <group ref={bodyRef} position={[0, 0.9, 0]}>
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[0.45, 0.55, 0.28]} />
          <meshStandardMaterial color={p.shirtColor} roughness={0.7} />
        </mesh>
        {/* Collar accent */}
        <mesh position={[0, 0.24, 0.01]}>
          <boxGeometry args={[0.3, 0.06, 0.02]} />
          <meshStandardMaterial color={p.shirtAccent} emissive={p.shirtAccent} emissiveIntensity={0.08} roughness={0.5} />
        </mesh>
        {p.hasTie && (
          <mesh position={[0, -0.02, 0.15]}>
            <boxGeometry args={[0.06, 0.35, 0.02]} />
            <meshStandardMaterial color={p.tieColor} emissive={p.tieColor} emissiveIntensity={0.05} roughness={0.4} />
          </mesh>
        )}
        {p.accessory === "jacket" && (
          <>
            <mesh position={[-0.24, 0, 0]} castShadow>
              <boxGeometry args={[0.05, 0.55, 0.32]} />
              <meshStandardMaterial color="#4A4A4A" roughness={0.75} />
            </mesh>
            <mesh position={[0.24, 0, 0]} castShadow>
              <boxGeometry args={[0.05, 0.55, 0.32]} />
              <meshStandardMaterial color="#4A4A4A" roughness={0.75} />
            </mesh>
          </>
        )}
        {p.accessory === "hoodie" && (
          <mesh position={[0, 0.28, -0.02]}>
            <boxGeometry args={[0.48, 0.12, 0.32]} />
            <meshStandardMaterial color="#2D3748" roughness={0.8} />
          </mesh>
        )}
        {p.accessory === "scarf" && (
          <mesh position={[0, 0.22, 0.14]} rotation={[0.2, 0, 0]}>
            <boxGeometry args={[0.35, 0.08, 0.04]} />
            <meshStandardMaterial color="#EA580C" emissive="#EA580C" emissiveIntensity={0.05} roughness={0.6} />
          </mesh>
        )}
        {/* Arms reaching toward keyboard (negative Z after rotation = toward monitor) */}
        <group position={[-0.3, 0.05, 0]}>
          <mesh position={[0, -0.1, 0.08]} rotation={[0.3, 0, 0]}>
            <boxGeometry args={[0.12, 0.3, 0.12]} />
            <meshStandardMaterial color={p.shirtColor} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.22, 0.2]} rotation={[0.6, 0, 0]}>
            <boxGeometry args={[0.1, 0.22, 0.1]} />
            <meshStandardMaterial color={p.shirtColor} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.28, 0.3]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color={p.skinColor} roughness={0.8} />
          </mesh>
        </group>
        <group position={[0.3, 0.05, 0]}>
          <mesh position={[0, -0.1, 0.08]} rotation={[0.3, 0, 0]}>
            <boxGeometry args={[0.12, 0.3, 0.12]} />
            <meshStandardMaterial color={p.shirtColor} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.22, 0.2]} rotation={[0.6, 0, 0]}>
            <boxGeometry args={[0.1, 0.22, 0.1]} />
            <meshStandardMaterial color={p.shirtColor} roughness={0.7} />
          </mesh>
          <mesh position={[0, -0.28, 0.3]}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshStandardMaterial color={p.skinColor} roughness={0.8} />
          </mesh>
          {p.accessory === "pen" && (
            <mesh position={[0.02, -0.32, 0.34]} rotation={[0.6, 0, -0.2]}>
              <cylinderGeometry args={[0.008, 0.006, 0.16, 6]} />
              <meshStandardMaterial color="#2D2D3D" roughness={0.3} metalness={0.4} />
            </mesh>
          )}
        </group>
      </group>

      {/* Neck */}
      <mesh position={[0, 1.22, 0]}>
        <cylinderGeometry args={[0.06, 0.07, 0.1, 8]} />
        <meshStandardMaterial color={p.skinColor} roughness={0.8} />
      </mesh>

      {/* Head */}
      <group position={[0, 1.42, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.16, 16, 16]} />
          <meshStandardMaterial color={p.skinColor} roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.02, 0.14]}>
          <boxGeometry args={[0.2, 0.06, 0.02]} />
          <meshStandardMaterial color={p.skinColor} roughness={0.75} />
        </mesh>
        {/* Eyes */}
        <mesh position={[-0.05, 0.03, 0.15]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshStandardMaterial color="#1A1A1A" roughness={0.2} />
        </mesh>
        <mesh position={[0.05, 0.03, 0.15]}>
          <sphereGeometry args={[0.018, 8, 8]} />
          <meshStandardMaterial color="#1A1A1A" roughness={0.2} />
        </mesh>
        {p.hasGlasses && (
          <group position={[0, 0.03, 0.155]}>
            <mesh position={[-0.055, 0, 0]}>
              <torusGeometry args={[0.03, 0.004, 8, 16]} />
              <meshStandardMaterial color={p.glassesColor || "#4A5568"} metalness={0.5} roughness={0.3} />
            </mesh>
            <mesh position={[0.055, 0, 0]}>
              <torusGeometry args={[0.03, 0.004, 8, 16]} />
              <meshStandardMaterial color={p.glassesColor || "#4A5568"} metalness={0.5} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0, 0.005]}>
              <boxGeometry args={[0.03, 0.004, 0.004]} />
              <meshStandardMaterial color={p.glassesColor || "#4A5568"} metalness={0.5} roughness={0.3} />
            </mesh>
          </group>
        )}
        {/* Hair */}
        {p.hairStyle === "short" && (
          <mesh position={[0, 0.06, -0.02]}>
            <sphereGeometry args={[0.165, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
            <meshStandardMaterial color={p.hairColor} roughness={0.9} />
          </mesh>
        )}
        {p.hairStyle === "buzz" && (
          <mesh position={[0, 0.05, -0.01]}>
            <sphereGeometry args={[0.163, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshStandardMaterial color={p.hairColor} roughness={0.95} />
          </mesh>
        )}
        {p.hairStyle === "long" && (
          <group>
            <mesh position={[0, 0.06, -0.02]}>
              <sphereGeometry args={[0.168, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshStandardMaterial color={p.hairColor} roughness={0.9} />
            </mesh>
            <mesh position={[-0.14, -0.06, -0.02]}>
              <boxGeometry args={[0.05, 0.22, 0.12]} />
              <meshStandardMaterial color={p.hairColor} roughness={0.9} />
            </mesh>
            <mesh position={[0.14, -0.06, -0.02]}>
              <boxGeometry args={[0.05, 0.22, 0.12]} />
              <meshStandardMaterial color={p.hairColor} roughness={0.9} />
            </mesh>
          </group>
        )}
        {p.hairStyle === "medium" && (
          <group>
            <mesh position={[0, 0.06, -0.02]}>
              <sphereGeometry args={[0.168, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshStandardMaterial color={p.hairColor} roughness={0.9} />
            </mesh>
            <mesh position={[-0.13, -0.02, -0.02]}>
              <boxGeometry args={[0.04, 0.14, 0.12]} />
              <meshStandardMaterial color={p.hairColor} roughness={0.9} />
            </mesh>
            <mesh position={[0.13, -0.02, -0.02]}>
              <boxGeometry args={[0.04, 0.14, 0.12]} />
              <meshStandardMaterial color={p.hairColor} roughness={0.9} />
            </mesh>
          </group>
        )}
        {p.hairStyle === "bob" && (
          <group>
            <mesh position={[0, 0.06, -0.02]}>
              <sphereGeometry args={[0.17, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshStandardMaterial color={p.hairColor} roughness={0.9} />
            </mesh>
            <mesh position={[-0.15, -0.08, -0.01]}>
              <boxGeometry args={[0.06, 0.24, 0.14]} />
              <meshStandardMaterial color={p.hairColor} roughness={0.9} />
            </mesh>
            <mesh position={[0.15, -0.08, -0.01]}>
              <boxGeometry args={[0.06, 0.24, 0.14]} />
              <meshStandardMaterial color={p.hairColor} roughness={0.9} />
            </mesh>
            <mesh position={[0, -0.06, -0.14]}>
              <boxGeometry args={[0.28, 0.2, 0.05]} />
              <meshStandardMaterial color={p.hairColor} roughness={0.9} />
            </mesh>
          </group>
        )}
        {p.accessory === "earrings" && (
          <>
            <mesh position={[-0.16, -0.02, 0]}>
              <sphereGeometry args={[0.012, 6, 6]} />
              <meshStandardMaterial color="#C8A96E" metalness={0.6} roughness={0.3} />
            </mesh>
            <mesh position={[0.16, -0.02, 0]}>
              <sphereGeometry args={[0.012, 6, 6]} />
              <meshStandardMaterial color="#C8A96E" metalness={0.6} roughness={0.3} />
            </mesh>
          </>
        )}
        {p.accessory === "necklace" && (
          <mesh position={[0, -0.14, 0.1]} rotation={[0.3, 0, 0]}>
            <torusGeometry args={[0.08, 0.006, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#C8A96E" metalness={0.6} roughness={0.3} />
          </mesh>
        )}
        {/* Mouth */}
        <mesh position={[0, -0.05, 0.15]}>
          <boxGeometry args={[0.05, 0.012, 0.01]} />
          <meshStandardMaterial color="#C09080" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

// ─── Desktop accessories ─────────────────────────────────────────
function hashCode(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = (hash * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(hash);
}

function DesktopPlant({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.06, 0.05, 0.12, 8]} />
        <meshStandardMaterial color="#D4C4B0" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.18, 0]}>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial color="#7BA37B" roughness={0.9} transparent opacity={0.9} />
      </mesh>
    </group>
  );
}

function CoffeeCup({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.05, 0]}>
        <cylinderGeometry args={[0.04, 0.035, 0.1, 12]} />
        <meshStandardMaterial color="#F5F0E8" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.09, 0]}>
        <circleGeometry args={[0.035, 12]} />
        <meshStandardMaterial color="#5C3D2E" roughness={0.3} />
      </mesh>
    </group>
  );
}

function Notepad({ position, rotation = 0 }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.01, 0]}>
        <boxGeometry args={[0.18, 0.02, 0.12]} />
        <meshStandardMaterial color="#E8DDD0" roughness={0.8} />
      </mesh>
      <mesh position={[0.1, 0.025, 0]} rotation={[0, 0, 0.1]}>
        <cylinderGeometry args={[0.008, 0.008, 0.16, 6]} />
        <meshStandardMaterial color="#3D3228" roughness={0.3} metalness={0.4} />
      </mesh>
    </group>
  );
}

function WaterGlass({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.03, 0.025, 0.12, 12, 1, true]} />
        <meshStandardMaterial color="#E0E8F0" roughness={0.1} metalness={0.1} transparent opacity={0.35} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.028, 0.024, 0.08, 12]} />
        <meshStandardMaterial color="#C8D8E8" transparent opacity={0.3} />
      </mesh>
    </group>
  );
}

function DeskLamp({ position, color }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.01, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.02, 12]} />
        <meshStandardMaterial color="#4A3F35" metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.3, 6]} />
        <meshStandardMaterial color="#4A3F35" metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh position={[0.04, 0.3, 0]} rotation={[0, 0, -0.3]}>
        <coneGeometry args={[0.06, 0.08, 12, 1, true]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.15} side={THREE.DoubleSide} roughness={0.6} />
      </mesh>
    </group>
  );
}

function DesktopAccessories({ styleId }) {
  const h = hashCode(styleId);
  const variant = h % 6;
  return (
    <group>
      {variant === 0 && <><DesktopPlant position={[0.7, 0.72, -0.15]} /><CoffeeCup position={[-0.65, 0.72, 0.15]} /></>}
      {variant === 1 && <><Notepad position={[0.65, 0.72, 0.15]} rotation={0.15} /><WaterGlass position={[-0.7, 0.72, -0.1]} /></>}
      {variant === 2 && <><CoffeeCup position={[0.65, 0.72, -0.2]} /><Notepad position={[-0.5, 0.72, 0.2]} rotation={-0.1} /></>}
      {variant === 3 && <><DeskLamp position={[-0.7, 0.72, -0.25]} color="#C8A96E" /><CoffeeCup position={[0.65, 0.72, 0.15]} /></>}
      {variant === 4 && <><DesktopPlant position={[-0.7, 0.72, -0.2]} /><WaterGlass position={[0.65, 0.72, 0.2]} /><Notepad position={[0.3, 0.72, 0.25]} rotation={0.2} /></>}
      {variant === 5 && <><DeskLamp position={[0.7, 0.72, -0.25]} color="#FFF0D4" /><DesktopPlant position={[-0.65, 0.72, 0.15]} /></>}
    </group>
  );
}

// ─── Meeting desk with dynamic monitor screen ────────────────────
function MeetingDesk({ styleId, isActive, hovered }) {
  const screenTexture = useMemo(() => createScreenTexture(styleId), [styleId]);
  const screenRef = useRef();

  useFrame(() => {
    if (screenRef.current) {
      screenRef.current.material.emissiveIntensity = isActive ? 0.4 : hovered ? 0.3 : 0.2;
    }
  });

  return (
    <group>
      {/* Desk surface */}
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.08, 1.1]} />
        <meshStandardMaterial color="#C8A96E" roughness={0.55} metalness={0.15} />
      </mesh>
      <mesh position={[0, 0.72, 0.56]}>
        <boxGeometry args={[2.04, 0.1, 0.02]} />
        <meshStandardMaterial color="#B8993E" roughness={0.4} metalness={0.2} />
      </mesh>
      {[[-0.85, 0.35, -0.42], [0.85, 0.35, -0.42], [-0.85, 0.35, 0.42], [0.85, 0.35, 0.42]].map((pos, i) => (
        <mesh key={i} position={pos} castShadow>
          <boxGeometry args={[0.06, 0.7, 0.06]} />
          <meshStandardMaterial color="#6B5B4B" roughness={0.4} metalness={0.3} />
        </mesh>
      ))}
      {/* Monitor stand */}
      <mesh position={[0, 0.92, -0.35]}>
        <boxGeometry args={[0.12, 0.4, 0.08]} />
        <meshStandardMaterial color="#4A3F35" roughness={0.3} metalness={0.4} />
      </mesh>
      <mesh position={[0, 0.76, -0.35]}>
        <boxGeometry args={[0.5, 0.03, 0.25]} />
        <meshStandardMaterial color="#4A3F35" roughness={0.3} metalness={0.4} />
      </mesh>
      {/* Monitor back panel */}
      <mesh position={[0, 1.45, -0.38]} castShadow>
        <boxGeometry args={[1.4, 0.9, 0.04]} />
        <meshStandardMaterial color="#2E2520" roughness={0.15} metalness={0.6} />
      </mesh>
      {/* Monitor screen — canvas texture with role-specific content */}
      <mesh ref={screenRef} position={[0, 1.45, -0.355]}>
        <planeGeometry args={[1.3, 0.8]} />
        <meshStandardMaterial
          map={screenTexture}
          emissiveMap={screenTexture}
          emissive="#ffffff"
          emissiveIntensity={0.25}
          roughness={0.3}
          metalness={0}
          side={THREE.DoubleSide}
        />
      </mesh>
      {/* Keyboard */}
      <mesh position={[0, 0.78, 0.1]}>
        <boxGeometry args={[0.65, 0.02, 0.25]} />
        <meshStandardMaterial color="#3D3228" roughness={0.5} metalness={0.3} />
      </mesh>
      {/* Nameplate bar */}
      <mesh position={[0, 0.78, 0.5]}>
        <boxGeometry args={[0.8, 0.04, 0.06]} />
        <meshStandardMaterial
          color={isActive ? "#ffffff" : "#C8A96E"}
          emissive="#C8A96E"
          emissiveIntensity={0.3}
          metalness={0.5}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}

// ─── Chair (rotated 180° so backrest faces +z, matching character) ──
function Chair({ accentColor }) {
  // Position behind the character (who sits at z=0.35, facing -z).
  // Rotation PI flips the backrest from -z to +z so it supports the character's back.
  return (
    <group position={[0, 0, 0.55]} rotation={[0, Math.PI, 0]}>
      {/* Seat */}
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[0.55, 0.06, 0.5]} />
        <meshStandardMaterial color="#5C4F43" roughness={0.7} />
      </mesh>
      {/* Seat cushion */}
      <mesh position={[0, 0.54, 0]}>
        <boxGeometry args={[0.48, 0.025, 0.44]} />
        <meshStandardMaterial color="#6B5B4B" roughness={0.85} />
      </mesh>
      {/* Backrest (originally at -z, now at +z after rotation) */}
      <mesh position={[0, 0.85, -0.22]} castShadow>
        <boxGeometry args={[0.5, 0.65, 0.06]} />
        <meshStandardMaterial color="#5C4F43" roughness={0.7} />
      </mesh>
      {/* Chair base pole */}
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.5, 8]} />
        <meshStandardMaterial color="#3D3228" roughness={0.3} metalness={0.5} />
      </mesh>
      {/* Chair feet */}
      {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((angle, i) => (
        <mesh key={i} position={[Math.cos(angle) * 0.25, 0.03, Math.sin(angle) * 0.25]}>
          <boxGeometry args={[0.5, 0.02, 0.03]} />
          <meshStandardMaterial color="#3D3228" roughness={0.3} metalness={0.5} />
        </mesh>
      ))}
      {/* Accent stripe on backrest */}
      <mesh position={[0, 1.0, -0.19]}>
        <boxGeometry args={[0.4, 0.04, 0.01]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.15} metalness={0.3} roughness={0.4} />
      </mesh>
    </group>
  );
}

// ─── Pod base platform ───────────────────────────────────────────
function PodBase() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <circleGeometry args={[1.8, 32]} />
        <meshStandardMaterial color="#F0E8DC" roughness={0.6} metalness={0.08} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <ringGeometry args={[1.75, 1.82, 32]} />
        <meshStandardMaterial color="#D4C4B0" roughness={0.5} metalness={0.1} />
      </mesh>
    </group>
  );
}

// ─── Main InterviewerPod ─────────────────────────────────────────
export default function InterviewerPod({
  styleData,
  position,
  onClick,
  isActive,
  isAnyActive,
}) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef();
  const glowRef = useRef();

  useFrame(() => {
    if (groupRef.current) {
      const targetY = isActive ? 0.12 : hovered ? 0.06 : 0;
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.08);
    }
    if (glowRef.current) {
      glowRef.current.material.emissiveIntensity = isActive ? 0.4 : hovered ? 0.25 : 0.12;
    }
  });

  const accentColor = styleData.accentColor;
  const dimmed = isAnyActive && !isActive;

  return (
    <group position={position}>
      <PodBase />
      <mesh ref={glowRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <ringGeometry args={[1.5, 1.58, 64]} />
        <meshStandardMaterial color={accentColor} emissive={accentColor} emissiveIntensity={0.12} transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>
      <pointLight position={[0, 0.5, 0]} color={accentColor} intensity={hovered ? 1.2 : isActive ? 0.9 : 0.4} distance={4} decay={2} />

      <group ref={groupRef}>
        <MeetingDesk styleId={styleData.id} isActive={isActive} hovered={hovered} />
        <Chair accentColor={accentColor} />
        <CharacterFigure profileId={styleData.id} />
        <DesktopAccessories styleId={styleData.id} />
      </group>

      <mesh position={[0, 1, 0]} visible={false}
        onPointerOver={(e) => { if (isActive) return; e.stopPropagation(); setHovered(true); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = "auto"; }}
        onClick={(e) => { if (isActive) return; e.stopPropagation(); onClick(styleData.id); }}
      >
        <boxGeometry args={[2.5, 2.5, 2]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      <Html position={[0, 2.8, 0]} center distanceFactor={12} zIndexRange={[5, 0]}
        style={{ transition: "all 0.3s ease", opacity: isActive ? 0 : dimmed ? 0.35 : hovered ? 1 : 0.7, pointerEvents: "none" }}
      >
        <div style={{
          background: hovered ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.85)",
          backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)",
          padding: "8px 18px", borderRadius: "12px",
          border: hovered ? `1px solid ${accentColor}40` : "1px solid rgba(200,169,110,0.15)",
          whiteSpace: "nowrap", textAlign: "center",
          transform: hovered ? "scale(1.08)" : "scale(1)", transition: "all 0.25s ease",
          boxShadow: hovered ? `0 8px 24px rgba(0,0,0,0.1), 0 0 0 1px ${accentColor}15` : "0 4px 16px rgba(0,0,0,0.06)",
        }}>
          <div style={{ fontSize: "13px", fontWeight: 600, color: "#3D2E1F", fontFamily: "'Inter', -apple-system, sans-serif" }}>
            {styleData.companyName}
          </div>
          <div style={{ fontSize: "10px", color: "#8B7355", marginTop: "2px", fontFamily: "'Inter', -apple-system, sans-serif" }}>
            {styleData.agentName} · {styleData.roleBadge}
          </div>
        </div>
      </Html>
    </group>
  );
}
