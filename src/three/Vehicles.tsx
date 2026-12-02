import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { getCar } from '../data/cars';
import { raceState } from '../engine/raceEngine';
import { useGameStore } from '../store/useGameStore';
import { CarModel } from './CarModel';

export function PlayerCar() {
  const group = useRef<THREE.Group>(null);
  const carId = useGameStore((s) => s.carId);
  const colorIndex = useGameStore((s) => s.colorIndex);
  const car = getCar(carId);
  const color = car.colors[colorIndex] ?? car.colors[0];

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const st = raceState;
    g.position.x += (st.carX - g.position.x) * Math.min(1, dt * 22);
    g.position.y = Math.sin(st.wheelSpin * 0.28) * 0.008 * st.speedRatio;
    g.rotation.y += (st.yaw - g.rotation.y) * Math.min(1, dt * 10);
    g.rotation.z += (st.roll - g.rotation.z) * Math.min(1, dt * 10);
  });

  return (
    <group ref={group} position={[0, 0, 0]}>
      <group rotation={[0, -Math.PI / 2, 0]}>
        <CarModel car={car} color={color} live glow />
      </group>
      {raceState.invuln > 0 && raceState.active && (
        <pointLight position={[0, 1, 0]} color="#ff3b3b" intensity={3} distance={5} />
      )}
    </group>
  );
}

export function ShowroomCar() {
  const carId = useGameStore((s) => s.carId);
  const colorIndex = useGameStore((s) => s.colorIndex);
  const car = getCar(carId);
  const color = car.colors[colorIndex] ?? car.colors[0];

  return (
    <group position={[0, 0.02, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <CarModel car={car} color={color} glow />
    </group>
  );
}

// ---- Traffic --------------------------------------------------------------

export function useTrafficMaterial(color: string) {
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color,
        metalness: 0.45,
        roughness: 0.4,
      }),
    [],
  );
  return material;
}

export function TrafficSlot({ index }: { index: number }) {
  const group = useRef<THREE.Group>(null);
  const carRef = useRef<THREE.Group>(null);
  const truckRef = useRef<THREE.Group>(null);
  const busRef = useRef<THREE.Group>(null);
  const bodyMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#e2e8f0', metalness: 0.45, roughness: 0.4 }),
    [],
  );
  const darkMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#14161d', metalness: 0.35, roughness: 0.5 }),
    [],
  );
  const tireMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#08090c', roughness: 0.9 }), []);
  const redMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#ff2233', emissive: '#ff1a2b', emissiveIntensity: 2.4, toneMapped: false }),
    [],
  );
  const lastColor = useRef('');

  useEffect(() => {
    return () => {
      bodyMat.dispose();
      darkMat.dispose();
      tireMat.dispose();
      redMat.dispose();
    };
  }, [bodyMat, darkMat, tireMat, redMat]);

  useFrame(() => {
    const t = raceState.traffic[index];
    const g = group.current;
    if (!g) return;
    if (!t || !t.active) {
      g.visible = false;
      return;
    }
    const rel = t.s - raceState.distance;
    if (rel < -70 || rel > 460) {
      g.visible = false;
      return;
    }
    g.visible = true;
    g.position.set(t.x, 0, -rel);
    g.rotation.y = 0;
    if (carRef.current) carRef.current.visible = t.kind === 0;
    if (truckRef.current) truckRef.current.visible = t.kind === 1;
    if (busRef.current) busRef.current.visible = t.kind === 2;
    if (lastColor.current !== t.color) {
      bodyMat.color.set(t.color);
      lastColor.current = t.color;
    }
  });

  return (
    <group ref={group} visible={false}>
      {/* Car */}
      <group ref={carRef}>
        <mesh position={[0, 0.52, 0]} material={bodyMat} castShadow>
          <boxGeometry args={[1.8, 0.5, 3.9]} />
        </mesh>
        <mesh position={[0, 0.86, 0.15]} material={darkMat}>
          <boxGeometry args={[1.56, 0.46, 1.9]} />
        </mesh>
        <mesh position={[0, 0.6, 1.96]} material={redMat}>
          <boxGeometry args={[1.4, 0.12, 0.06]} />
        </mesh>
        {[
          [-0.92, 0.32, -1.25],
          [0.92, 0.32, -1.25],
          [-0.92, 0.32, 1.25],
          [0.92, 0.32, 1.25],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]} rotation={[0, 0, Math.PI / 2]} material={tireMat}>
            <cylinderGeometry args={[0.33, 0.33, 0.26, 12]} />
          </mesh>
        ))}
      </group>

      {/* Truck */}
      <group ref={truckRef}>
        <mesh position={[0, 1.0, -2.2]} material={bodyMat} castShadow>
          <boxGeometry args={[2.0, 1.5, 1.9]} />
        </mesh>
        <mesh position={[0, 1.65, 1.1]} material={darkMat} castShadow>
          <boxGeometry args={[2.2, 2.2, 5.6]} />
        </mesh>
        <mesh position={[0, 0.62, 2.9]} material={redMat}>
          <boxGeometry args={[1.8, 0.14, 0.06]} />
        </mesh>
        {[-1.1, 0.4, 2.6].map((z, i) =>
          [-1.02, 1.02].map((x, j) => (
            <mesh key={`${i}-${j}`} position={[x, 0.36, z]} rotation={[0, 0, Math.PI / 2]} material={tireMat}>
              <cylinderGeometry args={[0.38, 0.38, 0.3, 12]} />
            </mesh>
          )),
        )}
      </group>

      {/* Bus */}
      <group ref={busRef}>
        <mesh position={[0, 1.25, 0]} material={bodyMat} castShadow>
          <boxGeometry args={[2.2, 2.0, 8.2]} />
        </mesh>
        <mesh position={[0, 1.72, 0]} material={darkMat}>
          <boxGeometry args={[2.24, 0.62, 6.6]} />
        </mesh>
        <mesh position={[0, 0.55, 4.12]} material={redMat}>
          <boxGeometry args={[1.9, 0.16, 0.06]} />
        </mesh>
        {[-2.8, 2.6].map((z, i) =>
          [-1.12, 1.12].map((x, j) => (
            <mesh key={`${i}-${j}`} position={[x, 0.4, z]} rotation={[0, 0, Math.PI / 2]} material={tireMat}>
              <cylinderGeometry args={[0.4, 0.4, 0.3, 12]} />
            </mesh>
          )),
        )}
      </group>
    </group>
  );
}

