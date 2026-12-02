import { useEffect } from 'react';
import * as THREE from 'three';
import { Canvas, useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { useGameStore } from '../store/useGameStore';
import { RaceScene } from './RaceScene';
import { ShowroomScene } from './ShowroomScene';

/**
 * Procedural studio environment map — gives the car paint and chrome real
 * reflections without downloading any HDR assets.
 */
function EnvironmentMap() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const rt = pmrem.fromScene(room, 0.045);
    scene.environment = rt.texture;
    scene.environmentIntensity = 0.5;
    return () => {
      scene.environment = null;
      rt.dispose();
      pmrem.dispose();
      (room as unknown as { dispose?: () => void }).dispose?.();
    };
  }, [gl, scene]);

  return null;
}

export function GameCanvas() {
  const screen = useGameStore((s) => s.screen);
  const quality = useGameStore((s) => s.settings.quality);
  const isRace = screen === 'race';

  return (
    <Canvas
      shadows={quality !== 'low'}
      dpr={quality === 'high' ? [1, 2] : quality === 'medium' ? [1, 1.5] : 1}
      gl={{ antialias: quality !== 'low', powerPreference: 'high-performance', alpha: false }}
      camera={{ position: [6.6, 2.9, 8.2], fov: 36, near: 0.1, far: 950 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.15;
        gl.outputColorSpace = THREE.SRGBColorSpace;
      }}
      className="!absolute inset-0"
    >
      <EnvironmentMap />
      {isRace ? <RaceScene quality={quality} /> : <ShowroomScene />}
    </Canvas>
  );
}
