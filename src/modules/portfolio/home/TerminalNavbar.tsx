"use client";

import { useState } from "react";
import styles from "./TerminalNavbar.module.css";

const NAV_ITEMS = [
  { href: "#journey", label: "./journey" },
  { href: "#tech-stack", label: "./stack" },
  { href: "#projects", label: "./projects" },
  { href: "#contact", label: "./contact" },
] as const;

export function TerminalNavbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <div className={styles.brandGroup}>
          <a className={styles.brand} href="#intro" onClick={() => setMenuOpen(false)}>
            <span className={styles.prompt}>~$</span>
            <span>luan</span>
          </a>
          <span className={styles.status} title="Sẵn sàng cho cơ hội mới">
            <span className={styles.statusDot} aria-hidden="true" />
            <span>available</span>
          </span>
        </div>

        <button
          type="button"
          className={styles.menuButton}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          aria-label={menuOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? "[×]" : "[≡]"}
        </button>

        <nav
          id="primary-navigation"
          aria-label="Điều hướng chính"
          className={`${styles.nav} ${menuOpen ? styles.navOpen : ""}`}
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              className={styles.navLink}
              href={item.href}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}
