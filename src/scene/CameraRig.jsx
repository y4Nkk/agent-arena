import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const OVERVIEW_POS = new THREE.Vector3(0, 14, 20);
const OVERVIEW_TARGET = new THREE.Vector3(0, 0, 0);

const FOCUS_OFFSET = new THREE.Vector3(-3, 5, 6);

export default function CameraRig({ activePodPosition }) {
  const { camera } = useThree();
  const targetPos = useRef(OVERVIEW_POS.clone());
  const lookTarget = useRef(OVERVIEW_TARGET.clone());
  const currentLookAt = useRef(OVERVIEW_TARGET.clone());
  const isFocusing = useRef(false);

  useFrame(({ clock }) => {
    if (activePodPosition) {
      const pod = new THREE.Vector3(
        activePodPosition[0],
        activePodPosition[1],
        activePodPosition[2]
      );
      targetPos.current.copy(pod).add(FOCUS_OFFSET);
      lookTarget.current.copy(pod).add(new THREE.Vector3(0, 1.5, 0));
      isFocusing.current = true;
    } else {
      // Subtle breathing motion when in overview
      const t = clock.elapsedTime;
      const breathe = Math.sin(t * 0.15) * 0.3;
      targetPos.current.set(
        OVERVIEW_POS.x + Math.sin(t * 0.08) * 0.5,
        OVERVIEW_POS.y + breathe,
        OVERVIEW_POS.z
      );
      lookTarget.current.copy(OVERVIEW_TARGET);
      isFocusing.current = false;
    }

    // Use slightly different lerp speeds for position vs look-at
    const posLerp = isFocusing.current ? 0.045 : 0.025;
    const lookLerp = isFocusing.current ? 0.05 : 0.03;

    camera.position.lerp(targetPos.current, posLerp);
    currentLookAt.current.lerp(lookTarget.current, lookLerp);
    camera.lookAt(currentLookAt.current);
  });

  return null;
}
