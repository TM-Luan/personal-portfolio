import { ContactForm } from "@/modules/contact/form/ContactForm";
import {
  JOURNEY_ITEMS,
  PORTFOLIO_PROFILE,
  PORTFOLIO_PROJECTS,
  SOCIAL_LINKS,
  TECH_GROUPS,
  type JourneyItem,
  type ProjectItem,
  type TechGroup,
} from "@/modules/portfolio/data";
import { ProjectsBrowser } from "./ProjectsBrowser";
import { TerminalNavbar } from "./TerminalNavbar";
import { TerminalTyping } from "./TerminalTyping";
import styles from "./HomeView.module.css";

const HERO_TYPING_PHRASES = [
  PORTFOLIO_PROFILE.role,
  "Full-Stack Web Developer",
  "REST API & Database Builder",
];

export interface HomeViewProps {
  journey?: JourneyItem[];
  techGroups?: TechGroup[];
  projects?: ProjectItem[];
}

export function HomeView({
  journey = JOURNEY_ITEMS,
  techGroups = TECH_GROUPS,
  projects = PORTFOLIO_PROJECTS,
}: HomeViewProps) {
  return (
    <div className={styles.page}>
      <TerminalNavbar />

      <main className={styles.main}>
        <section className={styles.heroWindow} id="intro">
          <div className={styles.windowBar}>
            <div className={styles.windowDots} aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <span className={styles.windowTitle}>luan@portfolio: ~/whoami</span>
          </div>

          <div className={styles.heroBody}>
            <div className={styles.avatarWrap}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                className={styles.avatar}
                src={PORTFOLIO_PROFILE.avatarUrl}
                alt={PORTFOLIO_PROFILE.avatarAlt}
              />
            </div>

            <div className={styles.heroContent}>
              <p className={styles.eyebrow}>
                <span className={styles.promptPrefix}>&gt;</span> {PORTFOLIO_PROFILE.eyebrow}
              </p>
              <h1>{PORTFOLIO_PROFILE.name}</h1>
              <div className={styles.typingRow}>
                <TerminalTyping phrases={HERO_TYPING_PHRASES} />
              </div>
              <p className={styles.bio}>{PORTFOLIO_PROFILE.bio}</p>

              <div className={styles.heroActions}>
                <a className={styles.primaryCta} href="#projects">
                  $ ls ./projects
                </a>
                <a className={styles.secondaryCta} href="#contact">
                  $ ./contact
                </a>
              </div>

              <div className={styles.socials}>
                {SOCIAL_LINKS.githubUrl && (
                  <a
                    className={styles.socialLink}
                    href={SOCIAL_LINKS.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub
                  </a>
                )}
                {SOCIAL_LINKS.linkedinUrl && (
                  <a
                    className={styles.socialLink}
                    href={SOCIAL_LINKS.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    LinkedIn
                  </a>
                )}
                {SOCIAL_LINKS.email && (
                  <a className={styles.socialLink} href={`mailto:${SOCIAL_LINKS.email}`}>
                    {SOCIAL_LINKS.email}
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section} id="journey">
          <header className={styles.sectionHeader}>
            <p className={styles.sectionCmd}>$ git log --graph ~/journey</p>
            <h2>Journey</h2>
          </header>

          <ol className={styles.timeline}>
            {journey.map((item) => (
              <li className={styles.timelineItem} key={`${item.period}-${item.title}`}>
                <span className={styles.timelineNode} aria-hidden="true" />
                <article className={styles.timelineCard}>
                  <div className={styles.timelineTop}>
                    <span className={styles.periodBadge}>{item.period}</span>
                    <span className={styles.typeTag}>{item.type}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p className={styles.subtitle}>{item.subtitle}</p>
                  <p className={styles.cardDescription}>{item.description}</p>
                </article>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.section} id="tech-stack">
          <header className={styles.sectionHeader}>
            <p className={styles.sectionCmd}>$ ls -la ~/tech-stack</p>
            <h2>Tech Stack</h2>
          </header>

          <div className={styles.grid}>
            {techGroups.map((group) => (
              <article className={styles.card} key={group.category}>
                <div className={styles.cardHeader}>
                  <span className={styles.promptPrefix}>#</span>
                  <h3>{group.category}</h3>
                </div>
                <ul className={styles.techList}>
                  {group.items.map((tech) => (
                    <li className={styles.techItem} key={tech.name}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img className={styles.techIcon} src={tech.icon} alt="" aria-hidden="true" />
                      <span>{tech.name}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section} id="projects">
          <header className={styles.sectionHeader}>
            <p className={styles.sectionCmd}>$ find ~/projects -type d</p>
            <h2>Projects</h2>
          </header>

          <ProjectsBrowser projects={projects} />
        </section>

        <section className={styles.section} id="contact">
          <header className={styles.sectionHeader}>
            <p className={styles.sectionCmd}>$ ./send-message.sh</p>
            <h2>Contact</h2>
          </header>

          <div className={styles.contactCard}>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <span className={styles.footerMeta}>
            © {new Date().getFullYear()} {PORTFOLIO_PROFILE.name} · built with next.js
          </span>
          <a className={styles.backToTop} href="#intro">
            cd ~ ↑
          </a>
        </div>
      </footer>
    </div>
  );
}
