"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { readApiError } from "@/modules/admin/shared/admin-api";
import styles from "@/modules/admin/shared/AdminCrud.module.css";
import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";
import { AdminShell } from "@/modules/admin/shell/AdminShell";
import type { JourneyRecord } from "@/modules/portfolio/service.server";

interface AdminJourneyManagerProps {
  username: string;
  initialItems: JourneyRecord[];
}

interface JourneyFormState {
  period: string;
  type: string;
  title: string;
  subtitle: string;
  description: string;
  sortOrder: string;
}

const EMPTY_FORM: JourneyFormState = {
  period: "",
  type: "",
  title: "",
  subtitle: "",
  description: "",
  sortOrder: "0",
};

function toFormState(item: JourneyRecord): JourneyFormState {
  return {
    period: item.period,
    type: item.type,
    title: item.title,
    subtitle: item.subtitle,
    description: item.description,
    sortOrder: String(item.sortOrder),
  };
}

export function AdminJourneyManager({ username, initialItems }: AdminJourneyManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState<JourneyRecord[]>(initialItems);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<JourneyFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function reloadItems() {
    const response = await fetch("/api/admin/journey", { cache: "no-store" });
    if (response.status === 401) {
      router.push("/admin/login");
      return;
    }
    if (!response.ok) {
      setErrorMessage(await readApiError(response, "Failed to load journey items."));
      return;
    }
    const data = (await response.json()) as { items: JourneyRecord[] };
    setItems(data.items);
  }

  function openCreateDrawer() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrorMessage("");
    setSuccessMessage("");
    setDrawerOpen(true);
  }

  function openEditDrawer(item: JourneyRecord) {
    setEditingId(item.id);
    setForm(toFormState(item));
    setErrorMessage("");
    setSuccessMessage("");
    setDrawerOpen(true);
  }

  function closeDrawer() {
    setDrawerOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");

    const payload = {
      period: form.period,
      type: form.type,
      title: form.title,
      subtitle: form.subtitle,
      description: form.description,
      sortOrder: Number(form.sortOrder) || 0,
    };

    try {
      const url = editingId ? `/api/admin/journey/${encodeURIComponent(editingId)}` : "/api/admin/journey";
      const response = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!response.ok) {
        setErrorMessage(await readApiError(response, "Failed to save journey item."));
        return;
      }

      setSuccessMessage(editingId ? "Journey item updated." : "Journey item created.");
      closeDrawer();
      await reloadItems();
    } catch {
      setErrorMessage("Network error while saving journey item.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this journey item permanently?")) {
      return;
    }
    setBusyId(id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await fetch(`/api/admin/journey/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!response.ok) {
        setErrorMessage(await readApiError(response, "Failed to delete journey item."));
        return;
      }
      if (editingId === id) {
        closeDrawer();
      }
      setSuccessMessage("Journey item deleted.");
      await reloadItems();
    } catch {
      setErrorMessage("Network error while deleting journey item.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleMove(id: string, direction: "up" | "down") {
    setBusyId(id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await fetch("/api/admin/journey/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, direction }),
      });
      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!response.ok) {
        setErrorMessage(await readApiError(response, "Failed to reorder journey item."));
        return;
      }
      await reloadItems();
    } catch {
      setErrorMessage("Network error while reordering journey item.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AdminShell
      username={username}
      promptPath="~/admin/journey"
      title="Journey Manager"
      headerAction={
        <button type="button" className={styles.primaryButton} onClick={openCreateDrawer}>
          + Add Journey Item
        </button>
      }
    >
      <div className={styles.layout}>
        {!drawerOpen && errorMessage ? (
          <p className={styles.bannerError} role="alert">
            {errorMessage}
          </p>
        ) : null}
        {successMessage ? (
          <p className={styles.bannerSuccess} role="status">
            {successMessage}
          </p>
        ) : null}

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Journey Timeline ({items.length})</h2>
          </div>

          {items.length === 0 ? (
            <div className={styles.emptyState}>
              No journey items yet. Click &quot;+ Add Journey Item&quot; to create one.
            </div>
          ) : (
            <div className={styles.list}>
              {items.map((item, idx) => {
                const isBusy = busyId === item.id;
                return (
                  <article key={item.id} className={styles.card}>
                    <div className={styles.cardTop}>
                      <div className={styles.cardTitleRow}>
                        <h3 className={styles.cardTitle}>{item.title}</h3>
                        <span className={styles.badge}>#{item.sortOrder}</span>
                        <span className={`${styles.badge} ${styles.badgeFeatured}`}>
                          {item.period}
                        </span>
                        <span className={styles.badge}>{item.type}</span>
                      </div>
                    </div>

                    {item.subtitle ? <p className={styles.metaText}>{item.subtitle}</p> : null}
                    <p className={styles.description}>{item.description}</p>

                    <div className={styles.cardActions}>
                      <button
                        type="button"
                        className={styles.actionButton}
                        onClick={() => handleMove(item.id, "up")}
                        disabled={isBusy || idx === 0}
                      >
                        Move Up
                      </button>
                      <button
                        type="button"
                        className={styles.actionButton}
                        onClick={() => handleMove(item.id, "down")}
                        disabled={isBusy || idx === items.length - 1}
                      >
                        Move Down
                      </button>
                      <button
                        type="button"
                        className={styles.actionButton}
                        onClick={() => openEditDrawer(item)}
                        disabled={isBusy}
                      >
                        Edit
                      </button>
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
            </div>
          )}
        </section>
      </div>

      <AdminDrawer
        open={drawerOpen}
        title={editingId ? "Edit Journey Item" : "Add Journey Item"}
        onClose={closeDrawer}
      >
        {errorMessage ? (
          <p className={styles.bannerError} role="alert">
            {errorMessage}
          </p>
        ) : null}

        <form className={styles.formGrid} onSubmit={handleSubmit}>
          <label className={styles.field}>
            <span className={styles.label}>Period *</span>
            <input
              className={styles.input}
              value={form.period}
              onChange={(e) => setForm({ ...form, period: e.target.value })}
              placeholder="2022 — 2026"
              required
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Type *</span>
            <input
              className={styles.input}
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              placeholder="Education / Personal Project / Experience"
              required
            />
          </label>

          <label className={`${styles.field} ${styles.fullSpan}`}>
            <span className={styles.label}>Title *</span>
            <input
              className={styles.input}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
            />
          </label>

          <label className={`${styles.field} ${styles.fullSpan}`}>
            <span className={styles.label}>Subtitle</span>
            <input
              className={styles.input}
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
            />
          </label>

          <label className={`${styles.field} ${styles.fullSpan}`}>
            <span className={styles.label}>Description *</span>
            <textarea
              className={styles.textarea}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Sort Order</span>
            <input
              type="number"
              min={0}
              className={styles.input}
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
            />
          </label>

          <div className={`${styles.formActions} ${styles.fullSpan}`}>
            <button type="button" className={styles.secondaryButton} onClick={closeDrawer}>
              Cancel
            </button>
            <button type="submit" className={styles.primaryButton} disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update Item" : "Create Item"}
            </button>
          </div>
        </form>
      </AdminDrawer>
    </AdminShell>
  );
}
