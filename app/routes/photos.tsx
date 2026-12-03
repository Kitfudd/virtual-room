import type { Route } from "./+types/photos";

export function meta(): Route.MetaDescriptors {
  return [
    { title: "Photos · Kitfud" },
    {
      name: "description",
      content: "A collection of featured photo albums.",
    },
  ];
}

export default function Photos() {
  return (
    <>
      <h1>Photos</h1>
      <p>This section is under construction.</p>
    </>
  );
}
