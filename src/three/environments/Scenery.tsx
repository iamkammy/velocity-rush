import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { TrackTheme } from '../../types';
import { WORLD_LEN, raceState } from '../../engine/raceEngine';
import { wrapZ } from '../worldUtils';

interface FieldItem {
  x: number;
  y: number;
  z: number;
  s: number;
  sx?: number;
  sy?: number;
  sz?: number;
  rotY: number;
}

interface Part {
  geometry: THREE.BufferGeometry;
  color: string;
  transform?: (g: THREE.BufferGeometry) => void;
}

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildMerged(parts: Part[]): THREE.BufferGeometry {
  const geos: THREE.BufferGeometry[] = [];
  for (const part of parts) {
    let g = part.geometry;
    if (g.index) {
      const ng = g.toNonIndexed();
      g.dispose();
      g = ng;
    }
    part.transform?.(g);
    const count = g.attributes.position.count;
    const colors = new Float32Array(count * 3);
    const c = new THREE.Color(part.color);
    for (let i = 0; i < count; i++) {
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geos.push(g);
  }
  const merged = mergeGeometries(geos, false);
  geos.forEach((g) => g.dispose());
  if (!merged) throw new Error('failed to merge geometry');
  merged.computeVertexNormals();
  return merged;
}

function pineGeometry(): THREE.BufferGeometry {
  return buildMerged([
    {
      geometry: new THREE.CylinderGeometry(0.13, 0.19, 1.5, 6),
      color: '#4a3423',
      transform: (g) => g.translate(0, 0.75, 0),
    },
    {
      geometry: new THREE.ConeGeometry(1.05, 1.9, 7),
      color: '#1f4d2c',
      transform: (g) => g.translate(0, 2.0, 0),
    },
    {
      geometry: new THREE.ConeGeometry(0.8, 1.7, 7),
      color: '#256036',
      transform: (g) => g.translate(0, 2.95, 0),
    },
    {
      geometry: new THREE.ConeGeometry(0.52, 1.45, 7),
      color: '#2f7141',
      transform: (g) => g.translate(0, 3.85, 0),
    },
  ]);
}

function autumnTreeGeometry(): THREE.BufferGeometry {
  return buildMerged([
    {
      geometry: new THREE.CylinderGeometry(0.17, 0.26, 1.9, 6),
      color: '#4c3323',
      transform: (g) => g.translate(0, 0.95, 0),
    },
    {
      geometry: new THREE.IcosahedronGeometry(1.35, 0),
      color: '#ffffff',
      transform: (g) => g.translate(0, 2.55, 0),
    },
    {
      geometry: new THREE.IcosahedronGeometry(0.95, 0),
      color: '#f1f5f9',
      transform: (g) => g.translate(0.6, 3.15, 0.25),
    },
    {
      geometry: new THREE.IcosahedronGeometry(0.8, 0),
      color: '#e2e8f0',
      transform: (g) => g.translate(-0.55, 2.95, -0.3),
    },
  ]);
}

function palmGeometry(): THREE.BufferGeometry {
  const parts: Part[] = [
    {
      geometry: new THREE.CylinderGeometry(0.13, 0.2, 4.2, 6),
      color: '#8a6a44',
      transform: (g) => {
        g.translate(0, 2.1, 0);
        g.rotateZ(0.06);
      },
    },
    {
      geometry: new THREE.IcosahedronGeometry(0.3, 0),
      color: '#5b3d22',
      transform: (g) => g.translate(0, 4.05, 0),
    },
  ];
  for (let i = 0; i < 7; i++) {
    parts.push({
      geometry: new THREE.BoxGeometry(2.35, 0.07, 0.5),
      color: i % 2 === 0 ? '#2f7d3a' : '#3a9147',
      transform: (g) => {
        g.translate(1.1, 0, 0);
        g.rotateZ(0.2);
        g.rotateY((i / 7) * Math.PI * 2);
        g.translate(0, 4.2, 0);
      },
    });
  }
  return buildMerged(parts);
}

function cactusGeometry(): THREE.BufferGeometry {
  return buildMerged([
    {
      geometry: new THREE.CylinderGeometry(0.26, 0.3, 2.5, 7),
      color: '#3f6b3a',
      transform: (g) => g.translate(0, 1.25, 0),
    },
    {
      geometry: new THREE.CylinderGeometry(0.13, 0.15, 0.55, 6),
      color: '#3f6b3a',
      transform: (g) => {
        g.rotateZ(Math.PI / 2);
        g.translate(0.38, 1.55, 0);
      },
    },
    {
      geometry: new THREE.CylinderGeometry(0.16, 0.18, 0.9, 6),
      color: '#477441',
      transform: (g) => g.translate(0.66, 1.95, 0),
    },
    {
      geometry: new THREE.CylinderGeometry(0.11, 0.13, 0.45, 6),
      color: '#3f6b3a',
      transform: (g) => {
        g.rotateZ(Math.PI / 2);
        g.translate(-0.32, 1.2, 0);
      },
    },
    {
      geometry: new THREE.CylinderGeometry(0.14, 0.16, 0.7, 6),
      color: '#477441',
      transform: (g) => g.translate(-0.56, 1.5, 0),
    },
  ]);
}

function rockGeometry(): THREE.BufferGeometry {
  return buildMerged([
    {
      geometry: new THREE.DodecahedronGeometry(1, 0),
      color: '#8b8f99',
      transform: (g) => g.scale(1.2, 0.75, 1),
    },
  ]);
}

function duneGeometry(): THREE.BufferGeometry {
  return buildMerged([
    {
      geometry: new THREE.SphereGeometry(1, 18, 10),
      color: '#c98a4b',
      transform: (g) => g.scale(1, 1, 1),
    },
  ]);
}

function guardRailGeometry(): THREE.BufferGeometry {
  return buildMerged([
    {
      geometry: new THREE.BoxGeometry(0.12, 0.85, 0.12),
      color: '#6d7482',
      transform: (g) => g.translate(0, 0.42, 0),
    },
    {
      geometry: new THREE.BoxGeometry(0.09, 0.24, 7.2),
      color: '#8b95a5',
      transform: (g) => g.translate(0, 0.72, 0),
    },
  ]);
}

function poleGeometry(): THREE.BufferGeometry {
  return buildMerged([
    {
      geometry: new THREE.CylinderGeometry(0.075, 0.1, 5.0, 6),
      color: '#2b303b',
      transform: (g) => g.translate(0, 2.5, 0),
    },
    {
      geometry: new THREE.BoxGeometry(1.5, 0.08, 0.08),
      color: '#343b48',
      transform: (g) => g.translate(0, 5.0, 0),
    },
  ]);
}

function powerPoleGeometry(): THREE.BufferGeometry {
  return buildMerged([
    {
      geometry: new THREE.BoxGeometry(0.18, 6.4, 0.18),
      color: '#5a4432',
      transform: (g) => g.translate(0, 3.2, 0),
    },
    {
      geometry: new THREE.BoxGeometry(2.4, 0.14, 0.14),
      color: '#5a4432',
      transform: (g) => g.translate(0, 6.0, 0),
    },
  ]);
}

function makeWindowTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#060912';
  ctx.fillRect(0, 0, w, h);
  const colors = ['#7dd3fc', '#a5b4fc', '#e2e8f0', '#c084fc', '#f0abfc', '#fcd34d'];
  for (let x = 0; x < 8; x++) {
    for (let y = 0; y < 16; y++) {
      if (Math.random() > 0.44) continue;
      ctx.globalAlpha = 0.4 + Math.random() * 0.35;
      ctx.fillStyle = pick(colors);
      ctx.fillRect(x * 16 + 4, y * 16 + 5, 9, 7);
    }
  }
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function Field({
  geometry,
  material,
  items,
  colors,
  castShadow = false,
}: {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  items: FieldItem[];
  colors?: string[];
  castShadow?: boolean;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const mesh = ref.current;
    if (!mesh || !colors) return;
    const c = new THREE.Color();
    for (let i = 0; i < items.length; i++) {
      c.set(colors[i % colors.length]);
      mesh.setColorAt(i, c);
    }
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items, colors]);

  useFrame(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const d = raceState.distance;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      dummy.position.set(it.x, it.y, wrapZ(it.z + d));
      dummy.rotation.set(0, it.rotY, 0);
      dummy.scale.set(it.sx ?? it.s, it.sy ?? it.s, it.sz ?? it.s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  if (items.length === 0) return null;

  return (
    <instancedMesh
      ref={ref}
      args={[geometry, material, items.length]}
      castShadow={castShadow}
      frustumCulled={false}
    />
  );
}

function useDispose(resources: Array<{ dispose: () => void }>) {
  useEffect(() => {
    return () => {
      resources.forEach((r) => r.dispose());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

function scatter(
  count: number,
  xMin: number,
  xMax: number,
  scaleMin: number,
  scaleMax: number,
  y = 0,
): FieldItem[] {
  const items: FieldItem[] = [];
  for (let i = 0; i < count; i++) {
    const side = Math.random() < 0.5 ? -1 : 1;
    items.push({
      x: side * rand(xMin, xMax),
      y,
      z: rand(-WORLD_LEN, 0),
      s: rand(scaleMin, scaleMax),
      rotY: rand(0, Math.PI * 2),
    });
  }
  return items;
}

function GuardRails() {
  const geometry = useMemo(() => guardRailGeometry(), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.85 }),
    [],
  );
  useDispose([geometry, material]);
  const items = useMemo(() => {
    const list: FieldItem[] = [];
    for (let z = -WORLD_LEN + 7; z < 0; z += 7) {
      list.push({ x: -7.35, y: 0, z, s: 1, rotY: 0 });
      list.push({ x: 7.35, y: 0, z, s: 1, rotY: 0 });
    }
    return list;
  }, []);
  return <Field geometry={geometry} material={material} items={items} />;
}

function ForestScenery({ theme }: { theme: TrackTheme }) {
  const pineGeo = useMemo(() => pineGeometry(), []);
  const autumnGeo = useMemo(() => autumnTreeGeometry(), []);
  const rockGeo = useMemo(() => rockGeometry(), []);
  const leafMat = useMemo(
    () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }),
    [],
  );
  const rockMat = useMemo(
    () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }),
    [],
  );
  useDispose([pineGeo, autumnGeo, rockGeo, leafMat, rockMat]);

  const pines = useMemo(() => scatter(95, 9, 44, 0.8, 1.7), []);
  const autumn = useMemo(() => scatter(58, 9.5, 38, 0.75, 1.45), []);
  const rocks = useMemo(() => scatter(34, 8.5, 26, 0.6, 2.0, 0.1), []);
  const autumnColors = useMemo(
    () => ['#c2410c', '#dc2626', '#ea580c', '#b91c1c', '#d97706', '#16a34a', '#f59e0b'],
    [],
  );

  return (
    <>
      <GuardRails />
      <Field geometry={pineGeo} material={leafMat} items={pines} castShadow={false} />
      <Field geometry={autumnGeo} material={leafMat} items={autumn} colors={autumnColors} />
      <Field geometry={rockGeo} material={rockMat} items={rocks} colors={['#9aa0aa', '#7f8792', '#b0a79a']} />
      <MountainBackdrop />
    </>
  );
}

