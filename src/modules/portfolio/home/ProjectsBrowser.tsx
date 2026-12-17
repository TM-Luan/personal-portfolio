"use client";

import { useMemo, useState } from "react";
import type { ProjectItem } from "@/modules/portfolio/data";
import styles from "./ProjectsBrowser.module.css";

interface ProjectsBrowserProps {
  projects: ProjectItem[];
}

type ScopeFilter = "all" | "featured";

export function ProjectsBrowser({ projects }: ProjectsBrowserProps) {
  const [scope, setScope] = useState<ScopeFilter>("all");
  const [selectedTech, setSelectedTech] = useState<string>("all");

  const techOptions = useMemo(() => {
    const seen = new Set<string>();
    for (const project of projects) {
      for (const tech of project.technologies) {
        seen.add(tech);
      }
    }
    return Array.from(seen);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      if (scope === "featured" && !project.isFeatured) {
        return false;
      }
      if (selectedTech !== "all" && !project.technologies.includes(selectedTech)) {
        return false;
      }
      return true;
    });
  }, [projects, scope, selectedTech]);

  const activeCommand = `ls ${scope === "featured" ? "--featured" : "--all"}${
    selectedTech !== "all" ? ` --tech="${selectedTech}"` : ""
  }`;

  return (
    <div className={styles.wrapper}>
      <div className={styles.toolbar}>
        <div className={styles.commandLine}>
          <span className={styles.prompt}>$</span>
          <code className={styles.commandText}>{activeCommand}</code>
          <span className={styles.resultCount}>
            {filteredProjects.length}/{projects.length}
          </span>
        </div>

        <div className={styles.controls}>
          <div className={styles.scopeGroup} role="group" aria-label="Lọc theo mức độ nổi bật">
            <button
              type="button"
              className={`${styles.filterBtn} ${scope === "all" ? styles.filterBtnActive : ""}`}
              onClick={() => setScope("all")}
            >
              --all
            </button>
            <button
              type="button"
              className={`${styles.filterBtn} ${scope === "featured" ? styles.filterBtnActive : ""}`}
              onClick={() => setScope("featured")}
            >
              --featured
            </button>
          </div>

          <div className={styles.techGroup} role="group" aria-label="Lọc theo công nghệ">
            <button
              type="button"
              className={`${styles.techBtn} ${selectedTech === "all" ? styles.techBtnActive : ""}`}
              onClick={() => setSelectedTech("all")}
            >
              *
            </button>
            {techOptions.map((tech) => (
              <button
                key={tech}
                type="button"
                className={`${styles.techBtn} ${selectedTech === tech ? styles.techBtnActive : ""}`}
                onClick={() => setSelectedTech((prev) => (prev === tech ? "all" : tech))}
              >
                {tech}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredProjects.length === 0 ? (
        <div className={styles.emptyState}>
          <code>exit 0: không tìm thấy dự án khớp bộ lọc hiện tại.</code>
          <button
            type="button"
            className={styles.resetBtn}
            onClick={() => {
              setScope("all");
              setSelectedTech("all");
            }}
          >
            reset filters
          </button>
        </div>
      ) : (
        <div className={styles.grid}>
          {filteredProjects.map((project) => (
            <article className={styles.card} key={project.slug}>
              <div className={styles.cardBar}>
                <div className={styles.dots} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
                <span className={styles.cardPath}>~/projects/{project.slug}</span>
                {project.isFeatured && <span className={styles.featuredBadge}>featured</span>}
              </div>

              <div className={styles.cardBody}>
                <h3>{project.title}</h3>
                <p className={styles.description}>{project.description}</p>
                <ul className={styles.tagList}>
                  {project.technologies.map((tech) => (
                    <li className={styles.tag} key={tech}>
                      {tech}
                    </li>
                  ))}
                </ul>
                <div className={styles.projectLinks}>
                  {project.githubUrl && (
                    <a
                      className={styles.linkBtn}
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      git://github
                    </a>
                  )}
                  {project.demoUrl && (
                    <a
                      className={`${styles.linkBtn} ${styles.linkBtnPrimary}`}
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      live://demo
                    </a>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
