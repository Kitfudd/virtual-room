import { Canvas } from "@react-three/fiber";

import { HelloCube } from "./hello-cube";
import { isometricCameraPosition } from "./isometric-camera";
import { usePrefersReducedMotion } from "./use-prefers-reduced-motion";

const cameraDistance = 20; // fit between camera's near and far planes
const zoom = 100; // pixels per meter
const maxPixelRatio = 2; // 2 device pixels per CSS pixel max to prevent high-DPI screens from rendering at full resolution
const rotationSpeed = 0.6; // radians per second (~1 turn / 10 s)

// Loaded only through React.lazy, which needs component as default export
export default function RoomCanvas() {
  const reducedMotion = usePrefersReducedMotion();

  // Only draw when something changes in the frame
  const frameloop = reducedMotion ? "demand" : "always";

  return (
    <Canvas
      orthographic
      camera={{ position: isometricCameraPosition(cameraDistance), zoom }}
      dpr={[1, maxPixelRatio]}
      frameloop={frameloop}
      role="img"
      aria-label="A multicolored cube placeholder in an isometric view for the first test of the 3D room"
    >
      <HelloCube rotationSpeed={reducedMotion ? 0 : rotationSpeed} />
    </Canvas>
  );
}
