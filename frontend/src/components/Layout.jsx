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
      <div className="top-bar">
        <button
          type="button"
          className="theme-toggle-btn"
          onClick={() => setDarkTheme((prev) => !prev)}
          data-testid="theme-toggle"
        >
          {darkTheme ? "☀️ Mod Luminos" : "🌙 Mod Întunecat"}
        </button>
      </div>

      <header className="app-header">
        <h1 className="main-title">✈️ Planner Vacanțe</h1>
        <p className="subtitle">
          Gestionează ușor destinațiile, bugetul și starea plăților
        </p>

        <nav className={styles.nav}>
          <NavLink
            to="/rezervari"
            className={({ isActive }) =>
              `${styles.navLink} ${isActive ? styles.navLinkActive : ""}`
            }
          >
            📋 Rezervări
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
      </header>

      <main className={styles.mainContent}>
        <Outlet />
      </main>

      <footer className="app-footer">
        <p>© {new Date().getFullYear()} Planner Vacanțe • Aplicație React</p>
      </footer>
    </div>
  );
}