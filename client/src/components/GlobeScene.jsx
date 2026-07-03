import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useMemo } from "react";
import * as THREE from "three";

function Globe() {
  const meshRef = useRef();
  const pointsRef = useRef();

  // Wireframe globe
  useFrame((_, delta) => {
    if (meshRef.current) meshRef.current.rotation.y += delta * 0.08;
    if (pointsRef.current) pointsRef.current.rotation.y += delta * 0.08;
  });

  // Scatter points on sphere surface
  const points = useMemo(() => {
    const pts = [];
    for (let i = 0; i < 120; i++) {
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = Math.random() * Math.PI * 2;
      const r = 1.55;
      pts.push(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi)
      );
    }
    return new Float32Array(pts);
  }, []);

  return (
    <>
      {/* wireframe sphere */}
      <mesh ref={meshRef}>
        <sphereGeometry args={[1.5, 32, 32]} />
        <meshBasicMaterial
          color="#00C853"
          wireframe
          transparent
          opacity={0.08}
        />
      </mesh>

      {/* outer glow ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.7, 0.003, 16, 100]} />
        <meshBasicMaterial color="#00C853" transparent opacity={0.3} />
      </mesh>

      {/* data points */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[points, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.04}
          color="#00C853"
          transparent
          opacity={0.9}
          sizeAttenuation
        />
      </points>

      {/* ambient + point lights for any reflective materials */}
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 5, 5]} intensity={1} color="#00C853" />
    </>
  );
}

export default function GlobeScene() {
  return (
    <div style={{ width: "100%", height: "100%", filter: "drop-shadow(0 0 40px rgba(0, 200, 83, 0.25))" }}>
      <Canvas
        camera={{ position: [0, 0, 4], fov: 45 }}
        style={{ width: "100%", height: "100%" }}
        gl={{ antialias: true, alpha: true }}
      >
        <Globe />
      </Canvas>
    </div>
  );
}