function MountainBackdrop() {
  const ridges = useMemo(
    () =>
      Array.from({ length: 9 }, (_, i) => ({
        x: (i - 4) * 78 + rand(-18, 18),
        height: rand(80, 170),
        radius: rand(55, 95),
        z: -390 + rand(-30, 20),
      })),
    [],
  );

  return (
    <group>
      {ridges.map((r, i) => (
        <group key={i} position={[r.x, -6, r.z]}>
          <mesh>
            <coneGeometry args={[r.radius, r.height, 6]} />
            <meshStandardMaterial color="#657586" roughness={0.95} flatShading />
          </mesh>
          <mesh position={[0, r.height * 0.36, 0]}>
            <coneGeometry args={[r.radius * 0.42, r.height * 0.4, 6]} />
            <meshStandardMaterial color="#eef4fa" roughness={0.9} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function CoastScenery() {
  const palmGeo = useMemo(() => palmGeometry(), []);
  const rockGeo = useMemo(() => rockGeometry(), []);
  const plantMat = useMemo(
    () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, flatShading: true }),
    [],
  );
  const rockMat = useMemo(
    () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }),
    [],
  );
  useDispose([palmGeo, rockGeo, plantMat, rockMat]);

  const palms = useMemo(() => scatter(50, 9, 27, 0.85, 1.4), []);
  const rocks = useMemo(() => scatter(26, 8.5, 22, 0.5, 1.5, 0.05), []);

  return (
    <>
      <GuardRails />
      {/* Ocean */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[135, -0.38, -200]}>
        <planeGeometry args={[270, 900]} />
        <meshStandardMaterial color="#0f7fa6" roughness={0.16} metalness={0.35} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[12.5, -0.34, -200]}>
        <planeGeometry args={[6, 900]} />
        <meshStandardMaterial color="#e8f4f7" roughness={0.4} metalness={0.1} />
      </mesh>
      {/* Distant islands */}
      {[
        { x: 150, z: -330, s: 1.2 },
        { x: 260, z: -280, s: 1.7 },
        { x: 60, z: -420, s: 0.9 },
      ].map((i, idx) => (
        <group key={idx} position={[i.x, -3, i.z]} scale={i.s}>
          <mesh>
            <coneGeometry args={[42, 26, 6]} />
            <meshStandardMaterial color="#2f6b52" roughness={0.95} flatShading />
          </mesh>
        </group>
      ))}
      <Field geometry={palmGeo} material={plantMat} items={palms} castShadow={false} />
      <Field geometry={rockGeo} material={rockMat} items={rocks} colors={['#9aa0aa', '#8a8f96']} />
    </>
  );
}

