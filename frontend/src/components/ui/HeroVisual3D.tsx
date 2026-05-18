"use client";

import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, PresentationControls, ContactShadows, Environment } from "@react-three/drei";
import * as THREE from "three";

// The 3D Medical Cross Object
function MedicalCross() {
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  // useFrame allows us to run code on every render frame
  useFrame((state, delta) => {
    if (meshRef.current) {
      // Auto-rotation
      meshRef.current.rotation.y += delta * 0.5;
      meshRef.current.rotation.z += delta * 0.2;

      // Smoothly interpolate scale based on hover state
      const targetScale = hovered ? 1.2 : 1;
      meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
    }
  });

  return (
    <group 
      ref={meshRef} 
      onPointerOver={() => setHovered(true)} 
      onPointerOut={() => setHovered(false)}
    >
      {/* We build a 3D Cross using two intersecting rounded box geometries */}
      <mesh castShadow receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[1, 3.5, 1]} />
        <meshStandardMaterial 
          color={hovered ? "#0ea5e9" : "#3b82f6"} // Transitions to lighter blue on hover
          roughness={0.2} 
          metalness={0.8}
          envMapIntensity={2}
        />
      </mesh>
      <mesh castShadow receiveShadow position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[1, 3.5, 1]} />
        <meshStandardMaterial 
          color={hovered ? "#0ea5e9" : "#3b82f6"} 
          roughness={0.2} 
          metalness={0.8}
          envMapIntensity={2}
        />
      </mesh>
    </group>
  );
}

export default function HeroVisual3D() {
  return (
    <div className="w-full h-full min-h-[400px] lg:min-h-[600px] relative">
      <Canvas 
        shadows={{ type: THREE.PCFShadowMap }} 
        camera={{ position: [0, 0, 8], fov: 45 }}
        dpr={[1, 2]}
      >
        {/* Lights */}
        <ambientLight intensity={0.5} />
        <directionalLight 
          position={[10, 10, 10]} 
          intensity={1.5} 
          castShadow 
          shadow-mapSize={[1024, 1024]}
        />
        <spotLight position={[-10, -10, -10]} intensity={0.5} color="#0ea5e9" />

        {/* Environment map for realistic reflections */}
        <Environment preset="city" />

        {/* Interaction Controls */}
        <PresentationControls 
          global 
          config={{ mass: 2, tension: 500 }} 
          snap={{ mass: 4, tension: 1500 }} 
          rotation={[0, 0.3, 0]} 
          polar={[-Math.PI / 3, Math.PI / 3]} 
          azimuth={[-Math.PI / 1.4, Math.PI / 2]}
        >
          {/* Float makes the object hover up and down smoothly */}
          <Float speed={2} rotationIntensity={1.5} floatIntensity={2}>
            <MedicalCross />
          </Float>
        </PresentationControls>

        {/* Soft shadow directly underneath */}
        <ContactShadows position={[0, -3.5, 0]} opacity={0.4} scale={20} blur={2} far={4} />
      </Canvas>
    </div>
  );
}
