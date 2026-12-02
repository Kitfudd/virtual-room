import type { Route } from "./+types/devlog";

export function meta(): Route.MetaDescriptors {
  return [
    { title: "Devlog · Kitfud" },
    {
      name: "description",
      content:
        "Development log for tracking updates on my projects and this site.",
    },
  ];
}

export default function Devlog() {
  return (
    <>
      <h1>Devlog</h1>
      <p>This section is under construction.</p>
    </>
  );
}
