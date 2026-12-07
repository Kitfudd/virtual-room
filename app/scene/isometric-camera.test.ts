import { describe, expect, it } from "vitest";

import {
  isometricCameraPosition,
  isometricPitch,
  isometricYaw,
} from "./isometric-camera";

const toDegrees = (radians: number) => (radians * 180) / Math.PI;

describe("isometric camera", () => {
  it("turns 45 degrees around the vertical axis and tilts down about 35.264 degrees", () => {
    expect(toDegrees(isometricYaw)).toBeCloseTo(45, 10);
    expect(toDegrees(isometricPitch)).toBeCloseTo(35.264, 3);
  });

  it("sits at the given distance from the origin", () => {
    expect(Math.hypot(...isometricCameraPosition(10))).toBeCloseTo(10, 10);
  });

  it("places the camera at the yaw and pitch", () => {
    const [x, y, z] = isometricCameraPosition(10);

    expect(Math.atan2(x, z)).toBeCloseTo(isometricYaw, 10);
    expect(Math.atan2(y, Math.hypot(x, z))).toBeCloseTo(isometricPitch, 10);
  });

  it("draws the x, y and z axes at the same length on screen", () => {
    const position = isometricCameraPosition(1);
    const length = Math.hypot(...position);

    // An axis's length on screen is its part across the view direction
    for (const component of position) {
      const direction = component / length;
      expect(Math.sqrt(1 - direction ** 2)).toBeCloseTo(Math.sqrt(2 / 3), 10);
    }
  });
});
