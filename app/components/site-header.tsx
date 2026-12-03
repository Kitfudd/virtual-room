import { NavLink } from "react-router";

import styles from "./site-header.module.css";

// Section links in order (site name will link to home, so not included)
const sections = [
  { to: "/projects", label: "Projects" },
  { to: "/resume", label: "Resume" },
  { to: "/devlog", label: "Devlog" },
  { to: "/photos", label: "Photos" },
  { to: "/about", label: "About" },
  { to: "/lab", label: "Lab" },
  { to: "/log", label: "Log" },
] as const;

export function SiteHeader() {
  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Main">
        <NavLink className={styles.siteName} to="/">
          Kitfud
        </NavLink>
        <ul className={styles.list}>
          {sections.map(({ to, label }) => (
            <li key={to}>
              <NavLink className={styles.link} to={to}>
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
