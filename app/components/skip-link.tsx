import styles from "./skip-link.module.css";

// The first focusable element on every page that targets <main id="main"> rendered by the root Layout
export function SkipLink() {
  return (
    <a className={styles.skipLink} href="#main">
      Skip to main content
    </a>
  );
}
