"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import styles from "./AdminShell.module.css";

interface AdminShellProps {
  username: string;
  promptPath: string;
  title: string;
  children: ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Messages" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/journey", label: "Journey" },
  { href: "/admin/tech-stack", label: "Tech Stack" },
] as const;

export function AdminShell({ username, promptPath, title, children }: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/logout", { method: "POST" });
      router.push("/admin/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brandGroup}>
          <span className={styles.prompt}>
            {promptPath} — signed in as {username}
          </span>
          <h1 className={styles.title}>{title}</h1>
        </div>
        <div className={styles.headerActions}>
          <Link href="/" className={styles.homeLink}>
            View Portfolio
          </Link>
          <button
            type="button"
            className={styles.logoutButton}
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? "Signing out..." : "Logout"}
          </button>
        </div>
      </header>

      <nav className={styles.nav} aria-label="Admin sections">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`${styles.navLink} ${isActive ? styles.navLinkActive : ""}`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      {children}
    </main>
  );
}
