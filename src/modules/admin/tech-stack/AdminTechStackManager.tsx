"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { readApiError } from "@/modules/admin/shared/admin-api";
import styles from "@/modules/admin/shared/AdminCrud.module.css";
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

  function resetForm() {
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
      resetForm();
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
        resetForm();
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
    <AdminShell username={username} promptPath="~/admin/tech-stack" title="Tech Stack Manager">
      <div className={styles.layout}>
        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>
              {editingId ? "Edit Technology" : "Add Technology"}
            </h2>
            {editingId ? (
              <button type="button" className={styles.secondaryButton} onClick={resetForm}>
                Cancel Edit
              </button>
            ) : null}
          </div>

          {errorMessage ? (
            <p className={styles.bannerError} role="alert">
              {errorMessage}
            </p>
          ) : null}
          {successMessage ? (
            <p className={styles.bannerSuccess} role="status">
              {successMessage}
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

            <div className={styles.field}>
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
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img className={styles.previewIcon} src={form.icon.trim()} alt="Icon preview" />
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
              <button type="submit" className={styles.primaryButton} disabled={saving}>
                {saving ? "Saving..." : editingId ? "Update Tech" : "Create Tech"}
              </button>
            </div>
          </form>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHeader}>
            <h2 className={styles.panelTitle}>Tech Stack ({items.length})</h2>
          </div>

          {items.length === 0 ? (
            <div className={styles.emptyState}>No technologies yet.</div>
          ) : (
            <div className={styles.list}>
              {Array.from(grouped.entries()).map(([category, groupItems]) => (
                <div key={category} className={styles.list}>
                  <h3 className={styles.panelTitle}>
                    # {category} ({groupItems.length})
                  </h3>
                  {groupItems.map((item, idx) => {
                    const isBusy = busyId === item.id;
                    return (
                      <article key={item.id} className={styles.card}>
                        <div className={styles.cardTop}>
                          <div className={styles.cardTitleRow}>
                            {item.icon ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img className={styles.previewIcon} src={item.icon} alt="" />
                            ) : null}
                            <h4 className={styles.cardTitle}>{item.name}</h4>
                            <span className={styles.badge}>#{item.sortOrder}</span>
                            {item.icon ? <span className={styles.badge}>{item.icon}</span> : null}
                          </div>
                        </div>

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
                            onClick={() => {
                              setEditingId(item.id);
                              setForm(toFormState(item));
                              setErrorMessage("");
                              setSuccessMessage("");
                            }}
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
              ))}
            </div>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
