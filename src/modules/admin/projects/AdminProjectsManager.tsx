"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { readApiError } from "@/modules/admin/shared/admin-api";
import styles from "@/modules/admin/shared/AdminCrud.module.css";
import { AdminDrawer } from "@/modules/admin/shared/AdminDrawer";
import { AdminShell } from "@/modules/admin/shell/AdminShell";
import type { ProjectRecord } from "@/modules/portfolio/service.server";

interface AdminProjectsManagerProps {
  username: string;
  initialItems: ProjectRecord[];
}

interface ProjectFormState {
  slug: string;
  title: string;
  description: string;
  imageUrl: string;
  technologiesText: string;
  githubUrl: string;
  demoUrl: string;
  isFeatured: boolean;
  sortOrder: string;
}

const EMPTY_FORM: ProjectFormState = {
  slug: "",
  title: "",
  description: "",
  imageUrl: "",
  technologiesText: "",
  githubUrl: "",
  demoUrl: "",
  isFeatured: false,
  sortOrder: "0",
};

function toFormState(item: ProjectRecord): ProjectFormState {
  return {
    slug: item.slug,
    title: item.title,
    description: item.description,
    imageUrl: item.imageUrl,
    technologiesText: item.technologies.join(", "),
    githubUrl: item.githubUrl,
    demoUrl: item.demoUrl,
    isFeatured: item.isFeatured,
    sortOrder: String(item.sortOrder),
  };
}

export function AdminProjectsManager({ username, initialItems }: AdminProjectsManagerProps) {
  const router = useRouter();
  const [items, setItems] = useState<ProjectRecord[]>(initialItems);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function reloadItems() {
    const response = await fetch("/api/admin/projects", { cache: "no-store" });
    if (response.status === 401) {
      router.push("/admin/login");
      return;
    }
    if (!response.ok) {
      setErrorMessage(await readApiError(response, "Failed to load projects."));
      return;
    }
    const data = (await response.json()) as { items: ProjectRecord[] };
    setItems(data.items);
  }

  function openCreateDrawer() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setErrorMessage("");
    setSuccessMessage("");
    setDrawerOpen(true);
  }

  function openEditDrawer(item: ProjectRecord) {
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
      slug: form.slug,
      title: form.title,
      description: form.description,
      imageUrl: form.imageUrl,
      technologies: form.technologiesText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      githubUrl: form.githubUrl,
      demoUrl: form.demoUrl,
      isFeatured: form.isFeatured,
      sortOrder: Number(form.sortOrder) || 0,
    };

    try {
      const url = editingId ? `/api/admin/projects/${encodeURIComponent(editingId)}` : "/api/admin/projects";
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
        setErrorMessage(await readApiError(response, "Failed to save project."));
        return;
      }

      setSuccessMessage(editingId ? "Project updated." : "Project created.");
      closeDrawer();
      await reloadItems();
    } catch {
      setErrorMessage("Network error while saving project.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this project permanently?")) {
      return;
    }
    setBusyId(id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await fetch(`/api/admin/projects/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!response.ok) {
        setErrorMessage(await readApiError(response, "Failed to delete project."));
        return;
      }
      if (editingId === id) {
        closeDrawer();
      }
      setSuccessMessage("Project deleted.");
      await reloadItems();
    } catch {
      setErrorMessage("Network error while deleting project.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleMove(id: string, direction: "up" | "down") {
    setBusyId(id);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await fetch("/api/admin/projects/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, direction }),
      });
      if (response.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!response.ok) {
        setErrorMessage(await readApiError(response, "Failed to reorder project."));
        return;
      }
      await reloadItems();
    } catch {
      setErrorMessage("Network error while reordering project.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AdminShell
      username={username}
      promptPath="~/admin/projects"
      title="Projects Manager"
      headerAction={
        <button type="button" className={styles.primaryButton} onClick={openCreateDrawer}>
          + Add Project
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
            <h2 className={styles.panelTitle}>All Projects ({items.length})</h2>
          </div>

          {items.length === 0 ? (
            <div className={styles.emptyState}>No projects yet. Click &quot;+ Add Project&quot; to create one.</div>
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
                        <span className={styles.badge}>{item.slug}</span>
                        {item.isFeatured ? (
                          <span className={`${styles.badge} ${styles.badgeFeatured}`}>Featured</span>
                        ) : null}
                      </div>
                    </div>

                    <p className={styles.description}>{item.description}</p>

                    <div className={styles.tags}>
                      {item.technologies.map((tech) => (
                        <span key={tech} className={styles.tag}>
                          {tech}
                        </span>
                      ))}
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
        title={editingId ? "Edit Project" : "Add New Project"}
        onClose={closeDrawer}
      >
        {errorMessage ? (
          <p className={styles.bannerError} role="alert">
            {errorMessage}
          </p>
        ) : null}

        <form className={styles.formGrid} onSubmit={handleSubmit}>
          <label className={styles.field}>
            <span className={styles.label}>Slug *</span>
            <input
              className={styles.input}
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="personal-portfolio"
              required
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Title *</span>
            <input
              className={styles.input}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Personal Portfolio"
              required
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

          <label className={`${styles.field} ${styles.fullSpan}`}>
            <span className={styles.label}>Technologies (comma-separated) *</span>
            <input
              className={styles.input}
              value={form.technologiesText}
              onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
              placeholder="Next.js, TypeScript, PostgreSQL"
              required
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>GitHub URL</span>
            <input
              className={styles.input}
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              placeholder="https://github.com/..."
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Demo URL</span>
            <input
              className={styles.input}
              value={form.demoUrl}
              onChange={(e) => setForm({ ...form, demoUrl: e.target.value })}
              placeholder="https://..."
            />
          </label>

          <div className={`${styles.field} ${styles.fullSpan}`}>
            <label className={styles.label} htmlFor="project-image-url">
              Image URL / Path
            </label>
            <input
              id="project-image-url"
              className={styles.input}
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              placeholder="/images/project.png or https://..."
            />
            {form.imageUrl.trim() ? (
              <div className={styles.previewBox}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className={styles.previewImage} src={form.imageUrl.trim()} alt="Preview" />
                <span className={styles.previewCaption}>{form.imageUrl.trim()}</span>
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

          <label className={styles.checkboxRow}>
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
            />
            <span>Featured project</span>
          </label>

          <div className={`${styles.formActions} ${styles.fullSpan}`}>
            <button type="button" className={styles.secondaryButton} onClick={closeDrawer}>
              Cancel
            </button>
            <button type="submit" className={styles.primaryButton} disabled={saving}>
              {saving ? "Saving..." : editingId ? "Update Project" : "Create Project"}
            </button>
          </div>
        </form>
      </AdminDrawer>
    </AdminShell>
  );
}
