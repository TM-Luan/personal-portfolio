"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import styles from "./AdminShell.module.css";

interface AdminShellProps {
  username: string;
  promptPath: string;
  title: string;
  headerAction?: ReactNode;
  children: ReactNode;
}

const NAV_ITEMS = [
  { href: "/admin", label: "Messages", icon: "inbox" },
  { href: "/admin/projects", label: "Projects", icon: "folder" },
  { href: "/admin/journey", label: "Journey", icon: "timeline" },
  { href: "/admin/tech-stack", label: "Tech Stack", icon: "layers" },
] as const;

function NavIcon({ name }: { name: (typeof NAV_ITEMS)[number]["icon"] }) {
  switch (name) {
    case "inbox":
      return (
        <svg className={styles.navIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 4h16v16H4z" rx="2" />
          <path d="m4 13 4 3h8l4-3" />
        </svg>
      );
    case "folder":
      return (
        <svg className={styles.navIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        </svg>
      );
    case "timeline":
      return (
        <svg className={styles.navIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="6" cy="6" r="2" />
          <circle cx="6" cy="12" r="2" />
          <circle cx="6" cy="18" r="2" />
          <path d="M11 6h9M11 12h9M11 18h9" />
        </svg>
      );
    case "layers":
      return (
        <svg className={styles.navIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m12 3 9 4.5-9 4.5-9-4.5z" />
          <path d="m3 12 9 4.5 9-4.5" />
          <path d="m3 16.5 9 4.5 9-4.5" />
        </svg>
      );
  }
}

export function AdminShell({
  username,
  promptPath,
  title,
  headerAction,
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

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
    <div className={styles.shell}>
      {mobileOpen ? (
        <div
          className={styles.sidebarBackdrop}
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      <aside className={`${styles.sidebar} ${mobileOpen ? styles.sidebarOpen : ""}`}>
        <div className={styles.sidebarTop}>
          <div className={styles.brandBox}>
            <div className={styles.brandMeta}>
              <span className={styles.brandTitle}>~/admin</span>
              <span className={styles.brandUser}>signed in as {username}</span>
            </div>
            <button
              type="button"
              className={styles.closeMobileButton}
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation"
            >
              ✕
            </button>
          </div>

          <nav className={styles.nav} aria-label="Admin sections">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`${styles.navLink} ${isActive ? styles.navLinkActive : ""}`}
                >
                  <NavIcon name={item.icon} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className={styles.sidebarFooter}>
          <Link href="/" className={styles.homeLink}>
            View Portfolio ↗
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
      </aside>

      <div className={styles.mainWrap}>
        <header className={styles.topBar}>
          <div className={styles.topBarLeft}>
            <button
              type="button"
              className={styles.menuButton}
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              ☰
            </button>
            <div className={styles.headingGroup}>
              <span className={styles.prompt}>{promptPath}</span>
              <h1 className={styles.title}>{title}</h1>
            </div>
          </div>
          {headerAction ? <div className={styles.topBarAction}>{headerAction}</div> : null}
        </header>

        <main className={styles.content}>{children}</main>
      </div>
    </div>
  );
}
