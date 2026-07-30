"use client";
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Float } from '@react-three/drei';
import { useMobileDetect } from '@/hooks/useMobileDetect';

function YarnAndNeedles() {
  return (
    <group>
      {/* Central Yarn Ball */}
      <mesh>
        <sphereGeometry args={[1, 32, 32]} />
        <meshStandardMaterial color="#c98486" roughness={0.7} />
      </mesh>

      {/* Yarn Strands (Winding Toruses) */}
      <mesh rotation={[0.2, 0.5, 0.8]}>
        <torusGeometry args={[1.01, 0.03, 8, 48]} />
        <meshStandardMaterial color="#b57274" roughness={0.7} />
      </mesh>
      <mesh rotation={[0.8, -0.4, 0.2]}>
        <torusGeometry args={[1.01, 0.03, 8, 48]} />
        <meshStandardMaterial color="#b57274" roughness={0.7} />
      </mesh>
      <mesh rotation={[-0.5, 0.9, -0.3]}>
        <torusGeometry args={[1.01, 0.03, 8, 48]} />
        <meshStandardMaterial color="#c98486" roughness={0.7} />
      </mesh>
      <mesh rotation={[1.2, 0.1, -0.9]}>
        <torusGeometry args={[1.01, 0.03, 8, 48]} />
        <meshStandardMaterial color="#d89698" roughness={0.7} />
      </mesh>
      <mesh rotation={[-0.1, -1.1, 0.5]}>
        <torusGeometry args={[1.01, 0.03, 8, 48]} />
        <meshStandardMaterial color="#c98486" roughness={0.7} />
      </mesh>

      {/* Needle 1 (Stick through) */}
      <group rotation={[0.5, 0, Math.PI / 4]}>
        {/* Shaft */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 3, 16]} />
          <meshStandardMaterial color="#e5e5e5" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Knob */}
        <mesh position={[0, 1.5, 0]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color="#b07e59" roughness={0.5} />
        </mesh>
      </group>

      {/* Needle 2 (Stick through) */}
      <group rotation={[-0.3, 0.2, -Math.PI / 5]}>
        {/* Shaft */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.02, 0.02, 2.8, 16]} />
          <meshStandardMaterial color="#e5e5e5" metalness={0.8} roughness={0.2} />
        </mesh>
        {/* Knob */}
        <mesh position={[0, 1.4, 0]}>
          <sphereGeometry args={[0.08, 16, 16]} />
          <meshStandardMaterial color="#b07e59" roughness={0.5} />
        </mesh>
      </group>

      {/* Jewelry - Floating Beads/Rings around Yarn */}
      {/* Golden Ring */}
      <mesh position={[1.4, 0.8, -0.5]} rotation={[0.5, 0.2, 0.9]}>
        <torusGeometry args={[0.25, 0.04, 12, 24]} />
        <meshStandardMaterial color="#D4AF37" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Silver Ring */}
      <mesh position={[-1.3, -0.7, 0.6]} rotation={[-0.8, 0.5, -0.3]}>
        <torusGeometry args={[0.2, 0.03, 12, 24]} />
        <meshStandardMaterial color="#C0C0C0" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Pearl Bead 1 */}
      <mesh position={[1.2, -0.9, -0.8]}>
        <sphereGeometry args={[0.09, 16, 16]} />
        <meshStandardMaterial color="#F0EAD6" roughness={0.1} metalness={0.3} />
      </mesh>

      {/* Turquoise Bead 2 */}
      <mesh position={[-1.1, 0.9, -0.7]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color="#40E0D0" roughness={0.3} />
      </mesh>

      {/* Rose Quartz Bead 3 */}
      <mesh position={[0.2, -1.4, 0.5]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshStandardMaterial color="#F7C8DA" roughness={0.4} />
      </mesh>
    </group>
  );
}

export default function Hero3D() {
  const { isMobile } = useMobileDetect();
  const scale = isMobile ? 1.1 : 1.5;

  return (
    <div className="w-full h-full absolute inset-0 z-0 pointer-events-none">
      <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
        <ambientLight intensity={1.0} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} />
        <pointLight position={[-5, 5, -5]} intensity={0.5} />
        
        <Float speed={1.5} rotationIntensity={0.6} floatIntensity={0.6}>
          <group scale={scale}>
            <YarnAndNeedles />
          </group>
        </Float>

        <OrbitControls enableZoom={false} autoRotate autoRotateSpeed={0.6} />
      </Canvas>
    </div>
  );
}
