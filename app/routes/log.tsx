import type { Route } from "./+types/log";

export function meta(): Route.MetaDescriptors {
  return [
    { title: "Reading and Movie Log · Kitfud" },
    {
      name: "description",
      content:
        "A running log of the books and movies I've been consuming in my free time.",
    },
  ];
}

export default function Log() {
  return (
    <>
      <h1>Reading and Movie Log</h1>
      <p>This section is under construction.</p>
    </>
  );
}
