import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { TrackTheme } from '../../types';
import { WORLD_LEN, raceState } from '../../engine/raceEngine';

function makeRoadTexture(theme: TrackTheme): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = theme.roadTint;
  ctx.fillRect(0, 0, size, size);

  // Asphalt grain
  for (let i = 0; i < 7000; i++) {
    const v = Math.random();
    ctx.fillStyle = `rgba(255,255,255,${v * 0.045})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 1 + Math.random() * 1.6, 1 + Math.random() * 1.6);
  }
  for (let i = 0; i < 3000; i++) {
    ctx.fillStyle = `rgba(0,0,0,${Math.random() * 0.14})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 1 + Math.random() * 2.2, 1 + Math.random() * 2.2);
  }

  // Wet neon streaks
  if (theme.night) {
    for (let i = 0; i < 26; i++) {
      const x = Math.random() * size;
      const w = 2 + Math.random() * 10;
      const g = ctx.createLinearGradient(0, 0, 0, size);
      const color = Math.random() < 0.5 ? theme.accent : theme.accent2;
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.5, `${color}18`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, w, size);
    }
  }

  const toX = (units: number) => (units / 12.6 + 0.5) * size;

  // Edge lines
  ctx.fillStyle = 'rgba(236,242,255,0.92)';
  ctx.fillRect(toX(-5.85) - 3, 0, 6, size);
  ctx.fillRect(toX(5.85) - 3, 0, 6, size);

  // Lane separators (dashed), one dash per texture tile
  ctx.fillStyle = 'rgba(226,236,255,0.72)';
  for (const x of [-3.15, 0, 3.15]) {
    const px = toX(x);
    ctx.fillRect(px - 2.5, 0, 5, 182);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, WORLD_LEN / 8);
  tex.anisotropy = 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function Road({ theme }: { theme: TrackTheme }) {
  const texture = useMemo(() => makeRoadTexture(theme), [theme]);

  useEffect(() => {
    return () => texture.dispose();
  }, [texture]);

  useFrame(() => {
    texture.offset.y = (raceState.distance / WORLD_LEN) % 1;
  });

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -(WORLD_LEN / 2 - 12)]} receiveShadow>
        <planeGeometry args={[12.6, WORLD_LEN + 24]} />
        <meshStandardMaterial
          map={texture}
          roughness={theme.night ? 0.32 : 0.88}
          metalness={theme.night ? 0.32 : 0.04}
          envMapIntensity={0.6}
        />
      </mesh>

      {/* Shoulders */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-8.9, -0.015, -(WORLD_LEN / 2 - 12)]} receiveShadow>
        <planeGeometry args={[5.2, WORLD_LEN + 24]} />
        <meshStandardMaterial color={theme.shoulder} roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[8.9, -0.015, -(WORLD_LEN / 2 - 12)]} receiveShadow>
        <planeGeometry args={[5.2, WORLD_LEN + 24]} />
        <meshStandardMaterial color={theme.shoulder} roughness={0.95} />
      </mesh>

      {/* Ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, -(WORLD_LEN / 2 - 12)]} receiveShadow>
        <planeGeometry args={[900, 900]} />
        <meshStandardMaterial color={theme.ground} roughness={1} />
      </mesh>
    </>
  );
}
