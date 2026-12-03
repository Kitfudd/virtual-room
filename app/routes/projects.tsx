import type { Route } from "./+types/projects";

export function meta(): Route.MetaDescriptors {
  return [
    { title: "Projects · Kitfud" },
    {
      name: "description",
      content:
        "Selected projects with descriptions of what each one does, the tools used, and the results.",
    },
  ];
}

export default function Projects() {
  return (
    <>
      <h1>Projects</h1>
      <p>This section is under construction.</p>
    </>
  );
}
