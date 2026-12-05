import { lazy } from "react";
import {
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useMatch,
} from "react-router";

import type { Route } from "./+types/root";
import "./styles/global.css";
import { SkipLink } from "./components/skip-link";
import { SiteHeader } from "./components/site-header";
import { RoomStage } from "./components/room-stage";

// Its own chunk downloaded only when room shown
const RoomCanvas = lazy(() => import("./scene/room-canvas"));

export const links: Route.LinksFunction = () => [
  { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const isRoom = useMatch("/room") !== null;

  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <SkipLink />
        <SiteHeader />
        <main id="main" tabIndex={-1}>
          {children}
          {isRoom && (
            <RoomStage>
              <RoomCanvas />
            </RoomStage>
          )}
        </main>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  // Only shows stack in development
  const stack =
    import.meta.env.DEV && error instanceof Error ? error.stack : undefined;

  // Single generic message for all errors
  return (
    <>
      <h1>Something went wrong</h1>
      <p>
        This page couldn't be shown. Try reloading it, or go back to the{" "}
        <Link to="/">home page</Link>.
      </p>
      {stack && (
        <pre>
          <code>{stack}</code>
        </pre>
      )}
    </>
  );
}
