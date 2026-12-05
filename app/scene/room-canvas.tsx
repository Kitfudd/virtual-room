import { Canvas } from "@react-three/fiber";

import { HelloCube } from "./hello-cube";
import { isometricCameraPosition } from "./isometric-camera";

const cameraDistance = 20; // fit between camera's near and far planes
const zoom = 100; // pixels per meter
const maxPixelRatio = 2; // 2 device pixels per CSS pixel max to prevent high-DPI screens from rendering at full resolution

// Loaded only through React.lazy, which needs component as default export
export default function RoomCanvas() {
  return (
    <Canvas
      orthographic
      camera={{ position: isometricCameraPosition(cameraDistance), zoom }}
      dpr={[1, maxPixelRatio]}
      role="img"
      aria-label="A multicolored cube placeholder in an isometric view for the first test of the 3D room"
    >
      <HelloCube />
    </Canvas>
  );
}