export function TrafficPool({ count }: { count: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <TrafficSlot key={i} index={i} />
      ))}
    </>
  );
}

// ---- Obstacles ------------------------------------------------------------

export function ObstacleSlot({ index }: { index: number }) {
  const group = useRef<THREE.Group>(null);
  const coneRef = useRef<THREE.Group>(null);
  const barrierRef = useRef<THREE.Group>(null);
  const signRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const o = raceState.obstacles[index];
    const g = group.current;
    if (!g) return;
    if (!o || !o.active) {
      g.visible = false;
      return;
    }
    const rel = o.s - raceState.distance;
    if (rel < -60 || rel > 440) {
      g.visible = false;
      return;
    }
    g.visible = true;
    g.position.set(o.x, 0, -rel);
    if (coneRef.current) coneRef.current.visible = o.kind === 0;
    if (barrierRef.current) barrierRef.current.visible = o.kind === 1;
    if (signRef.current) signRef.current.visible = o.kind === 2;
  });

  return (
    <group ref={group} visible={false}>
      <group ref={coneRef}>
        <mesh position={[0, 0.36, 0]} castShadow>
          <coneGeometry args={[0.3, 0.72, 12]} />
          <meshStandardMaterial color="#f97316" emissive="#f97316" emissiveIntensity={0.3} roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.36, 0]}>
          <cylinderGeometry args={[0.21, 0.24, 0.12, 12]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.04, 0]}>
          <boxGeometry args={[0.62, 0.08, 0.62]} />
          <meshStandardMaterial color="#1f2937" roughness={0.8} />
        </mesh>
      </group>

      <group ref={barrierRef}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[2.6, 0.7, 0.28]} />
          <meshStandardMaterial color="#facc15" roughness={0.6} emissive="#f59e0b" emissiveIntensity={0.15} />
        </mesh>
        {[-0.8, 0.8].map((x) => (
          <mesh key={x} position={[x, 0.22, 0]}>
            <boxGeometry args={[0.18, 0.44, 0.4]} />
            <meshStandardMaterial color="#1f2937" roughness={0.8} />
          </mesh>
        ))}
      </group>

      <group ref={signRef}>
        <mesh position={[0, 0.9, 0]} castShadow>
          <boxGeometry args={[1.6, 1.2, 0.12]} />
          <meshStandardMaterial color="#111827" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.9, 0.08]}>
          <boxGeometry args={[1.3, 0.35, 0.04]} />
          <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0.3, 0]}>
          <boxGeometry args={[0.12, 0.6, 0.12]} />
          <meshStandardMaterial color="#374151" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

export function ObstaclePool({ count }: { count: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, i) => (
        <ObstacleSlot key={i} index={i} />
      ))}
    </>
  );
}
