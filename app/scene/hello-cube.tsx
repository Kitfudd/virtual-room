import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Mesh } from "three";

// Placeholder cube at the center of the room (length = one meter) rotating at rotationSpeed rad/s
export function HelloCube({ rotationSpeed }: { rotationSpeed: number }) {
  const mesh = useRef<Mesh>(null);

  // Runs before every frame, where delta is seconds since last one so the speed is the same at any frame rate
  useFrame((_state, delta) => {
    if (mesh.current) mesh.current.rotation.y += rotationSpeed * delta;
  });

  return (
    <mesh ref={mesh}>
      <boxGeometry />
      <meshNormalMaterial />
    </mesh>
  );
}