function DesertScenery() {
  const cactusGeo = useMemo(() => cactusGeometry(), []);
  const rockGeo = useMemo(() => rockGeometry(), []);
  const duneGeo = useMemo(() => duneGeometry(), []);
  const poleGeo = useMemo(() => powerPoleGeometry(), []);
  const plantMat = useMemo(
    () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, flatShading: true }),
    [],
  );
  const rockMat = useMemo(
    () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.98, flatShading: true }),
    [],
  );
  const duneMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#cf9557', roughness: 1, flatShading: true }),
    [],
  );
  useDispose([cactusGeo, rockGeo, duneGeo, poleGeo, plantMat, rockMat, duneMat]);

  const cacti = useMemo(() => scatter(46, 9, 30, 0.8, 1.6), []);
  const rocks = useMemo(() => scatter(32, 8.5, 32, 0.6, 2.4, 0.1), []);
  const dunes = useMemo<FieldItem[]>(() => {
    const list: FieldItem[] = [];
    for (let i = 0; i < 22; i++) {
      const side = Math.random() < 0.5 ? -1 : 1;
      list.push({
        x: side * rand(28, 120),
        y: -4,
        z: rand(-WORLD_LEN, 0),
        s: 1,
        sx: rand(18, 42),
        sy: rand(4, 9),
        sz: rand(20, 50),
        rotY: rand(0, Math.PI),
      });
    }
    return list;
  }, []);
  const poles = useMemo<FieldItem[]>(() => {
    const list: FieldItem[] = [];
    for (let z = -WORLD_LEN; z < 0; z += 42) {
      list.push({ x: -11.5, y: 0, z, s: 1, rotY: 0 });
      list.push({ x: 11.5, y: 0, z: z + 21, s: 1, rotY: 0 });
    }
    return list;
  }, []);

  return (
    <>
      <GuardRails />
      <Field geometry={duneGeo} material={duneMat} items={dunes} />
      <Field geometry={cactusGeo} material={plantMat} items={cacti} />
      <Field geometry={rockGeo} material={rockMat} items={rocks} colors={['#a9713f', '#8f5f38', '#c08a55']} />
      <Field geometry={poleGeo} material={plantMat} items={poles} />
    </>
  );
}

