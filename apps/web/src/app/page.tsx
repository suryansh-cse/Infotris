"use client";

import Link from "next/link";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";
import TrisGraphHero from "@/components/TrisGraphHero";
import styles from "./landing.module.css";

const principles = [
  {
    number: "01",
    title: "Understand",
    description:
      "Make space for the fundamentals. Clear concepts are the starting point for solving harder problems.",
  },
  {
    number: "02",
    title: "Build",
    description:
      "Connect what you learn to practical engineering work, one deliberate step at a time.",
  },
  {
    number: "03",
    title: "Grow",
    description:
      "Use questions, mistakes, and reflection to make progress that lasts beyond a single lesson.",
  },
];

const pillars = [
  {
    title: "Learn",
    description:
      "Understand concepts through clear explanations, guided paths, and interactive practice.",
    icon: "M4 6l8-3 8 3-8 3-8-3zm3 4v5l5 3 5-3v-5",
  },
  {
    title: "Build",
    description:
      "Apply what you know through coding, experiments, and real-world projects.",
    icon: "M9 7l-5 5 5 5m6-10l5 5-5 5",
    link: { href: "/ai", label: "Open Workspace" },
  },
  {
    title: "Grow",
    description:
      "Track your progress, spot gaps, and see how individual skills compound into real capability.",
    icon: "M4 19l6-7 4 4 6-9m-5 0h5v5",
    link: { href: "/dashboard", label: "View dashboard" },
  },
  {
    title: "TrisGraph",
    description:
      "TrisGraph visualizes a learner's evolving skills and development.",
    icon: "M12 3l9 16H3L12 3zm-4.500 8h9L12 19l-4.500-8z",
    link: { href: "/about/", label: "About Infotris" },
  },
];

/* Triangle corners for the ecosystem visual, in the same order as `principles`. */
const corners = [
  { x: 200, y: 62, labelY: 34 },
  { x: 340, y: 304, labelY: 340 },
  { x: 60, y: 304, labelY: 340 },
];

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);

/* Stagger slot consumed by the entrance and reveal transitions. */
const order = (index: number) => ({ "--order": index }) as CSSProperties;

/* Hides only what is still below the fold, so nothing flashes on load or without JS. */
function useReveal() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.state = "shown";
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => {
      if (element.getBoundingClientRect().top < window.innerHeight) return;
      element.dataset.state = "hidden";
      observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);

  return rootRef;
}

/* Feeds the pointer position to the card's radial glow. */
function trackGlow(event: PointerEvent<HTMLElement>) {
  if (event.pointerType !== "mouse") return;
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  card.style.setProperty("--x", `${event.clientX - box.left}px`);
  card.style.setProperty("--y", `${event.clientY - box.top}px`);
}

