import type { Route } from "./+types/room";

export function meta(): Route.MetaDescriptors {
  return [
    { title: "Room · Kitfud" },
    {
      name: "description",
      content: "A preview of the interactive isometric 3D room.",
    },
  ];
}

export default function Room() {
  return (
    <>
      <h1>Room</h1>
      <p>A first test of the 3D room viewed through an isometric camera.</p>
    </>
  );
}
