import type { Route } from "./+types/lab";

export function meta(): Route.MetaDescriptors {
  return [
    { title: "Lab · Kitfud" },
    {
      name: "description",
      content: "Interactive technical art shader and rendering demos.",
    },
  ];
}

export default function Lab() {
  return (
    <>
      <h1>Lab</h1>
      <p>This section is under construction.</p>
    </>
  );
}
