import { useMemo } from 'react';
import * as THREE from 'three';
import { Stars } from '@react-three/drei';
import type { Quality, TrackTheme } from '../../types';

const VERT = /* glsl */ `
  varying vec3 vPos;
  void main() {
    vPos = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 topColor;
  uniform vec3 bottomColor;
  uniform vec3 sunColor;
  uniform vec3 sunDir;
  uniform float sunPower;
  uniform vec3 glowColor;
  uniform float glowPower;
  varying vec3 vPos;

  void main() {
    vec3 dir = normalize(vPos);
    float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
    vec3 col = mix(bottomColor, topColor, smoothstep(0.42, 0.78, h));
    float d = max(dot(dir, normalize(sunDir)), 0.0);
    col += sunColor * (pow(d, 420.0) * 2.0 + pow(d, 6.0) * 0.12 * sunPower);
    float horizon = exp(-abs(dir.y) * 16.0);
    col += glowColor * horizon * glowPower;
    gl_FragColor = vec4(col, 1.0);
  }
`;

export function SkyDome({ theme }: { theme: TrackTheme }) {
  const uniforms = useMemo(() => {
    const dir = new THREE.Vector3(...theme.sunPosition).normalize();
    return {
      topColor: { value: new THREE.Color(theme.skyTop) },
      bottomColor: { value: new THREE.Color(theme.skyBottom) },
      sunColor: { value: new THREE.Color(theme.sun) },
      sunDir: { value: dir },
      sunPower: { value: theme.night ? 0.3 : 1 },
      glowColor: { value: new THREE.Color(theme.accent) },
      glowPower: { value: theme.night ? 0.22 : 0.04 },
    };
  }, [theme]);

  return (
    <>
      <mesh scale={820} renderOrder={-10}>
        <sphereGeometry args={[1, 32, 20]} />
        <shaderMaterial
          vertexShader={VERT}
          fragmentShader={FRAG}
          uniforms={uniforms}
          side={THREE.BackSide}
          depthWrite={false}
          fog={false}
        />
      </mesh>
      {theme.night && (
        <Stars radius={340} depth={80} count={1600} factor={5} saturation={0} fade speed={0.4} />
      )}
    </>
  );
}

export function SceneLighting({ theme, quality }: { theme: TrackTheme; quality: Quality }) {
  const shadows = quality !== 'low';
  const mapSize = quality === 'high' ? 2048 : 1024;

  return (
    <>
      <hemisphereLight args={[theme.hemiSky, theme.hemiGround, theme.hemiIntensity]} />
      <ambientLight intensity={theme.ambientIntensity} />
      <directionalLight
        position={theme.sunPosition}
        intensity={theme.sunIntensity}
        color={theme.sun}
        castShadow={shadows}
        shadow-mapSize-width={mapSize}
        shadow-mapSize-height={mapSize}
        shadow-camera-left={-34}
        shadow-camera-right={34}
        shadow-camera-top={34}
        shadow-camera-bottom={-34}
        shadow-camera-near={1}
        shadow-camera-far={180}
        shadow-bias={-0.0006}
      />
      <directionalLight
        position={[-24, 16, 28]}
        intensity={theme.night ? 0.55 : 0.7}
        color={theme.accent}
      />
      {/* Soft fill that keeps the player car readable against the scene */}
      <pointLight
        position={[0, 6, 7]}
        intensity={theme.night ? 85 : 30}
        distance={42}
        decay={2}
        color={theme.night ? '#dbeafe' : '#fff3d6'}
      />
      {theme.night && (
        <>
          <pointLight position={[0, 7, 4]} intensity={6} distance={46} color={theme.accent2} />
          <fog attach="fog" args={[theme.fog, theme.fogNear, theme.fogFar]} />
        </>
      )}
      {!theme.night && <fog attach="fog" args={[theme.fog, theme.fogNear, theme.fogFar]} />}
    </>
  );
}
