import { Canvas } from "@react-three/fiber";
import { Suspense, useState, useCallback, useEffect } from "react";
import VenueEnvironment from "./VenueEnvironment";
import InterviewerPod from "./InterviewerPod";
import CameraRig from "./CameraRig";
import ChatWindow from "../components/ChatWindow";
import DossierPanel, { TABS } from "../components/DossierPanel";
import AgentPanel from "../components/AgentPanel";
import { isKnowledgeEmpty } from "../utils/knowledge";
import { getInterviewedCount } from "../utils/memory";

// Loading splash screen while 3D scene initializes
function LoadingSplash({ visible }) {
  const [opacity, setOpacity] = useState(1);

  useEffect(() => {
    if (!visible) {
      // Fade out
      const t = setTimeout(() => setOpacity(0), 50);
      return () => clearTimeout(t);
    }
  }, [visible]);

  if (!visible && opacity === 0) return null;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 100,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: "#F5EDE0",
        opacity: opacity,
        transition: "opacity 0.8s ease-out",
        pointerEvents: visible ? "auto" : "none",
      }}
    >
      <div
        style={{
          fontSize: "28px",
          fontWeight: 700,
          color: "#3D2E1F",
          letterSpacing: "4px",
          fontFamily: "'Inter', -apple-system, sans-serif",
          marginBottom: "8px",
        }}
      >
        千面 Agent 面试馆
      </div>
      <div
        style={{
          fontSize: "13px",
          color: "#8B7355",
          letterSpacing: "1.5px",
          fontFamily: "'Inter', -apple-system, sans-serif",
          marginBottom: "32px",
        }}
      >
        9 家模拟公司 · 9 位 Agent
      </div>
      <div
        style={{
          display: "flex",
          gap: "6px",
          alignItems: "center",
        }}
      >
        {[0, 0.15, 0.3].map((delay) => (
          <span
            key={delay}
            style={{
              width: "8px",
              height: "8px",
              background: "#C8A96E",
              borderRadius: "50%",
              animation: `loadBounce 1.2s infinite ${delay}s`,
              opacity: 0.6,
            }}
          />
        ))}
      </div>
      <div
        style={{
          fontSize: "11px",
          color: "#B8A88A",
          marginTop: "12px",
          fontFamily: "'Inter', -apple-system, sans-serif",
        }}
      >
        正在加载场景...
      </div>
    </div>
  );
}

// Scene ready detector — fires callback when children have mounted
function SceneReadyDetector({ onReady }) {
  useEffect(() => {
    // Give the scene a brief moment to render
    const t = setTimeout(() => onReady(), 600);
    return () => clearTimeout(t);
  }, [onReady]);
  return null;
}

