"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  Float,
  Lightformer,
  MeshTransmissionMaterial,
} from "@react-three/drei";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";

// Las 3 formas de la S, copiadas de icon-sciox.svg
const S_SVG = `<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg">
<path d="M22 0H190L155 35H22C10 35 0 27 0 17.5C0 8 10 0 22 0Z"/>
<path d="M0 45H70L200 92V114H130L0 67V45Z"/>
<path d="M10 160L45 125H178C190 125 200 133 200 142.5C200 152 190 160 178 160H10Z"/>
</svg>`;

// Lo que el vidrio "ve" detrás: verde oscuro apagado → tono tenue
const GLASS_BACKGROUND = new THREE.Color("#0D241A");

function SShape() {
  const group = useRef<THREE.Group>(null);
  const mouse = useRef({ x: 0, y: 0 });

  // ¿Pantalla vertical (celular)? aspect = ancho / alto
  const aspect = useThree((state) => state.viewport.aspect);
  const isMobile = aspect < 1;

  const geometry = useMemo(() => {
    const { paths } = new SVGLoader().parse(S_SVG);
    const shapes = paths.flatMap((path) => SVGLoader.createShapes(path));
    const geo = new THREE.ExtrudeGeometry(shapes, {
      depth: 40,
      bevelEnabled: true,
      bevelThickness: 8,
      bevelSize: 6,
      bevelSegments: 12,
      curveSegments: 32,
    });
    geo.center();
    return geo;
  }, []);

  useEffect(() => {
    const handleMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  useFrame(() => {
    if (!group.current) return;
    const { x, y } = mouse.current;
    // En celular: casi de frente (se ve como emblema). En escritorio: ladeada
    const baseY = isMobile ? -0.2 : -0.35;
    const targetY = baseY + x * 0.15;
    const targetX = 0.1 - y * 0.08;
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, targetY, 0.04);
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, targetX, 0.04);
  });

  // Celular: centrada, arriba y pequeña. Escritorio: gigante a la derecha
  const position: [number, number, number] = isMobile ? [0, 1.4, 0] : [3.4, -0.35, 0];
  const s = isMobile ? 0.01 : 0.026;

  return (
    <group ref={group} position={position}>
      <mesh geometry={geometry} scale={[s, -s, s]}>
        <MeshTransmissionMaterial
          color="#B5E8CC"
          thickness={2}
          roughness={0.08}
          transmission={1}
          ior={1.5}
          chromaticAberration={0.05}
          anisotropicBlur={0.1}
          distortion={0.1}
          clearcoat={1}
          clearcoatRoughness={0}
          envMapIntensity={1.2}
          background={GLASS_BACKGROUND}
          backside
        />
      </mesh>
    </group>
  );
}

export default function GlassS() {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  // Pausa el 3D cuando el Hero no está en pantalla (ahorra batería y temperatura)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0">
      <Canvas
        frameloop={visible ? "always" : "never"}
        camera={{ position: [0, 0, 8], fov: 35 }}
        dpr={[1, 1.5]}
        gl={{ alpha: true }}
      >
        <ambientLight intensity={0.3} />
        <directionalLight position={[3, 3, 5]} intensity={1.2} />
        <pointLight position={[2, -2, 3]} color="#39FF88" intensity={3} />

        <Float speed={1} rotationIntensity={0.1} floatIntensity={0.3}>
          <SShape />
        </Float>

        <Environment resolution={256}>
          <Lightformer form="rect" intensity={2} color="white" position={[0, 0, 8]} scale={[6, 1.2, 1]} />
          <Lightformer form="rect" intensity={1.5} color="white" position={[0, 4, 2]} scale={[8, 0.4, 1]} />
          <Lightformer form="rect" intensity={1} color="white" position={[-5, 0, 2]} scale={[0.4, 8, 1]} />
          <Lightformer form="rect" intensity={0.8} color="#39FF88" position={[5, 0, 1]} scale={[2, 8, 1]} />
        </Environment>
      </Canvas>
    </div>
  );
}