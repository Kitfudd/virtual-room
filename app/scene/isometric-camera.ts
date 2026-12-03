// Isometric view shares the same angles used for the Blender camera, so baked
// lighting lines up with what the browser renders.

// Turn around the vertical axis, so both back walls face the camera equally
export const isometricYaw = Math.PI / 4;

// Tilt down along a cube's body diagonal: atan(1/√2) ≈ 35.264°
export const isometricPitch = Math.atan(1 / Math.SQRT2);

export type Vec3 = [x: number, y: number, z: number];

// Where a camera looking at the origin sits, `distance` away along the isometric
// direction. With an orthographic camera the distance only has to keep the scene
// between the near and far planes; zoom sets the size on screen.
export function isometricCameraPosition(distance: number): Vec3 {
  const horizontal = distance * Math.cos(isometricPitch);

  return [
    horizontal * Math.sin(isometricYaw),
    distance * Math.sin(isometricPitch),
    horizontal * Math.cos(isometricYaw),
  ];
}