function CityScenery() {
  const texA = useMemo(() => makeWindowTexture(), []);
  const texB = useMemo(() => makeWindowTexture(), []);
  const texC = useMemo(() => makeWindowTexture(), []);
  texA.repeat.set(7 / 16, 14 / 32);
  texB.repeat.set(8.5 / 16, 28 / 32);
  texC.repeat.set(10 / 16, 44 / 32);

  const geoA = useMemo(() => new THREE.BoxGeometry(7, 14, 7), []);
  const geoB = useMemo(() => new THREE.BoxGeometry(8.5, 28, 8.5), []);
  const geoC = useMemo(() => new THREE.BoxGeometry(10, 44, 10), []);

  const matA = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: texA,
        emissiveMap: texA,
        emissive: '#ffffff',
        emissiveIntensity: 0.85,
        color: '#0b1020',
        roughness: 0.7,
        metalness: 0.3,
      }),
    [texA],
  );
  const matB = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: texB,
        emissiveMap: texB,
        emissive: '#ffffff',
        emissiveIntensity: 0.85,
        color: '#0a0e1c',
        roughness: 0.7,
        metalness: 0.3,
      }),
    [texB],
  );
  const matC = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: texC,
        emissiveMap: texC,
        emissive: '#ffffff',
        emissiveIntensity: 0.8,
        color: '#090d18',
        roughness: 0.7,
        metalness: 0.3,
      }),
    [texC],
  );

  const poleGeo = useMemo(() => poleGeometry(), []);
  const lampGeo = useMemo(() => new THREE.SphereGeometry(0.17, 8, 6), []);
  const poleMat = useMemo(
    () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.8 }),
    [],
  );
  const lampMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
    [],
  );
  const signGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const signMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
    [],
  );

  useDispose([texA, texB, texC, geoA, geoB, geoC, matA, matB, matC, poleGeo, lampGeo, poleMat, lampMat, signGeo, signMat]);

  const buildItems = (count: number, h: number, width: number): FieldItem[] => {
    const list: FieldItem[] = [];
    for (let i = 0; i < count; i++) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const w = rand(0.8, 1.2);
      list.push({
        x: side * rand(20, 62),
        y: h / 2,
        z: rand(-WORLD_LEN, 0),
        s: 1,
        sx: w,
        sy: 1,
        sz: rand(0.8, 1.2),
        rotY: rand(-0.1, 0.1),
      });
      void width;
    }
    return list;
  };

  const itemsA = useMemo(() => buildItems(30, 14, 7), []);
  const itemsB = useMemo(() => buildItems(26, 28, 8.5), []);
  const itemsC = useMemo(() => buildItems(18, 44, 10), []);

  const poles = useMemo<FieldItem[]>(() => {
    const list: FieldItem[] = [];
    for (let z = -WORLD_LEN; z < 0; z += 26) {
      list.push({ x: -7.0, y: 0, z, s: 1, rotY: 0 });
      list.push({ x: 7.0, y: 0, z: z + 13, s: 1, rotY: 0 });
    }
    return list;
  }, []);
  const lamps = useMemo<FieldItem[]>(
    () => poles.map((p) => ({ ...p, y: 5.0, s: 1, sx: 1, sy: 1, sz: 1 })),
    [poles],
  );

  const signs = useMemo<FieldItem[]>(() => {
    const list: FieldItem[] = [];
    for (let i = 0; i < 46; i++) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const vertical = Math.random() < 0.6;
      list.push({
        x: side * rand(10, 16),
        y: rand(3.5, 13),
        z: rand(-WORLD_LEN, 0),
        s: 1,
        sx: vertical ? rand(0.18, 0.35) : rand(1.5, 3.4),
        sy: vertical ? rand(1.8, 5.5) : rand(0.2, 0.4),
        sz: 0.2,
        rotY: side > 0 ? -Math.PI / 2 : Math.PI / 2,
      });
    }
    return list;
  }, []);
  const signColors = useMemo(
    () => ['#22d3ee', '#a855f7', '#f43f5e', '#facc15', '#38bdf8', '#e879f9'],
    [],
  );
  const lampColors = useMemo(() => ['#67e8f9', '#c4b5fd', '#fde68a', '#a5f3fc'], []);

  return (
    <>
      <GuardRails />
      <Field geometry={geoA} material={matA} items={itemsA} />
      <Field geometry={geoB} material={matB} items={itemsB} />
      <Field geometry={geoC} material={matC} items={itemsC} />
      <Field geometry={poleGeo} material={poleMat} items={poles} />
      <Field geometry={lampGeo} material={lampMat} items={lamps} colors={lampColors} />
      <Field geometry={signGeo} material={signMat} items={signs} colors={signColors} />
    </>
  );
}

export function Scenery({ theme }: { theme: TrackTheme }) {
  switch (theme.scenery) {
    case 'city':
      return <CityScenery />;
    case 'coast':
      return <CoastScenery />;
    case 'desert':
      return <DesertScenery />;
    case 'forest':
    default:
      return <ForestScenery theme={theme} />;
  }
}
