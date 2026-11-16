
import { NavLink, Outlet } from "react-router-dom";
import styles from "./Layout.module.css";

export default function Layout() {
  return (
    <div className={styles.layout}>
      <nav className={styles.nav} data-testid="nav">
        <NavLink
          to="/rezervari"
          className={({ isActive }) =>
            isActive ? styles.active : styles.link
          }
          end
        >
          ✈️ Rezervări
        </NavLink>

        <NavLink
          to="/despre"
          className={({ isActive }) =>
            isActive ? styles.active : styles.link
          }
        >
          ℹ️ Despre
        </NavLink>
      </nav>

      <div className={styles.content}>
        <Outlet />
      </div>

      <footer className={styles.footer}>
        Sistem rezervări turistice - 2026
      </footer>
    </div>
  );
}
