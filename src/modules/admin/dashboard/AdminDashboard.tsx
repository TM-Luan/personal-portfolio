"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type {
  ContactMessageCounts,
  ContactMessageRecord,
  ContactStatus,
} from "@/modules/contact/service.server";
import styles from "./AdminDashboard.module.css";

type FilterTab = "All" | ContactStatus;

interface AdminDashboardProps {
  username: string;
  initialMessages: ContactMessageRecord[];
  initialCounts: ContactMessageCounts;
}

const FILTER_TABS: readonly FilterTab[] = ["All", "Unread", "Read", "Archived"];

const TIMESTAMP_FORMATTER = new Intl.DateTimeFormat("vi-VN", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
  timeZone: "Asia/Ho_Chi_Minh",
});

function formatTimestamp(iso: string): string {
  return TIMESTAMP_FORMATTER.format(new Date(iso));
}

export function AdminDashboard({
  username,
  initialMessages,
  initialCounts,
}: AdminDashboardProps) {
  const router = useRouter();
  const [messages, setMessages] = useState<ContactMessageRecord[]>(initialMessages);
  const [counts, setCounts] = useState<ContactMessageCounts>(initialCounts);
  const [activeTab, setActiveTab] = useState<FilterTab>("All");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function refreshMessages(tab: FilterTab) {
    setErrorMessage("");
    const query = tab === "All" ? "" : `?status=${encodeURIComponent(tab)}`;
    try {
      const response = await fetch(`/api/admin/messages${query}`, { cache: "no-store" });
      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!response.ok) {
        setErrorMessage("Failed to load contact messages.");
        return;
      }
      const data = (await response.json()) as {
        items: ContactMessageRecord[];
        counts: ContactMessageCounts;
      };
      setMessages(data.items);
      setCounts(data.counts);
    } catch {
      setErrorMessage("Network error while loading messages.");
    }
  }

  async function handleTabChange(tab: FilterTab) {
    setActiveTab(tab);
    await refreshMessages(tab);
  }

  async function handleStatusChange(id: string, status: ContactStatus) {
    setBusyId(id);
    setErrorMessage("");
    try {
      const response = await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!response.ok) {
        setErrorMessage("Failed to update message status.");
        return;
      }

      await refreshMessages(activeTab);
    } catch {
      setErrorMessage("Network error while updating message.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this contact message permanently?")) {
      return;
    }

    setBusyId(id);
    setErrorMessage("");
    try {
      const response = await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });

      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!response.ok) {
        setErrorMessage("Failed to delete message.");
        return;
      }

      await refreshMessages(activeTab);
    } catch {
      setErrorMessage("Network error while deleting message.");
    } finally {
      setBusyId(null);
    }
  }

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

  function getTabCount(tab: FilterTab): number {
    return tab === "All" ? counts.all : counts[tab];
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <div className={styles.brandGroup}>
          <span className={styles.prompt}>~/admin/inbox — signed in as {username}</span>
          <h1 className={styles.title}>Contact Messages</h1>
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

      <nav className={styles.tabs} aria-label="Message status filter">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ""}`}
            onClick={() => handleTabChange(tab)}
          >
            <span>{tab}</span>
            <span className={styles.count}>{getTabCount(tab)}</span>
          </button>
        ))}
      </nav>

      {errorMessage ? (
        <p className={styles.bannerError} role="alert">
          {errorMessage}
        </p>
      ) : null}

      {messages.length === 0 ? (
        <div className={styles.emptyState}>No messages in this view.</div>
      ) : (
        <section className={styles.list} aria-label="Messages list">
          {messages.map((item) => {
            const isBusy = busyId === item.id;
            const statusClass =
              item.status === "Unread"
                ? styles.statusUnread
                : item.status === "Read"
                  ? styles.statusRead
                  : styles.statusArchived;

            return (
              <article
                key={item.id}
                className={`${styles.card} ${item.status === "Unread" ? styles.cardUnread : ""}`}
              >
                <div className={styles.cardHeader}>
                  <div className={styles.senderInfo}>
                    <span className={styles.senderName}>{item.name}</span>
                    <a href={`mailto:${item.email}`} className={styles.senderEmail}>
                      {item.email}
                    </a>
                  </div>
                  <div className={styles.meta}>
                    <span className={`${styles.statusBadge} ${statusClass}`}>{item.status}</span>
                    <time className={styles.timestamp} dateTime={item.createdAt}>
                      {formatTimestamp(item.createdAt)}
                    </time>
                  </div>
                </div>

                <p className={styles.messageBody}>{item.message}</p>

                <div className={styles.actions}>
                  {item.status !== "Read" ? (
                    <button
                      type="button"
                      className={styles.actionButton}
                      onClick={() => handleStatusChange(item.id, "Read")}
                      disabled={isBusy}
                    >
                      Mark Read
                    </button>
                  ) : null}
                  {item.status !== "Unread" ? (
                    <button
                      type="button"
                      className={styles.actionButton}
                      onClick={() => handleStatusChange(item.id, "Unread")}
                      disabled={isBusy}
                    >
                      Mark Unread
                    </button>
                  ) : null}
                  {item.status !== "Archived" ? (
                    <button
                      type="button"
                      className={styles.actionButton}
                      onClick={() => handleStatusChange(item.id, "Archived")}
                      disabled={isBusy}
                    >
                      Archive
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className={`${styles.actionButton} ${styles.deleteButton}`}
                    onClick={() => handleDelete(item.id)}
                    disabled={isBusy}
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
