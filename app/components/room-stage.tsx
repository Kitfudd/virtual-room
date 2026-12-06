import { Component, Suspense, useSyncExternalStore } from "react";

import styles from "./room-stage.module.css";

// Nothing to subscribe to (value only changes once after hydration)
function subscribe() {
  return () => {};
}

// False while prerendering and hydrating, true in browser from then on
function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

interface SceneErrorBoundaryProps {
  fallback: React.ReactNode;
  children: React.ReactNode;
}

// Show fallback instead of children once anything inside throws (chunk failing to download, renderer failing to get WebGL, etc.)
class SceneErrorBoundary extends Component<
  SceneErrorBoundaryProps,
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

// Fixed-size box for the room canvas, so page doesn't move while loading.
// The canvas is left out of the prerendered HTML and loads only in the browser.
export function RoomStage({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();

  return (
    <div className={styles.stage}>
      {hydrated && (
        <SceneErrorBoundary
          fallback={
            <p className={styles.message}>
              The 3D room couldn't be shown here. Every section is still
              available from navigation above.
            </p>
          }
        >
          <Suspense
            fallback={<p className={styles.message}>Loading the room...</p>}
          >
            {children}
          </Suspense>
        </SceneErrorBoundary>
      )}
    </div>
  );
}
