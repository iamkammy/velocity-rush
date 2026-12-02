import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { CarPreset } from '../types';
import { raceState } from '../engine/raceEngine';

interface CarModelProps {
  car: CarPreset;
  color: string;
  accent?: string;
  live?: boolean;
  glow?: boolean;
}

const beltline = (car: CarPreset) => car.profile.roofHeight * 0.63;

function makeBodyGeometry(car: CarPreset): THREE.BufferGeometry {
  const { length, width, noseDrop, rearDeck } = car.profile;
  const h = length / 2;
  const nose = noseDrop;
  const deck = rearDeck;
  const belt = beltline(car);

  const s = new THREE.Shape();
  s.moveTo(h, 0.3);
  s.lineTo(-h, 0.26);
  s.lineTo(-h + 0.05, 0.42);
  s.lineTo(-h + 0.1, nose);
  s.lineTo(-h * 0.56, nose + 0.09);
  s.lineTo(-h * 0.3, belt);
  s.lineTo(h * 0.5, Math.max(belt, deck - 0.06));
  s.lineTo(h * 0.94, deck);
  s.lineTo(h, deck * 0.86);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 2,
    steps: 1,
  });
  geo.translate(0, 0, -width / 2);
  geo.computeVertexNormals();
  return geo;
}

function makeCabinGeometry(car: CarPreset): THREE.BufferGeometry {
  const { length, width, roofHeight, rearDeck } = car.profile;
  const h = length / 2;
  const H = roofHeight;
  const deck = rearDeck;
  const belt = beltline(car);

  const s = new THREE.Shape();
  s.moveTo(-h * 0.3, belt - 0.02);
  s.lineTo(-h * 0.07, H);
  s.lineTo(h * 0.28, H);
  s.lineTo(h * 0.58, Math.max(belt, deck - 0.06));
  s.closePath();

  const depth = width * 0.9;
  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: false,
    steps: 1,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/**
 * The side profile is extruded, so taper the nose, tail and greenhouse in
 * plan view. This is what stops the car reading as a slab.
 */
function applyTaper(
  geo: THREE.BufferGeometry,
  car: CarPreset,
  roofScale = 1,
  edgeTaper = 0.3,
): THREE.BufferGeometry {
  const h = car.profile.length / 2;
  const roofLine = beltline(car) + 0.04;
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = Math.abs(x / h);
    const edge = Math.max(0, (t - 0.66) / 0.34);
    const widthFactor = 1 - edgeTaper * Math.pow(edge, 1.5);
    const roofFactor = y > roofLine ? roofScale : 1;
    pos.setZ(i, pos.getZ(i) * widthFactor * roofFactor);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

function Wheel({
  position,
  live,
  front,
  radius,
  outer,
}: {
  position: [number, number, number];
  live: boolean;
  front: boolean;
  radius: number;
  outer: boolean;
}) {
  const spinRef = useRef<THREE.Group>(null);
  const steerRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!live) return;
    if (spinRef.current) spinRef.current.rotation.z = -raceState.wheelSpin;
    if (front && steerRef.current) steerRef.current.rotation.y = raceState.steer * 0.34;
  });

  return (
    <group ref={steerRef} position={position}>
      <group ref={spinRef}>
        <mesh castShadow rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[radius, radius, 0.3, 22]} />
          <meshStandardMaterial color="#0a0b0f" roughness={0.92} metalness={0.05} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[radius * 0.66, radius * 0.66, 0.31, 20]} />
          <meshStandardMaterial color="#111319" roughness={0.4} metalness={0.85} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, outer ? 0.155 : -0.155]}>
          <cylinderGeometry args={[radius * 0.6, radius * 0.6, 0.012, 20]} />
          <meshStandardMaterial color="#c8d0dc" roughness={0.24} metalness={0.98} />
        </mesh>
        {[0, 1, 2, 3, 4].map((i) => (
          <mesh
            key={i}
            rotation={[0, 0, (i / 5) * Math.PI * 2]}
            position={[0, 0, outer ? 0.163 : -0.163]}
          >
            <boxGeometry args={[radius * 0.9, 0.055, 0.012]} />
            <meshStandardMaterial color="#e6ebf5" roughness={0.25} metalness={0.95} />
          </mesh>
        ))}
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[radius * 0.16, radius * 0.16, 0.33, 10]} />
          <meshStandardMaterial color="#1a1d24" roughness={0.5} metalness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

