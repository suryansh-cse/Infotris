"use client"
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import PageMotion from "@/components/PageMotion";
import HeroThree from "@/components/HeroThree";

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

export default function Home() {
  const pathname = usePathname();
  const isSignedIn = pathname !== "/auth/signin/" && pathname !== "/auth/signup/";

  // Staggered headline reveal state
  const [revealed, setRevealed] = useState(false);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // Play headline reveal sequence once on mount
    const timer = setTimeout(() => {
      setRevealed(true);
      // Add visible class to trigger CSS transition
      requestAnimationFrame(() => {
        headlineRef.current!.classList.add("headline-revealed");
      });
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <PageMotion variant="home">
      <div className="page-shell">
        <section className="hero">
          <div className="hero-copy" data-motion-reveal="rise">
            {/* Staggered headline: each letter spans animated via CSS */}
            <h1 
              aria-label="Build with AI to learn. Work with AI."
              role="heading"
              aria-hidden={true}
              className="headline"
              ref={headlineRef}
            >
              <span className="headline-letter">Build</span>
              <span className="headline-letter"> with</span>
              <span className="headline-letter">= AI</span>
              <span className="headline-letter"> to learn</span>
              <span className="headline-letter"> Work with AI.</span>
            </h1>

            <p className="body-text" data-motion-reveal="rise">
              An interactive learning platform that turns knowledge into understanding and ideas into real projects.
            </p>

            {/* Primary button only — secondary buttons turned into text links */}
            <div className="button-row">
              {isSignedIn ? (
                <button className="button-primary">Open Workspace</button>
              ) : (
                <>
                  <button className="button-primary">Create your free account</button>
                  <span className="button-text" role="button" tabIndex={0}>
                    Sign in
                  </span>
                </>
              )}
            </div>

            <p className="subtle-copy">
              Already learning with Infotris? Sign in to see the progress saved
              to your account.
            </p>
          </div>

          {/* Three.js scene on the right side of the hero */}
          <div
            className="hero-three-container"
            style={{
              position: "absolute",
              right: 0,
              top: 0,
              bottom: 0,
              width: 400,
              overflow: "hidden",
              pointerEvents: "none",
            }}
            aria-hidden="true"
          >
            <HeroThree />
          </div>
        </section>

        <div
          aria-hidden="true"
          className="motion-divider"
          data-motion-reveal="divider"
        />
        <section
          aria-labelledby="principles-title"
          className="principles-section"
        >
          <div className="section-heading" data-motion-reveal="rise">
            <p className="eyebrow" data-motion-reveal="rise">The Infotris philosophy</p>
            <h2 id="principles-title">Learn with intention.</h2>
            <p>
              A useful learning journey is more than a collection of tutorials.
              It makes room to understand, apply, and reflect.
            </p>
          </div>
          <div className="principles-grid">
            {principles.map((principle) => (
              <article
                className="principle-card"
                data-motion-reveal="rise"
                key={principle.number}
              >
                <span className="principle-number">{principle.number}</span>
                <h3>{principle.title}</h3>
                <p>{principle.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="continue-banner" data-motion-reveal="wide">
          <div>
            <p className="eyebrow">Your learning, in one place</p>
            <h2>Pick up where you left off.</h2>
            <p>
              Sign in to view the learning trail and progress already saved to
              your Infotris account.
            </p>
          </div>
          <Link className="button button-light" href="/auth/signin/" prefetch={false}>
            Continue to Infotris
          </Link>
        </section>
      </div>
    </PageMotion>
  );
}