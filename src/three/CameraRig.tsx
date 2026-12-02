import { useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import type { CameraMode } from '../types';
import { raceState } from '../engine/raceEngine';

export function CameraRig({ mode }: { mode: CameraMode }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const pos = useRef(new THREE.Vector3(0, 4.3, 9));
  const look = useRef(new THREE.Vector3(0, 1.2, -9));
  const time = useRef(0);

  useFrame((_, delta) => {
    const st = raceState;
    const dt = Math.min(delta, 0.05);
    time.current += dt;
    const carX = st.carX;

    let targetPos: THREE.Vector3;
    let targetLook: THREE.Vector3;
    let stiffness = 6;
    let baseFov = 62;

    switch (mode) {
      case 'close':
        targetPos = new THREE.Vector3(carX * 0.9, 3.0, 6.4);
        targetLook = new THREE.Vector3(carX * 0.94, 1.05, -10);
        stiffness = 8;
        baseFov = 66;
        break;
      case 'cockpit':
        targetPos = new THREE.Vector3(carX, 1.06, -2.05);
        targetLook = new THREE.Vector3(carX * 0.8, 0.98, -30);
        stiffness = 16;
        baseFov = 72;
        break;
      case 'cinematic': {
        const a = time.current * 0.24;
        const radius = 8.6;
        targetPos = new THREE.Vector3(
          carX + Math.sin(a) * radius,
          3.2 + Math.sin(a * 1.7) * 1.3,
          -1.5 + Math.cos(a) * radius,
        );
        targetLook = new THREE.Vector3(carX, 1.0, 0);
        stiffness = 3.4;
        baseFov = 48;
        break;
      }
      case 'chase':
      default:
        targetPos = new THREE.Vector3(carX * 0.86, 4.1, 10.6);
        targetLook = new THREE.Vector3(carX * 0.92, 1.15, -13);
        stiffness = 5.5;
        baseFov = 60;
        break;
    }

    const posK = 1 - Math.exp(-dt * stiffness);
    const lookK = 1 - Math.exp(-dt * (stiffness + 2));
    pos.current.lerp(targetPos, posK);
    look.current.lerp(targetLook, lookK);

    camera.position.copy(pos.current);
    const shake = st.shake * 0.32 + (st.boosting ? 0.035 : 0);
    if (shake > 0.0001) {
      camera.position.x += (Math.random() - 0.5) * shake;
      camera.position.y += (Math.random() - 0.5) * shake * 0.7;
    }
    camera.lookAt(look.current);

    const targetFov = baseFov + st.speedRatio * 12 + (st.boosting ? 7 : 0);
    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 4);
    camera.updateProjectionMatrix();
  });

  return null;
}
