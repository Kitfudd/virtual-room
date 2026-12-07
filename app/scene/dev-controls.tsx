import { useThree } from "@react-three/fiber";
import { useControls } from "leva";

interface DevControlsProps {
  initialRotationSpeed: number;
  initialZoom: number;
  onRotationSpeedChange: (rotationSpeed: number) => void;
}

// A leva panel for tuning the scene while it runs using onChange so that dragging a slider doesn't re-render this component
export default function DevControls({
  initialRotationSpeed,
  initialZoom,
  onRotationSpeedChange,
}: DevControlsProps) {
  const get = useThree((state) => state.get);

  useControls("Room", {
    rotationSpeed: {
      label: "rotation (rad/s)",
      value: initialRotationSpeed,
      min: 0,
      max: 3,
      step: 0.05,
      onChange: onRotationSpeedChange,
    },
    zoom: {
      label: "zoom (px/m)",
      value: initialZoom,
      min: 25,
      max: 400,
      step: 5,
      onChange: (zoom: number) => {
        const { camera, invalidate } = get();
        camera.zoom = zoom;
        camera.updateProjectionMatrix();
        // Draws a frame even when the canvas only renders on demand
        invalidate();
      },
    },
  });

  return null;
}