function Ecosystem() {
  const [active, setActive] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);

  // Map scroll position onto 0–1, from the first card to the last.
  useEffect(() => {
    const section = sectionRef.current;
    const list = listRef.current;
    if (!section || !list) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const first = list.firstElementChild?.getBoundingClientRect();
      const last = list.lastElementChild?.getBoundingClientRect();
      if (!first || !last) return;
      const start = first.top + first.height / 2;
      const span = last.top + last.height / 2 - start;
      const progress = span > 0 ? clamp((window.innerHeight * 0.55 - start) / span) : 0;
      section.style.setProperty("--progress", progress.toFixed(4));
      setActive(Math.round(progress * (principles.length - 1)));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <section
      aria-labelledby="principles-title"
      className={`${styles.section} ${styles.grid} ${styles.split}`}
      ref={sectionRef}
    >
      <div aria-hidden="true" className={styles.splitVisual}>
        <svg focusable="false" viewBox="0 0 400 360">
          <path className={styles.edge} d="M200 62L340 304H60Z" />
          <path className={styles.edgeFaint} d="M270 183H130L200 304Z" />
          <path className={styles.edgeFaint} d="M200 62V223M340 304L200 223L60 304" />
          <path className={styles.edgeProgress} d="M200 62L340 304H60" pathLength="1" />
          {corners.map((corner, index) => (
            <g
              className={`${styles.corner}${index <= active ? ` ${styles.cornerVisited}` : ""}${
                index === active ? ` ${styles.cornerActive}` : ""
              }`}
              key={principles[index].title}
            >
              <circle className={styles.cornerHalo} cx={corner.x} cy={corner.y} r="24" />
              <circle className={styles.cornerDot} cx={corner.x} cy={corner.y} r="8" />
              <text textAnchor="middle" x={corner.x} y={corner.labelY}>
                {principles[index].title}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div className={styles.splitContent}>
        <header className={styles.splitHeading}>
          <p className={styles.eyebrow}>The Infotris philosophy</p>
          <h2 id="principles-title">Learn with intention.</h2>
          <p className={styles.lede}>
            A useful learning journey is more than a collection of tutorials.
            It makes room to understand, apply, and reflect.
          </p>
        </header>

        <div className={styles.timeline}>
          <div aria-hidden="true" className={styles.rail}>
            <span />
          </div>
          <ol className={styles.steps} ref={listRef}>
            {principles.map((principle, index) => (
              <li
                aria-current={index === active ? "step" : undefined}
                className={`${styles.step}${index === active ? ` ${styles.stepActive}` : ""}`}
                key={principle.number}
              >
                <span className={styles.stepNumber}>{principle.number}</span>
                <h3>{principle.title}</h3>
                <p>{principle.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const rootRef = useReveal();

  return (
    <div className={styles.landing} ref={rootRef}>
      <section aria-labelledby="hero-title" className={`${styles.grid} ${styles.hero}`}>
        <div className={styles.heroCopy}>
          <h1 className={styles.enter} id="hero-title" style={order(0)}>
            {/* The non-breaking space keeps "with AI" together when the line wraps. */}
            <span>Build with{"\u00a0"}AI to learn.</span> <span>Work with AI.</span>
          </h1>
          <p className={styles.enter} style={order(1)}>
            An interactive learning platform that turns knowledge into
            understanding and ideas into real projects.
          </p>
          <div className={styles.enter} style={order(2)}>
            <Link className={styles.button} href="/ai" prefetch={false}>
              Open Workspace
            </Link>
          </div>
        </div>

        <div className={styles.stage}>
          <TrisGraphHero />
          <nav aria-label="Pillars" className={styles.pills}>
            <ul>
              {pillars.map((pillar, index) => (
                <li key={pillar.title} style={order(index)}>
                  <a href={`#pillar-${pillar.title.toLowerCase()}`}>{pillar.title}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <section aria-labelledby="pillars-title" className={`${styles.section} ${styles.grid}`}>
        <header className={styles.heading} data-reveal>
          <p className={styles.eyebrow}>Our Ecosystem</p>
          <h2 id="pillars-title">One ecosystem. A continuous journey.</h2>
        </header>
        {pillars.map((pillar, index) => (
          <article
            className={styles.card}
            data-reveal
            id={`pillar-${pillar.title.toLowerCase()}`}
            key={pillar.title}
            onPointerMove={trackGlow}
            style={order(index % 2)}
          >
            <svg aria-hidden="true" className={styles.icon} focusable="false" viewBox="0 0 24 24">
              <path d={pillar.icon} />
            </svg>
            <h3>{pillar.title}</h3>
            <p>{pillar.description}</p>
            {pillar.link && (
              <Link className={styles.cardLink} href={pillar.link.href} prefetch={false}>
                {pillar.link.label} <span aria-hidden="true">→</span>
              </Link>
            )}
          </article>
        ))}
      </section>

      <Ecosystem />

      <section aria-label="Get started" className={`${styles.section} ${styles.grid} ${styles.closing}`}>
        <article className={styles.cta} data-reveal onPointerMove={trackGlow} style={order(0)}>
          <p className={styles.eyebrow}>Your learning, in one place</p>
          <h2>Pick up where you left off.</h2>
          <p className={styles.ctaText}>
            Sign in to view the learning trail and progress already saved to
            your Infotris account.
          </p>
          <div className={styles.ctaActions}>
            <Link className={styles.button} href="/auth/signin/" prefetch={false}>
              Continue to Infotris
            </Link>
          </div>
        </article>
        <article className={styles.cta} data-reveal onPointerMove={trackGlow} style={order(1)}>
          <p className={styles.eyebrow}>Learn · Build · Grow</p>
          <h2>Create your free account</h2>
          <p className={styles.ctaText}>
            Already learning with Infotris? Sign in to see the progress saved
            to your account.
          </p>
          <div className={styles.ctaActions}>
            <Link className={styles.buttonGhost} href="/auth/signup/" prefetch={false}>
              Get started
            </Link>
            <Link className={styles.textLink} href="/auth/signin/" prefetch={false}>
              Sign in
            </Link>
          </div>
        </article>
      </section>
    </div>
  );
}
