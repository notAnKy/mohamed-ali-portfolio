"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { CatmullRomCurve3, Group, Vector3 } from "three";

function FloatingWorld({ reactive }: { reactive: boolean }) {
  const world = useRef<Group>(null);
  const { pointer, invalidate } = useThree();

  useFrame((_, delta) => {
    if (!world.current || !reactive) return;
    const targetY = pointer.x * 0.13;
    const targetX = -pointer.y * 0.08;
    const blend = Math.min(1, delta * 2.6);
    world.current.rotation.y += (targetY - world.current.rotation.y) * blend;
    world.current.rotation.x += (targetX - world.current.rotation.x) * blend;
    if (Math.abs(targetY - world.current.rotation.y) > 0.001 || Math.abs(targetX - world.current.rotation.x) > 0.001) invalidate();
  });

  const route = useMemo(() => {
    const curve = new CatmullRomCurve3([
      new Vector3(-3.4, -0.48, 0.2), new Vector3(-2.3, -0.08, 0.9),
      new Vector3(-0.8, 0.16, 1.4), new Vector3(0.2, -0.05, 1.6),
      new Vector3(1.6, 0.12, 0.8), new Vector3(3.1, 0.52, -0.1),
    ]);
    return curve;
  }, []);

  return <group ref={world} onPointerMove={(event) => { event.stopPropagation(); invalidate(); }} rotation={[0.02, -0.1, 0]}>
    {/* One broken world, held together by the route between its working stations. */}
    <mesh position={[0, -0.53, 0]} rotation={[0.04, 0.12, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[2.42, 1.78, 0.72, 9, 1]} />
      <meshStandardMaterial color="#242731" roughness={0.88} flatShading />
    </mesh>
    <mesh position={[0, -0.15, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[2.4, 2.4, 0.08, 9, 1]} />
      <meshStandardMaterial color="#595b68" roughness={0.82} flatShading />
    </mesh>
    <mesh position={[-1.8, -0.53, -0.28]} rotation={[0.3, 0.3, 0.2]}>
      <dodecahedronGeometry args={[0.5, 0]} /><meshStandardMaterial color="#282c3b" flatShading />
    </mesh>
    <mesh position={[1.88, -0.54, 0.2]} rotation={[0.2, 0.7, 0.1]}>
      <octahedronGeometry args={[0.58]} /><meshStandardMaterial color="#282c3b" flatShading />
    </mesh>
    <mesh position={[-0.75, -0.56, 0.4]} rotation={[0.1, 0.4, 0.15]}>
      <dodecahedronGeometry args={[0.43, 0]} /><meshStandardMaterial color="#333746" flatShading />
    </mesh>

    <mesh position={[0, 0.34, -0.65]} castShadow>
      <boxGeometry args={[1.15, 0.83, 0.12]} /><meshStandardMaterial color="#181a22" metalness={0.3} roughness={0.4} />
    </mesh>
    <mesh position={[0, 0.34, -0.58]}>
      <planeGeometry args={[1.03, 0.7]} /><meshStandardMaterial color="#0c111a" emissive="#172942" emissiveIntensity={1.1} />
    </mesh>
    {[-0.14, 0.02, 0.18].map((line, index) => <mesh key={line} position={[-0.16 + index * 0.04, 0.52 + line, -0.568]}>
      <planeGeometry args={[0.42 + (index % 2) * 0.22, 0.025]} />
      <meshBasicMaterial color={index === 1 ? "#ff5a3d" : "#a7de68"} />
    </mesh>)}
    <mesh position={[0, -0.12, -0.64]}><boxGeometry args={[0.15, 0.35, 0.14]} /><meshStandardMaterial color="#777783" /></mesh>
    <mesh position={[0, -0.28, -0.51]}><boxGeometry args={[0.62, 0.07, 0.36]} /><meshStandardMaterial color="#72737e" metalness={0.25} /></mesh>

    {/* Camera / scanner station. */}
    <group position={[-1.33, 0.02, 0.45]} rotation={[Math.PI / 2, 0, -0.14]}>
      <mesh castShadow><cylinderGeometry args={[0.3, 0.36, 0.5, 20]} /><meshStandardMaterial color="#3e424d" metalness={0.55} roughness={0.3} /></mesh>
      <mesh position={[0, 0, 0.27]}><torusGeometry args={[0.23, 0.035, 7, 24]} /><meshStandardMaterial color="#ff5a3d" emissive="#6c2015" /></mesh>
      <mesh position={[0, 0, 0.275]}><circleGeometry args={[0.16, 24]} /><meshStandardMaterial color="#182134" metalness={0.6} /></mesh>
    </group>

    {/* Controller station. */}
    <mesh position={[1.42, 0.04, 0.46]} rotation={[0.08, -0.12, -0.08]} castShadow>
      <dodecahedronGeometry args={[0.44, 1]} /><meshStandardMaterial color="#424653" metalness={0.4} roughness={0.4} />
    </mesh>
    <mesh position={[1.28, 0.25, 0.47]}><sphereGeometry args={[0.075, 14, 10]} /><meshBasicMaterial color="#a7de68" /></mesh>
    <mesh position={[1.55, 0.25, 0.47]}><sphereGeometry args={[0.075, 14, 10]} /><meshBasicMaterial color="#ff5a3d" /></mesh>
    <mesh position={[1.42, 0.24, 0.47]}><boxGeometry args={[0.22, 0.05, 0.05]} /><meshBasicMaterial color="#dad9d0" /></mesh>

    {/* Keyboard and tiny terminal keys. */}
    <mesh position={[0.05, -0.08, 0.56]} rotation={[-0.08, 0, 0]} castShadow>
      <boxGeometry args={[0.92, 0.07, 0.29]} /><meshStandardMaterial color="#333744" roughness={0.7} />
    </mesh>
    {[0, 1, 2, 3].map((index) => <mesh key={index} position={[-0.28 + index * 0.18, -0.035, 0.53]}>
      <boxGeometry args={[0.1, 0.014, 0.012]} /><meshBasicMaterial color={index === 2 ? "#ff5a3d" : "#dedbd1"} />
    </mesh>)}

    {/* AI beacons linked by a thin route. */}
    <mesh position={[-1.82, 1.16, -0.4]} rotation={[0.2, 0.4, 0.2]}>
      <octahedronGeometry args={[0.21]} /><meshStandardMaterial color="#a7de68" emissive="#334b12" emissiveIntensity={0.6} flatShading />
    </mesh>
    <mesh position={[1.98, 1.35, -0.6]} rotation={[0.4, 0.6, 0.2]}>
      <octahedronGeometry args={[0.15]} /><meshStandardMaterial color="#ff5a3d" emissive="#50160e" emissiveIntensity={0.6} flatShading />
    </mesh>
    <mesh position={[-0.82, 1.52, -0.8]} rotation={[0, 0, Math.PI / 4]}>
      <torusGeometry args={[0.16, 0.018, 6, 22]} /><meshStandardMaterial color="#e5e2d9" metalness={0.6} />
    </mesh>
    <mesh>
      <tubeGeometry args={[route, 70, 0.012, 4, false]} /><meshBasicMaterial color="#ff684b" transparent opacity={0.72} />
    </mesh>

    {/* A smaller satellite island gives the camera a second depth plane. */}
    <group position={[2.9, -0.75, -1.55]} rotation={[0.2, 0.1, 0.1]}>
      <mesh><cylinderGeometry args={[0.62, 0.42, 0.3, 7]} /><meshStandardMaterial color="#555965" flatShading /></mesh>
      <mesh position={[0, 0.2, 0]}><octahedronGeometry args={[0.22]} /><meshStandardMaterial color="#a7de68" flatShading /></mesh>
    </group>
    <group position={[-3.1, -0.82, -1.5]} rotation={[0.2, 0.25, 0.1]}>
      <mesh><cylinderGeometry args={[0.58, 0.38, 0.26, 7]} /><meshStandardMaterial color="#494d59" flatShading /></mesh>
      <mesh position={[0, 0.22, 0]}><torusGeometry args={[0.2, 0.05, 7, 18]} /><meshStandardMaterial color="#ff5a3d" /></mesh>
    </group>
  </group>;
}

export default function WorldScene({ reduceMotion }: { reduceMotion: boolean }) {
  return <Canvas
    aria-hidden="true"
    dpr={[1, 1.45]}
    camera={{ position: [0, 0.12, 8.2], fov: 37 }}
    gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
    frameloop="demand"
  >
    <color attach="background" args={["#171821"]} />
    <fog attach="fog" args={["#171821", 9, 21]} />
    <ambientLight intensity={1.15} />
    <directionalLight position={[3, 5, 4]} intensity={2.15} color="#fff0d6" />
    <pointLight position={[-3, 1, 1]} intensity={1.7} color="#ff5a3d" />
    <pointLight position={[2, 3, -2]} intensity={1.5} color="#a7de68" />
    <FloatingWorld reactive={!reduceMotion} />
  </Canvas>;
}