export default function VenueScene({
  agents,
  activeId,
  onSelectPod,
  onCloseChat,
  messages,
  isLoading,
  onSend,
  onRestart,
  lastScore,
  timerFormatted,
  activeStyle,
  knowledge,
  memory,
  onSaveKnowledge,
  onResetInterviewMemory,
  customAgents,
  onAddAgent,
  onUpdateAgent,
  onDeleteAgent,
}) {
  const [dossierTab, setDossierTab] = useState(null);
  const [agentPanelOpen, setAgentPanelOpen] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  const knowledgeEmpty = isKnowledgeEmpty(knowledge);
  const interviewedCount = getInterviewedCount(memory);

  // 点击底部导航按钮:toggle 打开/关闭,或切换 Tab
  const handleNavClick = useCallback((tabKey) => {
    setDossierTab((prev) => (prev === tabKey ? null : tabKey));
  }, []);

  const podPositions = agents.map((s, i) => {
    const angle = (i / agents.length) * Math.PI * 2 - Math.PI / 2;
    return [Math.cos(angle) * 8, 0, Math.sin(angle) * 8];
  });

  const activeIndex = activeId ? agents.findIndex((s) => s.id === activeId) : -1;

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  return (
    <div style={{ width: "100vw", height: "100vh", position: "relative" }}>
      {/* Loading splash */}
      <LoadingSplash visible={!sceneReady} />

      <Canvas
        camera={{ position: [0, 12, 18], fov: 45 }}
        shadows
        gl={{ toneMapping: 3, toneMappingExposure: 1.1 }}
        onCreated={({ gl }) => {
          gl.setClearColor("#F5EDE0");
        }}
        onPointerMissed={() => {
          if (activeId) onCloseChat();
        }}
      >
        <fog attach="fog" args={["#F5EDE0", 20, 45]} />

        <CameraRig
          activePodPosition={
            activeIndex >= 0 ? podPositions[activeIndex] : null
          }
        />

        <Suspense fallback={null}>
          <VenueEnvironment />

          {agents.map((s, i) => (
            <InterviewerPod
              key={s.id}
              styleData={s}
              position={podPositions[i]}
              onClick={onSelectPod}
              isActive={activeId === s.id}
              isAnyActive={activeId !== null}
            />
          ))}

          <SceneReadyDetector onReady={handleSceneReady} />
        </Suspense>
      </Canvas>

      {/* 2D Chat Panel Overlay */}
      {activeStyle && (
        <div
          style={{
            position: "absolute",
            top: "20px",
            right: "20px",
            bottom: "20px",
            width: "min(540px, calc(100vw - 40px))",
            height: "calc(100vh - 40px)",
            maxHeight: "860px",
            zIndex: 20,
            animation: "panelSlideIn 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
            display: "flex",
            flexDirection: "column",
            background: "rgba(255, 255, 255, 0.88)",
            backdropFilter: "blur(24px) saturate(1.1)",
            WebkitBackdropFilter: "blur(24px) saturate(1.1)",
            borderRadius: "20px",
            border: "1px solid rgba(200, 169, 110, 0.15)",
            boxShadow:
              "0 24px 64px rgba(139, 115, 85, 0.15), 0 4px 16px rgba(0, 0, 0, 0.06)",
            overflow: "hidden",
          }}
        >
          <ChatWindow
            messages={messages}
            onSend={onSend}
            isLoading={isLoading}
            style={activeStyle}
            timerFormatted={timerFormatted}
            agentTitle={activeStyle?.agentTitle}
            onClose={onCloseChat}
            onRestart={onRestart}
            lastScore={lastScore}
          />
        </div>
      )}

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-6px); }
        }
        @keyframes loadBounce {
          0%, 80%, 100% { transform: translateY(0); }
          40% { transform: translateY(-8px); }
        }
        @keyframes panelSlideIn {
          from {
            opacity: 0;
            transform: translateX(30px) scale(0.97);
          }
          to {
            opacity: 1;
            transform: translateX(0) scale(1);
          }
        }
      `}</style>

      {/* Bottom nav — 4 个独立按钮,始终可见,高 z-index 确保面板打开时仍可点击 */}
      <div
        style={{
          position: "absolute",
          bottom: "20px",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          gap: "10px",
          padding: "8px",
          background: "rgba(255, 255, 255, 0.85)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          borderRadius: "16px",
          border: "1px solid rgba(200, 169, 110, 0.2)",
          boxShadow: "0 8px 32px rgba(139, 115, 85, 0.15)",
          zIndex: 1002,
        }}
      >
        {TABS.map((t) => {
          const isActive = dossierTab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => handleNavClick(t.key)}
              title={t.label}
              style={{
                position: "relative",
                flex: 1,
                minWidth: "92px",
                padding: "10px 14px",
                borderRadius: "12px",
                border: "none",
                background: isActive
                  ? "rgba(200, 169, 110, 0.15)"
                  : "transparent",
                color: isActive ? "#3D2E1F" : "#8B7355",
                cursor: "pointer",
                transition: "all 0.2s ease",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "3px",
                fontFamily: "'Inter', -apple-system, sans-serif",
                boxShadow: isActive ? "inset 0 0 0 1.5px #C8A96E" : "none",
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = "rgba(139, 115, 85, 0.06)";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = "transparent";
                }
              }}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke={isActive ? "#C8A96E" : "#8B7355"}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {t.icon}
              </svg>
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: isActive ? 600 : 500,
                  lineHeight: 1.1,
                }}
              >
                {t.label}
              </span>

              {/* 简历未填:红点提示 */}
              {t.key === "resume" && knowledgeEmpty && (
                <span
                  style={{
                    position: "absolute",
                    top: "6px",
                    right: "10px",
                    width: "7px",
                    height: "7px",
                    borderRadius: "50%",
                    background: "#dc2626",
                    border: "1.5px solid #FFFFFF",
                    animation: "pulseDot 1.6s ease-in-out infinite",
                  }}
                />
              )}
              {/* 记忆链有数据:数字角标 */}
              {t.key === "memory" && !knowledgeEmpty && interviewedCount > 0 && (
                <span
                  style={{
                    position: "absolute",
                    top: "-2px",
                    right: "-2px",
                    minWidth: "16px",
                    height: "16px",
                    padding: "0 4px",
                    borderRadius: "8px",
                    background: "#C8A96E",
                    color: "#FFFFFF",
                    fontSize: "9px",
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "1.5px solid #FFFFFF",
                    fontFamily: "'Inter', sans-serif",
                  }}
                >
                  {interviewedCount}
                </span>
              )}
            </button>
          );
        })}

        {/* 第 5 个按钮:Agent 管理(独立按钮,不属档案室) */}
        <button
          onClick={() => setAgentPanelOpen((prev) => !prev)}
          title="Agent 管理"
          style={{
            position: "relative",
            flex: 1,
            minWidth: "92px",
            padding: "10px 14px",
            borderRadius: "12px",
            border: "none",
            background: agentPanelOpen
              ? "rgba(200, 169, 110, 0.15)"
              : "transparent",
            color: agentPanelOpen ? "#3D2E1F" : "#8B7355",
            cursor: "pointer",
            transition: "all 0.2s ease",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: "3px",
            fontFamily: "'Inter', -apple-system, sans-serif",
            boxShadow: agentPanelOpen ? "inset 0 0 0 1.5px #C8A96E" : "none",
          }}
          onMouseEnter={(e) => {
            if (!agentPanelOpen) {
              e.currentTarget.style.background = "rgba(139, 115, 85, 0.06)";
            }
          }}
          onMouseLeave={(e) => {
            if (!agentPanelOpen) {
              e.currentTarget.style.background = "transparent";
            }
          }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke={agentPanelOpen ? "#C8A96E" : "#8B7355"}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
            <circle cx="8.5" cy="7" r="4" />
            <line x1="20" y1="8" x2="20" y2="14" />
            <line x1="23" y1="11" x2="17" y2="11" />
          </svg>
          <span
            style={{
              fontSize: "11px",
              fontWeight: agentPanelOpen ? 600 : 500,
              lineHeight: 1.1,
            }}
          >
            Agent
          </span>
          {/* 自定义 Agent 数量角标 */}
          {customAgents && customAgents.length > 0 && (
            <span
              style={{
                position: "absolute",
                top: "-2px",
                right: "-2px",
                minWidth: "16px",
                height: "16px",
                padding: "0 4px",
                borderRadius: "8px",
                background: "#7c3aed",
                color: "#FFFFFF",
                fontSize: "9px",
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "1.5px solid #FFFFFF",
                fontFamily: "'Inter', sans-serif",
              }}
            >
              {customAgents.length}
            </span>
          )}
        </button>
      </div>

      <style>{`
        @keyframes pulseDot {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.3); opacity: 0.7; }
        }
      `}</style>

      <DossierPanel
        isOpen={dossierTab !== null}
        onClose={() => setDossierTab(null)}
        agents={agents}
        knowledge={knowledge}
        memory={memory}
        onSaveKnowledge={onSaveKnowledge}
        onResetInterviewMemory={onResetInterviewMemory}
        activeTab={dossierTab}
      />

      <AgentPanel
        isOpen={agentPanelOpen}
        onClose={() => setAgentPanelOpen(false)}
        builtinAgents={agents.filter((s) => !customAgents?.some((c) => c.id === s.id))}
        customAgents={customAgents || []}
        onAdd={onAddAgent}
        onUpdate={onUpdateAgent}
        onDelete={onDeleteAgent}
      />
    </div>
  );
}
