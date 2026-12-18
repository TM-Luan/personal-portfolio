"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { readApiError } from "@/modules/admin/shared/admin-api";
import styles from "@/modules/admin/shared/AdminCrud.module.css";
import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";
import { AdminShell } from "@/modules/admin/shell/AdminShell";
import type { TechStackRecord } from "@/modules/portfolio/service.server";

interface AdminTechStackManagerProps {
  username: string;
  initialItems: TechStackRecord[];
}

interface TechFormState {
  category: string;
  name: string;
  icon: string;
  sortOrder: string;
}

const EMPTY_FORM: TechFormState = {
  category: "Frontend",
  name: "",
  icon: "/icons/tech/",
  sortOrder: "0",
};

function toFormState(item: TechStackRecord): TechFormState {
  return {
    category: item.category,
    name: item.name,
    icon: item.icon,
    sortOrder: String(item.sortOrder),
  };
}

export function AdminTechStackManager({ username, initialItems }: AdminTechStackManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState<TechStackRecord[]>(initialItems);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<TechFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function reloadItems() {
    const response = await fetch("/api/admin/tech-stack", { cache: "no-store" });
    if (response.status === 401) {
      router.push("/admin/login");
      return;
    }
    if (!response.ok) {
      setErrorMessage(await readApiError(response, "Failed to load tech stack items."));
      return;
    }
    const data = (await response.json()) as { items: TechStackRecord[] };
    setItems(data.items);
  }

  function openCreateDrawer() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrorMessage("");
    setSuccessMessage("");
    setDrawerOpen(true);
  }

  function openEditDrawer(item: TechStackRecord) {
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
      category: form.category,
      name: form.name,
      icon: form.icon,
      sortOrder: Number(form.sortOrder) || 0,
    };

    try {
      const url = editingId
        ? `/api/admin/tech-stack/${encodeURIComponent(editingId)}`
        : "/api/admin/tech-stack";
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
        setErrorMessage(await readApiError(response, "Failed to save tech item."));
        return;
      }

      setSuccessMessage(editingId ? "Tech item updated." : "Tech item created.");
      closeDrawer();
      await reloadItems();
    } catch {
      setErrorMessage("Network error while saving tech item.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this technology item permanently?")) {
      return;
    }
    setBusyId(id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await fetch(`/api/admin/tech-stack/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!response.ok) {
        setErrorMessage(await readApiError(response, "Failed to delete tech item."));
        return;
      }
      if (editingId === id) {
        closeDrawer();
      }
      setSuccessMessage("Tech item deleted.");
      await reloadItems();
    } catch {
      setErrorMessage("Network error while deleting tech item.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleMove(id: string, direction: "up" | "down") {
    setBusyId(id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await fetch("/api/admin/tech-stack/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, direction }),
      });
      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!response.ok) {
        setErrorMessage(await readApiError(response, "Failed to reorder tech item."));
        return;
      }
      await reloadItems();
    } catch {
      setErrorMessage("Network error while reordering tech item.");
    } finally {
      setBusyId(null);
    }
  }

  const grouped = new Map<string, TechStackRecord[]>();
  for (const item of items) {
    const bucket = grouped.get(item.category) ?? [];
    bucket.push(item);
    grouped.set(item.category, bucket);
  }

  return (
    <AdminShell
      username={username}
      promptPath="~/admin/tech-stack"
      title="Tech Stack Manager"
      headerAction={
        <button type="button" className={styles.primaryButton} onClick={openCreateDrawer}>
          + Add Technology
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
            <h2 className={styles.panelTitle}>Tech Stack ({items.length})</h2>
          </div>

          {items.length === 0 ? (
            <div className={styles.emptyState}>
              No technologies yet. Click &quot;+ Add Technology&quot; to create one.
            </div>
          ) : (
            <div className={styles.list}>
              {Array.from(grouped.entries()).map(([category, groupItems]) => (
                <div key={category} className={styles.categorySection}>
                  <h3 className={styles.panelTitle}>
                    # {category} ({groupItems.length})
                  </h3>
                  <div className={styles.techGrid}>
                    {groupItems.map((item, idx) => {
                      const isBusy = busyId === item.id;
                      return (
                        <article key={item.id} className={styles.card}>
                          <div className={styles.cardTop}>
                            <div className={styles.cardTitleRow}>
                              {item.icon ? (
                                <span className={styles.iconBadge}>
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img className={styles.previewIcon} src={item.icon} alt="" />
                                </span>
                              ) : null}
                              <h4 className={styles.cardTitle}>{item.name}</h4>
                              <span className={styles.badge}>#{item.sortOrder}</span>
                            </div>
                          </div>

                          {item.icon ? (
                            <span className={styles.previewCaption}>{item.icon}</span>
                          ) : null}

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
                              disabled={isBusy || idx === groupItems.length - 1}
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
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <AdminDrawer
        open={drawerOpen}
        title={editingId ? "Edit Technology" : "Add Technology"}
        onClose={closeDrawer}
      >
        {errorMessage ? (
          <p className={styles.bannerError} role="alert">
            {errorMessage}
          </p>
        ) : null}

        <form className={styles.formGrid} onSubmit={handleSubmit}>
          <label className={styles.field}>
            <span className={styles.label}>Category *</span>
            <input
              className={styles.input}
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              placeholder="Frontend / Backend / Database / Tools"
              required
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Name *</span>
            <input
              className={styles.input}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Angular"
              required
            />
          </label>

          <div className={`${styles.field} ${styles.fullSpan}`}>
            <label className={styles.label} htmlFor="tech-icon-url">
              Icon Path / URL
            </label>
            <input
              id="tech-icon-url"
              className={styles.input}
              value={form.icon}
              onChange={(e) => setForm({ ...form, icon: e.target.value })}
              placeholder="/icons/tech/angular.svg"
            />
            {form.icon.trim() ? (
              <div className={styles.previewBox}>
                <span className={styles.iconBadge}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className={styles.previewIcon} src={form.icon.trim()} alt="Icon preview" />
                </span>
                <span className={styles.previewCaption}>{form.icon.trim()}</span>
              </div>
            ) : null}
          </div>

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
              {saving ? "Saving..." : editingId ? "Update Tech" : "Create Tech"}
            </button>
          </div>
        </form>
      </AdminDrawer>
    </AdminShell>
  );
}
