import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { consumeFx, raceState, type FxKind } from '../engine/raceEngine';

const MAX = 420;

const BASE_COLORS: Record<FxKind, THREE.Color> = {
  spark: new THREE.Color('#ffb347'),
  smoke: new THREE.Color('#9aa4b2'),
  dust: new THREE.Color('#d8b98a'),
  boost: new THREE.Color('#38bdf8'),
};

export function Particles() {
  const cursor = useRef(0);
  const positions = useMemo(() => {
    const arr = new Float32Array(MAX * 3);
    for (let i = 0; i < MAX; i++) arr[i * 3 + 1] = -1000;
    return arr;
  }, []);
  const colors = useMemo(() => new Float32Array(MAX * 3), []);
  const vels = useMemo(() => new Float32Array(MAX * 3), []);
  const life = useMemo(() => new Float32Array(MAX), []);
  const lifeMax = useMemo(() => new Float32Array(MAX), []);
  const baseColors = useMemo(() => new Float32Array(MAX * 3), []);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return geo;
  }, [positions, colors]);

  const material = useMemo(
    () =>
      new THREE.PointsMaterial({
        size: 0.36,
        vertexColors: true,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
        toneMapped: false,
      }),
    [],
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    const events = consumeFx();
    for (const ev of events) {
      const i = cursor.current;
      cursor.current = (cursor.current + 1) % MAX;
      const idx = i * 3;
      positions[idx] = ev.x;
      positions[idx + 1] = ev.y;
      positions[idx + 2] = ev.z;

      let lifeTime = 0.6;
      if (ev.kind === 'spark') {
        vels[idx] = (Math.random() - 0.5) * 6;
        vels[idx + 1] = Math.random() * 3 + 1;
        vels[idx + 2] = (Math.random() - 0.3) * 4;
        lifeTime = 0.55;
      } else if (ev.kind === 'smoke') {
        vels[idx] = (Math.random() - 0.5) * 1.4;
        vels[idx + 1] = Math.random() * 0.8 + 0.4;
        vels[idx + 2] = Math.random() * 2;
        lifeTime = 1.15;
      } else if (ev.kind === 'dust') {
        vels[idx] = (Math.random() - 0.5) * 2.2;
        vels[idx + 1] = Math.random() * 1.2 + 0.3;
        vels[idx + 2] = Math.random() * 2 + 0.6;
        lifeTime = 0.8;
      } else {
        vels[idx] = (Math.random() - 0.5) * 1.6;
        vels[idx + 1] = Math.random() * 1.1;
        vels[idx + 2] = Math.random() * 3 + 2;
        lifeTime = 0.45;
      }

      life[i] = lifeTime;
      lifeMax[i] = lifeTime;
      const c = BASE_COLORS[ev.kind];
      baseColors[idx] = c.r;
      baseColors[idx + 1] = c.g;
      baseColors[idx + 2] = c.b;
      colors[idx] = c.r;
      colors[idx + 1] = c.g;
      colors[idx + 2] = c.b;
    }

    const scroll = raceState.speed * dt;
    for (let i = 0; i < MAX; i++) {
      if (life[i] <= 0) continue;
      life[i] -= dt;
      const idx = i * 3;
      if (life[i] <= 0) {
        positions[idx + 1] = -1000;
        colors[idx] = 0;
        colors[idx + 1] = 0;
        colors[idx + 2] = 0;
        continue;
      }
      positions[idx] += vels[idx] * dt;
      positions[idx + 1] += vels[idx + 1] * dt;
      positions[idx + 2] += vels[idx + 2] * dt + scroll;
      vels[idx + 1] -= 2.4 * dt;

      const t = Math.max(0, life[i] / lifeMax[i]);
      const fade = 0.15 + t * 0.85;
      colors[idx] = baseColors[idx] * fade;
      colors[idx + 1] = baseColors[idx + 1] * fade;
      colors[idx + 2] = baseColors[idx + 2] * fade;
    }

    const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const colAttr = geometry.getAttribute('color') as THREE.BufferAttribute;
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}
