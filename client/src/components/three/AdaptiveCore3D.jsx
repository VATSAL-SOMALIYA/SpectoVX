import React, { Component, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Line, MeshTransmissionMaterial, Sparkles } from '@react-three/drei';
import * as THREE from 'three';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-full flex items-center justify-center relative overflow-hidden rounded-2xl bg-gradient-to-br from-violet-950/60 via-indigo-950/50 to-cyan-950/50 border border-violet-500/20">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-violet-500/40 to-cyan-400/40 blur-md animate-pulse" />
          <div className="absolute w-16 h-16 rounded-full border border-cyan-400/50 animate-spin" style={{ animationDuration: '9s' }} />
        </div>
      );
    }
    return this.props.children;
  }
}

function NeuralNetworkScene({ accentColor = '#8B5CF6', secondaryColor = '#22D3EE', adapting = false }) {
  const groupRef = useRef();
  const coreRef = useRef();
  const ringRef = useRef();

  const nodes = useMemo(() => {
    const pts = [];
    const count = 8;
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(-1 + (2 * i) / count);
      const theta = Math.sqrt(count * Math.PI) * phi;
      const r = 1.65;
      pts.push([
        r * Math.cos(theta) * Math.sin(phi),
        r * Math.sin(theta) * Math.sin(phi),
        r * Math.cos(phi),
      ]);
    }
    return pts;
  }, []);

  const connections = useMemo(() => {
    const lines = [];
    for (let i = 0; i < nodes.length; i++) {
      lines.push([[0, 0, 0], nodes[i]]);
      lines.push([nodes[i], nodes[(i + 1) % nodes.length]]);
    }
    return lines;
  }, [nodes]);

  useFrame((state, delta) => {
    const speed = adapting ? 1.8 : 0.32;
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * speed;
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.4) * 0.14;
    }
    if (coreRef.current) {
      coreRef.current.rotation.z -= delta * (adapting ? 2.2 : 0.45);
      const s = adapting ? 1.12 + Math.sin(state.clock.elapsedTime * 8) * 0.06 : 1 + Math.sin(state.clock.elapsedTime * 1.8) * 0.03;
      coreRef.current.scale.setScalar(s);
    }
    if (ringRef.current) {
      ringRef.current.rotation.x += delta * 0.4;
      ringRef.current.rotation.y -= delta * 0.25;
    }
  });

  return (
    <>
      <ambientLight intensity={0.65} />
      <pointLight position={[4, 4, 4]} intensity={2.2} color={secondaryColor} />
      <pointLight position={[-4, -3, 2]} intensity={1.8} color={accentColor} />

      <Sparkles count={36} scale={4.2} size={1.8} speed={adapting ? 1.6 : 0.4} color={secondaryColor} opacity={0.55} />

      <group ref={groupRef}>
        {/* Central AI Intelligence Core */}
        <Float speed={2} rotationIntensity={0.4} floatIntensity={0.35}>
          <mesh ref={coreRef}>
            <icosahedronGeometry args={[0.72, 1]} />
            <meshPhysicalMaterial
              color={accentColor}
              emissive={accentColor}
              emissiveIntensity={adapting ? 0.9 : 0.45}
              roughness={0.15}
              metalness={0.25}
              transmission={0.55}
              transparent
              opacity={0.92}
              wireframe={false}
            />
          </mesh>
          <mesh scale={1.18}>
            <icosahedronGeometry args={[0.72, 1]} />
            <meshBasicMaterial color={secondaryColor} wireframe transparent opacity={0.35} />
          </mesh>
        </Float>

        {/* Orbital Morph Ring */}
        <mesh ref={ringRef} rotation={[Math.PI / 3, 0.2, 0]}>
          <torusGeometry args={[1.25, 0.018, 12, 64]} />
          <meshBasicMaterial color={secondaryColor} transparent opacity={0.5} />
        </mesh>

        {/* Interconnected Glass Spheres & Neural Edges */}
        {nodes.map((pos, idx) => (
          <mesh key={idx} position={pos}>
            <sphereGeometry args={[0.14, 16, 16]} />
            <meshPhysicalMaterial
              color={idx % 2 === 0 ? secondaryColor : '#A78BFA'}
              emissive={idx % 2 === 0 ? secondaryColor : accentColor}
              emissiveIntensity={0.55}
              roughness={0.1}
              metalness={0.1}
              transparent
              opacity={0.88}
            />
          </mesh>
        ))}

        {connections.map((pts, idx) => (
          <Line
            key={idx}
            points={pts}
            color={idx % 2 === 0 ? accentColor : secondaryColor}
            lineWidth={1}
            transparent
            opacity={0.32}
          />
        ))}
      </group>
    </>
  );
}

export function AdaptiveCore3D({ intent = 'default_overview', adapting = false, className = '' }) {
  const palette = useMemo(() => {
    if (intent.includes('failed') || intent.includes('anomaly') || intent.includes('root_cause')) {
      return { accent: '#FB7185', secondary: '#A78BFA' };
    }
    if (intent.includes('revenue')) {
      return { accent: '#34D399', secondary: '#22D3EE' };
    }
    if (intent.includes('health')) {
      return { accent: '#22D3EE', secondary: '#3B82F6' };
    }
    if (intent.includes('pending')) {
      return { accent: '#FBBF24', secondary: '#8B5CF6' };
    }
    return { accent: '#8B5CF6', secondary: '#22D3EE' };
  }, [intent]);

  return (
    <div className={`relative w-full h-full ${className}`}>
      <WebGLErrorBoundary>
        <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 4.3], fov: 45 }} gl={{ alpha: true, antialias: true }}>
          <NeuralNetworkScene
            accentColor={palette.accent}
            secondaryColor={palette.secondary}
            adapting={adapting}
          />
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
