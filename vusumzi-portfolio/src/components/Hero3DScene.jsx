import { useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, OrbitControls, Stars, Torus } from "@react-three/drei";

function FloatingCore() {
  const coreRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (coreRef.current) {
      coreRef.current.rotation.y += dt * 0.35;
      coreRef.current.rotation.x = Math.sin(t * 0.4) * 0.25;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += dt * 0.2;
      ring1Ref.current.rotation.x = Math.PI / 2.4;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= dt * 0.15;
      ring2Ref.current.rotation.y += dt * 0.1;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.4} floatIntensity={0.9}>
      <group scale={1.15}>
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[1.25, 1]} />
          <MeshDistortMaterial
            color="#38bdf8"
            emissive="#0c4a6e"
            emissiveIntensity={0.45}
            roughness={0.18}
            metalness={0.8}
            distort={0.28}
            speed={2}
            wireframe={false}
          />
        </mesh>

        <mesh ref={ring1Ref}>
          <Torus args={[2.05, 0.025, 16, 100]}>
            <meshStandardMaterial color="#818cf8" emissive="#818cf8" emissiveIntensity={0.7} />
          </Torus>
        </mesh>

        <mesh ref={ring2Ref}>
          <Torus args={[2.45, 0.015, 16, 100]}>
            <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={0.5} />
          </Torus>
        </mesh>
      </group>
    </Float>
  );
}

export default function Hero3DScene() {
  const [contextLost, setContextLost] = useState(false);

  if (contextLost) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center">
        <span className="font-mono text-xs text-sky-400">&lt;VM /&gt;</span>
        <p className="text-sm font-medium text-zinc-200">WebGL context paused</p>
        <button
          type="button"
          onClick={() => setContextLost(false)}
          className="rounded-lg border border-white/15 bg-white/10 px-3 py-1.5 text-xs text-white transition hover:bg-white/20"
        >
          Reload 3D Scene
        </button>
      </div>
    );
  }

  return (
    <div className="h-full w-full">
      <Canvas
        camera={{ position: [0, 0, 6.2], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          const dom = gl.domElement;
          const onLost = (e) => {
            e.preventDefault();
            setContextLost(true);
          };
          const onRestored = () => setContextLost(false);
          dom.addEventListener("webglcontextlost", onLost, false);
          dom.addEventListener("webglcontextrestored", onRestored, false);
        }}
      >
        <ambientLight intensity={0.45} />
        <directionalLight position={[5, 5, 5]} intensity={1.8} color="#38bdf8" />
        <pointLight position={[-5, -3, -2]} intensity={1.4} color="#818cf8" />
        <Stars radius={60} depth={40} count={1600} factor={3} saturation={0} fade speed={1} />
        <FloatingCore />
        <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
      </Canvas>
    </div>
  );
}