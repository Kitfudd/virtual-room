import type { Route } from "./+types/resume";

export function meta(): Route.MetaDescriptors {
  return [
    { title: "Resume · Kitfud" },
    {
      name: "description",
      content: "Viewable resume to read online or download as a PDF.",
    },
  ];
}

export default function Resume() {
  return (
    <>
      <h1>Resume</h1>
      <p>This section is under construction.</p>
    </>
  );
}
