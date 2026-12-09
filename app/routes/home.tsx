import { Link } from "react-router";
import type { Mesh } from "three";

import type { Route } from "./+types/home";

export function meta(): Route.MetaDescriptors {
  return [
    { title: "Kitfud" },
    {
      name: "description",
      content:
        "My personal website, built as an interactive isometric 3D room.",
    },
  ];
}

export default function Home() {
  return (
    <>
      <h1>Kitfud</h1>
      <p>This site is currently under construction.</p>
      <p>
        <Link to="/room">Preview the work-in-progress 3D room</Link>.
      </p>
    </>
  );
}
