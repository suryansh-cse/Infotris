import Link from "next/link";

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
  return (
    <div className="page-shell">
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Learn · Build · Grow</p>
          <h1>
            Make technical learning
            <span> clear, practical, and yours.</span>
          </h1>
          <p className="hero-description">
            Infotris is a learning platform for university students who want to
            understand difficult ideas, work through mistakes, and build
            practical engineering skills.
          </p>
          <div className="button-row">
            <Link className="button button-primary" href="/auth/signup/" prefetch={false}>
              Create your account
            </Link>
            <Link className="button button-secondary" href="/auth/signin/" prefetch={false}>
              Sign in
            </Link>
          </div>
          <p className="subtle-copy">
            Already learning with Infotris? Sign in to see the progress saved
            to your account.
          </p>
        </div>

        <div className="hero-card" aria-label="The Infotris learning approach">
          <div className="hero-card-top">
            <span className="status-dot" aria-hidden="true" />
            <span>A more intentional way to learn</span>
          </div>
          <div className="learning-loop">
            <div className="loop-step">
              <span className="loop-index">1</span>
              <div>
                <strong>Start with the why</strong>
                <p>Build understanding before memorizing steps.</p>
              </div>
            </div>
            <div className="loop-connector" aria-hidden="true" />
            <div className="loop-step">
              <span className="loop-index">2</span>
              <div>
                <strong>Try, notice, adjust</strong>
                <p>Treat mistakes as useful information.</p>
              </div>
            </div>
            <div className="loop-connector" aria-hidden="true" />
            <div className="loop-step">
              <span className="loop-index">3</span>
              <div>
                <strong>Put ideas to work</strong>
                <p>Carry concepts into practical projects.</p>
              </div>
            </div>
          </div>
          <div className="hero-card-footer">
            <span>Curiosity</span>
            <span aria-hidden="true">/</span>
            <span>Practice</span>
            <span aria-hidden="true">/</span>
            <span>Progress</span>
          </div>
        </div>
      </section>

      <section className="principles-section" aria-labelledby="principles-title">
        <div className="section-heading">
          <p className="eyebrow">The Infotris philosophy</p>
          <h2 id="principles-title">Learn with intention.</h2>
          <p>
            A useful learning journey is more than a collection of tutorials.
            It makes room to understand, apply, and reflect.
          </p>
        </div>
        <div className="principles-grid">
          {principles.map((principle) => (
            <article className="principle-card" key={principle.number}>
              <span className="principle-number">{principle.number}</span>
              <h3>{principle.title}</h3>
              <p>{principle.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="continue-banner">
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
  );
}
