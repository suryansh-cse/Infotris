import Link from "next/link";
import { usePathname } from "next/navigation";
import PageMotion from "@/components/PageMotion";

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

  return (
    <PageMotion variant="home">
      <div className="page-shell">
      <section className="hero">
        <div className="hero-copy" data-motion-reveal="rise">
          <p className="eyebrow" data-motion-reveal="rise">Learn · Build · Grow</p>
          <h1 data-motion-reveal="rise">
            Build with AI to learn. Work with AI.
          </h1>
          <p className="hero-description" data-motion-reveal="rise">
            An interactive learning platform that turns knowledge into understanding and ideas into real projects.
          </p>
          <div>
            <p className="ai-messaging" data-motion-reveal="rise">
              Build with AI to learn. Work with AI.
            </p>
          </div>
          <div className="button-row" data-motion-reveal="rise">
            {isSignedIn ? (
              <>
                <Link className="button button-primary" href="/" prefetch={false}>
                  Open Workspace
                </Link>
              </>
            ) : (
              <>
                <Link className="button button-primary" href="/auth/signup/" prefetch={false}>
                  Create your free account
                </Link>
                <Link className="button button-secondary" href="/auth/signin/" prefetch={false}>
                  Sign in
                </Link>
              </>
            )}
          </div>
          <p className="subtle-copy">
            Already learning with Infotris? Sign in to see the progress saved
            to your account.
          </p>
        </div>

        <div
          aria-label="The Infotris learning flow"
          className="hero-flow"
          data-motion-reveal="float"
        >
          <svg
            aria-hidden="true"
            className="hero-flow-svg"
            viewBox="0 0 440 200"
          >
            <!-- Ecosystem flow paths -->
            <g class="flow-paths">
              <path d="M30 40 C100 30, 220 50, 330 70" stroke="#65c6d8" stroke-width="2" fill="none" stroke-linecap="round"/>
              <path d="M30 90 C100 80, 220 100, 330 110" stroke="#65c6d8" stroke-width="2" fill="none" stroke-linecap="round"/>
              <path d="M30 140 C100 130, 220 150, 330 160" stroke="#65c6d8" stroke-width="2" fill="none" stroke-linecap="round"/>
              <path d="M30 190 C100 180, 220 190, 330 170" stroke="#65c6d8" stroke-width="2" fill="none" stroke-linecap="round"/>
            </g>
            
            <!-- Glowing pulse animation -->
            <g class="flow-pulse">
              <path
                d="M30 40 C100 30, 220 50, 330 70"
                stroke="#9a83ff"
                stroke-width="2"
                fill="none"
                stroke-linecap="round"
                class="pulse-path pulse-path-1"
              />
              <path
                d="M30 90 C100 80, 220 100, 330 110"
                stroke="#9a83ff"
                stroke-width="2"
                fill="none"
                stroke-linecap="round"
                class="pulse-path pulse-path-2"
              />
              <path
                d="M30 140 C100 130, 220 150, 330 160"
                stroke="#9a83ff"
                stroke-width="2"
                fill="none"
                stroke-linecap="round"
                class="pulse-path pulse-path-3"
              />
              <path
                d="M30 190 C100 180, 220 190, 330 170"
                stroke="#9a83ff"
                stroke-width="2"
                fill="none"
                stroke-linecap="round"
                class="pulse-path pulse-path-4"
              />
            </g>
            
            <!-- Nodes -->
            <g class="flow-nodes">
              <circle cx="30" cy="40" r="8" data-node="learn" />
              <circle cx="100" cy="30" r="8" data-node="understand" />
              <circle cx="220" cy="50" r="8" data-node="practise" />
              <circle cx="330" cy="70" r="8" data-node="build" />
              <circle cx="30" cy="190" r="8" data-node="grow" />
              <circle cx="100" cy="180" r="8" data-node="grow" />
              <circle cx="220" cy="150" r="8" data-node="grow" />
              <circle cx="330" cy="160" r="8" data-node="grow" />
            </g>
            
            <!-- Node labels -->
            <g class="flow-labels">
              <text x="30" y="50" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" font-weight="600" fill="#9a83ff" letter-spacing="0.08em">Learn</text>
              <text x="100" y="45" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" font-weight="600" fill="#9a83ff" letter-spacing="0.08em">Understand</text>
              <text x="220" y="65" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" font-weight="600" fill="#9a83ff" letter-spacing="0.08em">Practise</text>
              <text x="330" y="85" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" font-weight="600" fill="#9a83ff" letter-spacing="0.08em">Build</text>
              <text x="30" y="205" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" font-weight="600" fill="#9a83ff" letter-spacing="0.08em">Grow</text>
              <text x="100" y="195" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" font-weight="600" fill="#9a83ff" letter-spacing="0.08em">Grow</text>
              <text x="220" y="170" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" font-weight="600" fill="#9a83ff" letter-spacing="0.08em">Grow</text>
              <text x="330" y="180" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" font-weight="600" fill="#9a83ff" letter-spacing="0.08em">Grow</text>
            </g>
          </svg>
          
          <!-- Preview captions below each node group -->
          <div className="hero-flow-captions">
            <div className="hero-flow-caption" data-stage="learn">
              <strong>Learn</strong> — Explore new concepts with guided tutorials and AI-powered explanations
            </div>
            <div className="hero-flow-caption" data-stage="understand">
              <strong>Understand</strong> — Connect the dots with AI-assisted concept mapping
            </div>
            <div className="hero-flow-caption" data-stage="practise">
              <strong>Practise</strong> — Build skill through hands-on challenges with instant feedback
            </div>
            <div className="hero-flow-caption" data-stage="build">
              <strong>Build</strong> — Ship real projects to your portfolio with AI code review
            </div>
            <div className="hero-flow-caption" data-stage="grow">
              <strong>Grow</strong> — Track your capability progression over time
            </div>
          </div>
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