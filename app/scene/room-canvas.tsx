import { Canvas } from "@react-three/fiber";
import { lazy, Suspense, useState } from "react";

import { HelloCube } from "./hello-cube";
import { isometricCameraPosition } from "./isometric-camera";
import { usePrefersReducedMotion } from "./use-prefers-reduced-motion";

const cameraDistance = 20; // fit between camera's near and far planes
const zoom = 100; // pixels per meter
const maxPixelRatio = 2; // 2 device pixels per CSS pixel max to prevent high-DPI screens from rendering at full resolution
const defaultRotationSpeed = 0.6; // radians per second (~1 turn / 10 s)

// When running production build, evaluates false so leva code is left out of bundle
const DevControls = import.meta.env.DEV
  ? lazy(() => import("./dev-controls"))
  : null;

// Loaded only through React.lazy, which needs component as default export
export default function RoomCanvas() {
  const reducedMotion = usePrefersReducedMotion();
  const [rotationSpeed, setRotationSpeed] = useState(defaultRotationSpeed);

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
      {DevControls && (
        // Uses its own boundary so loading panel doesn't suspend entire canvas
        <Suspense>
          <DevControls
            initialRotationSpeed={defaultRotationSpeed}
            initialZoom={zoom}
            onRotationSpeedChange={setRotationSpeed}
          />
        </Suspense>
      )}
    </Canvas>
  );
}
