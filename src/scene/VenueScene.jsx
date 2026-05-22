import { Canvas } from "@react-three/fiber";
import { Suspense, useState, useCallback, useEffect } from "react";
import VenueEnvironment from "./VenueEnvironment";
import InterviewerPod from "./InterviewerPod";
import CameraRig from "./CameraRig";
import SettingsPanel from "../components/SettingsPanel";
import ChatWindow from "../components/ChatWindow";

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
        AI 求职面试馆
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
        9 家模拟公司 · 9 位面试官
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
  styles,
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
}) {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [sceneReady, setSceneReady] = useState(false);

  const podPositions = styles.map((s, i) => {
    const angle = (i / styles.length) * Math.PI * 2 - Math.PI / 2;
    return [Math.cos(angle) * 8, 0, Math.sin(angle) * 8];
  });

  const activeIndex = activeId ? styles.findIndex((s) => s.id === activeId) : -1;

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

          {styles.map((s, i) => (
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
            interviewerTitle={activeStyle?.interviewerTitle}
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

      {/* Settings button — moved to bottom-left when chat is open to avoid overlap */}
      <button
        onClick={() => setIsSettingsOpen(true)}
        style={{
          position: "absolute",
          bottom: "20px",
          left: activeStyle ? "20px" : "auto",
          right: activeStyle ? "auto" : "20px",
          background: "rgba(255, 255, 255, 0.85)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
          border: "1px solid rgba(200, 169, 110, 0.2)",
          color: "#5C4F43",
          padding: "10px 20px",
          borderRadius: "12px",
          cursor: "pointer",
          fontSize: "13px",
          fontFamily: "'Inter', -apple-system, sans-serif",
          fontWeight: 500,
          display: "flex",
          alignItems: "center",
          gap: "6px",
          zIndex: activeStyle ? 15 : 10,
          transition: "all 0.3s ease",
          boxShadow: "0 4px 16px rgba(139, 115, 85, 0.1)",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = "rgba(255, 255, 255, 0.95)";
          e.currentTarget.style.boxShadow =
            "0 6px 24px rgba(139, 115, 85, 0.15)";
          e.currentTarget.style.transform = "translateY(-1px)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = "rgba(255, 255, 255, 0.85)";
          e.currentTarget.style.boxShadow =
            "0 4px 16px rgba(139, 115, 85, 0.1)";
          e.currentTarget.style.transform = "translateY(0)";
        }}
      >
        <svg
          width="15"
          height="15"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
        </svg>
        设置
      </button>

      <SettingsPanel
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}
