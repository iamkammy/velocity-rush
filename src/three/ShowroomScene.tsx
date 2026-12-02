import { useEffect } from 'react';
import * as THREE from 'three';
import { ContactShadows, OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useGameStore } from '../store/useGameStore';
import { ShowroomCar } from './Vehicles';

/**
 * Shifts the projection so the hero car sits right of centre, clear of the
 * garage info panel that overlays the left third of the screen.
 */
function FramingOffset() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  useEffect(() => {
    if (!camera.setViewOffset) return;
    const shift = size.width >= 640 ? -size.width * 0.16 : 0;
    camera.setViewOffset(size.width, size.height, shift, 0, size.width, size.height);
    camera.updateProjectionMatrix();
    return () => {
      camera.clearViewOffset();
      camera.updateProjectionMatrix();
    };
  }, [camera, size.width, size.height]);
  return null;
}

export function ShowroomScene() {
  const screen = useGameStore((s) => s.screen);
  const narrow = useThree((s) => s.size.width < 640);
  return (
    <>
      <color attach="background" args={['#05060b']} />
      <fog attach="fog" args={['#05060b', 18, 52]} />
      <PerspectiveCamera makeDefault position={[11.4, 3.3, -9.3]} fov={38} near={0.1} far={900} />
      <FramingOffset />

      <ambientLight intensity={0.85} />
      <hemisphereLight args={['#c7e5ff', '#1a1330', 0.9]} />
      <directionalLight position={[4, 7, -10]} intensity={1.6} color="#dbeafe" />
      <spotLight
        position={[7, 10, 7]}
        angle={0.5}
        penumbra={0.85}
        intensity={650}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0004}
      />
      <spotLight position={[-8, 7, -6]} angle={0.55} penumbra={1} intensity={380} color="#38bdf8" />
      <spotLight position={[8, 5.5, 2]} angle={0.6} penumbra={1} intensity={320} color="#ff5a4d" />
      <pointLight position={[-7, 3, 4]} intensity={70} color="#22d3ee" />
      <pointLight position={[7, 2.6, 5]} intensity={60} color="#a855f7" />
      <pointLight position={[0, 4.5, -8]} intensity={40} color="#ef4444" />

      <group position={[2.7, 0, 0]} scale={narrow ? 0.72 : 1}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
          <circleGeometry args={[4.7, 64]} />
          <meshStandardMaterial color="#0b0e16" metalness={0.78} roughness={0.3} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <ringGeometry args={[3.55, 3.61, 96]} />
          <meshBasicMaterial color="#38bdf8" toneMapped={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]}>
          <ringGeometry args={[4.15, 4.19, 96]} />
          <meshBasicMaterial color="#a855f7" toneMapped={false} />
        </mesh>
        <ShowroomCar />
      </group>

      <ContactShadows position={[0, 0.004, 0]} opacity={0.55} scale={18} blur={2.6} far={5} color="#000000" />

      <OrbitControls
        makeDefault
        target={[2.7, narrow ? 0.42 : 0.62, 0]}
        enablePan={false}
        enableZoom
        minDistance={8}
        maxDistance={16}
        minPolarAngle={1.15}
        maxPolarAngle={1.5}
        autoRotate={screen === 'menu'}
        autoRotateSpeed={0.55}
        enableDamping
        dampingFactor={0.06}
      />
    </>
  );
}

// Keep THREE imported for the module's side-effect typings in strict builds.
void THREE;