function Fender({ x, z, radius }: { x: number; z: number; radius: number }) {
  return (
    <mesh position={[x, 0.39, z]}>
      <torusGeometry args={[radius + 0.09, 0.045, 6, 16, Math.PI]} />
      <meshStandardMaterial color="#0c0e14" roughness={0.45} metalness={0.6} />
    </mesh>
  );
}

export function CarModel({ car, color, accent = car.accent, live = false, glow = false }: CarModelProps) {
  const bodyGeo = useMemo(() => applyTaper(makeBodyGeometry(car), car, 1), [car]);
  const cabinGeo = useMemo(() => applyTaper(makeCabinGeometry(car), car, 0.62, 0.12), [car]);
  const wheelBase = car.profile.length * 0.31;
  const halfW = car.profile.width / 2;
  const L = car.profile.length;
  const W = car.profile.width;
  const H = car.profile.roofHeight;

  useEffect(() => {
    return () => {
      bodyGeo.dispose();
      cabinGeo.dispose();
    };
  }, [bodyGeo, cabinGeo]);

  return (
    <group>
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color={color}
          metalness={0.5}
          roughness={0.2}
          clearcoat={1}
          clearcoatRoughness={0.12}
          envMapIntensity={1.25}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh geometry={cabinGeo} position={[0, 0.005, 0]}>
        <meshPhysicalMaterial
          color="#04070d"
          metalness={0.9}
          roughness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.04}
          envMapIntensity={1.4}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Side accent stripe */}
      <mesh position={[L * 0.04, 0.62, halfW + 0.085]}>
        <boxGeometry args={[L * 0.5, 0.055, 0.02]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.5} metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh position={[L * 0.04, 0.62, -halfW - 0.085]}>
        <boxGeometry args={[L * 0.5, 0.055, 0.02]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.5} metalness={0.4} roughness={0.3} />
      </mesh>

      {/* Side skirts */}
      <mesh position={[0, 0.24, halfW + 0.06]}>
        <boxGeometry args={[L * 0.56, 0.1, 0.09]} />
        <meshStandardMaterial color="#0a0b10" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.24, -halfW - 0.06]}>
        <boxGeometry args={[L * 0.56, 0.1, 0.09]} />
        <meshStandardMaterial color="#0a0b10" roughness={0.5} metalness={0.6} />
      </mesh>

      {/* Front splitter + rear diffuser */}
      <mesh position={[-L / 2 + 0.16, 0.22, 0]}>
        <boxGeometry args={[0.34, 0.06, W * 0.94]} />
        <meshStandardMaterial color="#0a0b10" roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position={[L / 2 - 0.08, 0.36, 0]}>
        <boxGeometry args={[0.22, 0.26, W * 0.78]} />
        <meshStandardMaterial color="#090a0e" roughness={0.65} metalness={0.4} />
      </mesh>

      {/* Rear wing */}
      <mesh position={[L / 2 - 0.13, 0.67 * H + 0.16, 0]} castShadow>
        <boxGeometry args={[0.42, 0.05, W * 0.88]} />
        <meshStandardMaterial color="#12141a" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh position={[L / 2 - 0.13, 0.67 * H + 0.16, W * 0.44]}>
        <boxGeometry args={[0.44, 0.09, 0.045]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.35} metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh position={[L / 2 - 0.13, 0.67 * H + 0.16, -W * 0.44]}>
        <boxGeometry args={[0.44, 0.09, 0.045]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.35} metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh position={[L / 2 - 0.18, 0.67 * H + 0.04, W * 0.3]}>
        <boxGeometry args={[0.06, 0.2, 0.05]} />
        <meshStandardMaterial color="#0b0c11" roughness={0.5} metalness={0.6} />
      </mesh>
      <mesh position={[L / 2 - 0.18, 0.67 * H + 0.04, -W * 0.3]}>
        <boxGeometry args={[0.06, 0.2, 0.05]} />
        <meshStandardMaterial color="#0b0c11" roughness={0.5} metalness={0.6} />
      </mesh>

      {/* Mirrors */}
      <mesh position={[-L * 0.1, H * 0.72, halfW + 0.12]}>
        <boxGeometry args={[0.15, 0.07, 0.17]} />
        <meshStandardMaterial color={accent} metalness={0.55} roughness={0.3} />
      </mesh>
      <mesh position={[-L * 0.1, H * 0.72, -halfW - 0.12]}>
        <boxGeometry args={[0.15, 0.07, 0.17]} />
        <meshStandardMaterial color={accent} metalness={0.55} roughness={0.3} />
      </mesh>

      {/* Headlights */}
      <mesh position={[-L / 2 + 0.05, 0.47, W * 0.26]}>
        <boxGeometry args={[0.1, 0.05, 0.36]} />
        <meshStandardMaterial color="#eaf7ff" emissive="#bfe9ff" emissiveIntensity={2.8} toneMapped={false} />
      </mesh>
      <mesh position={[-L / 2 + 0.05, 0.47, -W * 0.26]}>
        <boxGeometry args={[0.1, 0.05, 0.36]} />
        <meshStandardMaterial color="#eaf7ff" emissive="#bfe9ff" emissiveIntensity={2.8} toneMapped={false} />
      </mesh>

      {/* Tail light bar + corner markers */}
      <mesh position={[L / 2 + 0.02, car.profile.rearDeck * 0.74, 0]}>
        <boxGeometry args={[0.06, 0.07, W * 0.56]} />
        <meshStandardMaterial color="#ff2d3a" emissive="#ff1f2f" emissiveIntensity={3.4} toneMapped={false} />
      </mesh>
      <mesh position={[L / 2 + 0.015, car.profile.rearDeck * 0.74, W * 0.36]}>
        <boxGeometry args={[0.05, 0.14, 0.05]} />
        <meshStandardMaterial color="#ff2d3a" emissive="#ff1f2f" emissiveIntensity={2.4} toneMapped={false} />
      </mesh>
      <mesh position={[L / 2 + 0.015, car.profile.rearDeck * 0.74, -W * 0.36]}>
        <boxGeometry args={[0.05, 0.14, 0.05]} />
        <meshStandardMaterial color="#ff2d3a" emissive="#ff1f2f" emissiveIntensity={2.4} toneMapped={false} />
      </mesh>

      {/* Exhausts */}
      <mesh position={[L / 2 + 0.01, 0.34, W * 0.31]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.08, 0.16, 12]} />
        <meshStandardMaterial color="#2a2d34" metalness={0.95} roughness={0.25} />
      </mesh>
      <mesh position={[L / 2 + 0.01, 0.34, -W * 0.31]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.07, 0.08, 0.16, 12]} />
        <meshStandardMaterial color="#2a2d34" metalness={0.95} roughness={0.25} />
      </mesh>

      <Fender x={-wheelBase} z={halfW + 0.05} radius={0.38} />
      <Fender x={-wheelBase} z={-halfW - 0.05} radius={0.38} />
      <Fender x={wheelBase} z={halfW + 0.05} radius={0.39} />
      <Fender x={wheelBase} z={-halfW - 0.05} radius={0.39} />

      <Wheel position={[-wheelBase, 0.38, halfW + 0.1]} live={live} front radius={0.38} outer />
      <Wheel position={[-wheelBase, 0.38, -halfW - 0.1]} live={live} front radius={0.38} outer={false} />
      <Wheel position={[wheelBase, 0.39, halfW + 0.1]} live={live} front={false} radius={0.39} outer />
      <Wheel position={[wheelBase, 0.39, -halfW - 0.1]} live={live} front={false} radius={0.39} outer={false} />

      {glow && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <circleGeometry args={[2.15, 32]} />
          <meshBasicMaterial
            color={accent}
            transparent
            opacity={0.09}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}
    </group>
  );
}
