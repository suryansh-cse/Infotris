import PageMotion from "@/components/PageMotion";

export default function AboutPage() {
  return (
    <PageMotion variant="home">
      <div>
        <section>
          <p>Our Identity</p>
          <h2>Infotris</h2>
          <p>A platform turning knowledge into understanding and ideas into real projects.</p>
        </section>

        <section>
          <p>The Problem</p>
          <h2>Information alone does not guarantee capability</h2>
          <p>Knowledge without application is merely information. True learning requires deliberate practice, reflection, and the construction of something useful.</p>
        </section>

        <section>
          <h2>Learn &rarr; Understand &rarr; Practise &rarr; Build &rarr; Grow</h2>
          <p>Learning is not memorisation. It is a cycle of inquiry, execution, and iteration. The best understanding comes from building something real.</p>
        </section>

        <section>
          <h2>One ecosystem. A continuous journey.</h2>
          <p>From the classroom to the career, from the individual to the community. Learning lasts beyond a single lesson — it makes room to understand, apply, and reflect.</p>
        </section>

        <section>
          <h2>The Person Behind Infotris</h2>
          <p>Suryansh</p>
          <p className="text-xs text-muted">
            Founder of Infotris, turning knowledge into understanding and ideas into real projects.
          </p>
        </section>

        <section>
          <h2>Our AI Philosophy</h2>
          <p>AI should augment human thinking, not replace it. The best outcomes come from humans using AI to explore ideas faster, verify assumptions, and build faster — always staying in the driver&apos;s seat.</p>
        </section>

        <section>
          <h2>Who We are Building For</h2>
          <h2 className="text-muted">An inclusive ecosystem for everyone</h2>
          <p>Learning should be accessible regardless of background, location, or prior experience. &apos;why Infotris is built as a shared, continuously improving platform — open principles, measurable progress, and a community that learns together.</p>
        </section>

        <section>
          <h2>Making knowledge more accessible</h2>
          <p>The goal is simple: lower the barrier between having an idea and building something that teaches it. When knowledge is shareable, everyone grows.</p>
        </section>
      </div>
    </PageMotion>
  );
}