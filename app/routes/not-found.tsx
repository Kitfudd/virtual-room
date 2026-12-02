import { Link } from "react-router";

import type { Route } from "./+types/not-found";

export function meta(): Route.MetaDescriptors {
  return [
    { title: "Page not found · Kitfud" },
    { name: "description", content: "There's no page at this address." },
    { name: "robots", content: "noindex" },
  ];
}

export default function NotFound() {
  return (
    <>
      <h1>Page not found</h1>
      <p>
        There's nothing at this address. Go back to the{" "}
        <Link to="/">home page</Link>.
      </p>
    </>
  );
}
