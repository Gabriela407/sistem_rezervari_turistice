
import { useState, useEffect } from "react";
import { Outlet, NavLink } from "react-router-dom";
import styles from "./Layout.module.css";

export default function Layout() {
  const [darkTheme, setDarkTheme] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      darkTheme ? "dark" : "light"
    );
  }, [darkTheme]);

  return (
    <div className={`app-wrapper ${darkTheme ? "dark-theme" : ""}`}>
      <header className={styles.siteHeader}>
        <NavLink to="/rezervari" className={styles.brand}>
          <span className={styles.brandIcon}>✈️</span>
          <span>Planner Vacanțe</span>
        </NavLink>

        <nav className={styles.nav} data-testid="nav">
          <NavLink
            to="/rezervari"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`
            }
          >
            🌍 Destinații
          </NavLink>

          <NavLink
            to="/calendar"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`
            }
          >
            📅 Calendar
          </NavLink>

          <NavLink
            to="/harta"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`
            }
          >
            🗺️ Hartă
          </NavLink>

          <NavLink
            to="/wishlist"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`
            }
          >
            ❤️ Wishlist
          </NavLink>

          <NavLink
            to="/despre"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`
            }
          >
            ℹ️ Despre
          </NavLink>
        </nav>

        <button
          type="button"
          className={styles.themeButton}
          onClick={() => setDarkTheme((prev) => !prev)}
          data-testid="theme-toggle"
        >
          {darkTheme ? "☀️ Luminos" : "🌙 Întunecat"}
        </button>
      </header>

      <main className={styles.mainContent}>
        <Outlet />
      </main>

      <footer className="app-footer">
        <p>
          © {new Date().getFullYear()} Planner Vacanțe ·
          Planifică-ți următoarea aventură ✨
        </p>
      </footer>
    </div>
  );
}
