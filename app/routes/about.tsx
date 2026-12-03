import type { Route } from "./+types/about";

export function meta(): Route.MetaDescriptors {
  return [
    { title: "About · Kitfud" },
    {
      name: "description",
      content: "About me and how to get in contact.",
    },
  ];
}

export default function About() {
  return (
    <>
      <h1>About</h1>
      <p>This section is under construction.</p>
    </>
  );
}
