"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { validateAdminLoginInput } from "@/modules/admin/validation";
import styles from "./AdminLoginForm.module.css";

export function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateAdminLoginInput({ username, password });
    if (!validation.valid) {
      const firstError = Object.values(validation.errors).flat()[0] ?? "Invalid credentials.";
      setErrorMessage(firstError);
      return;
    }

    setSubmitting(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validation.sanitized),
      });

      if (!response.ok) {
        const problem = (await response.json().catch(() => null)) as { detail?: string } | null;
        setErrorMessage(problem?.detail ?? "Login failed.");
        setSubmitting(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setErrorMessage("Network error while signing in.");
      setSubmitting(false);
    }
  }

  return (
    <main className={styles.wrapper}>
      <section className={styles.card}>
        <span className={styles.badge}>~/admin/auth</span>
        <h1 className={styles.title}>Admin Console</h1>
        <p className={styles.subtitle}>Sign in to manage portfolio contact messages.</p>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div className={styles.field}>
            <label htmlFor="admin-username">Username</label>
            <input
              id="admin-username"
              name="username"
              type="text"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="admin-password">Password</label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {errorMessage ? (
            <p className={styles.error} role="alert">
              {errorMessage}
            </p>
          ) : null}

          <button type="submit" className={styles.submitButton} disabled={submitting}>
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <Link href="/" className={styles.backLink}>
          ← Back to portfolio
        </Link>
      </section>
    </main>
  );
}
