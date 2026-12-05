import { Suspense, useSyncExternalStore } from "react";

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

// Fixed-size box for the room canvas, so page doesn't move while loading.
// The canvas is left out of the prerendered HTML and loads only in the browser.
export function RoomStage({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();

  return (
    <div className={styles.stage}>
      {hydrated && (
        <Suspense
          fallback={<p className={styles.message}>Loading the room...</p>}
        >
          {children}
        </Suspense>
      )}
    </div>
  );
}
