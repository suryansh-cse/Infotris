import PageMotion from "@/components/PageMotion";

export default function AboutPage() {
  return (
    <PageMotion variant="about">
      <div className="max-w-5xl mx-auto px-6 pt-24 pb-20">
        <section className="section-identity" data-motion-reveal="rise">
          <p className="eyebrow">Our Identity</p>
          <h2>Infotris</h2>
        </section>

        <section className="section-problem" data-motion-reveal="rise">
          <p className="eyebrow">The Problem</p>
          <h2>Information alone does not guarantee capability</h2>
        </section>

        <section className="section-philosophy" data-motion-reveal="rise">
          <p className="eyebrow">Our Philosophy</p>
          <h2>Learn · Understand · Practise · Build · Grow</h2>
        </section>

        <section className="section-ecosystem" data-motion-reveal="rise">
          <p className="eyebrow">Our Ecosystem</p>
          <h2>One ecosystem. A continuous journey.</h2>
        </section>

        <section className="section-founder" data-motion-reveal="rise">
          <h2>The Person Behind Infotris</h2>
          <p>Suryansh</p>
        </section>

        <section className="section-ai-philosophy" data-motion-reveal="rise">
          <p className="eyebrow">Our AI Philosophy</p>
          <h2>AI as a Thinking Partner, Not a Replacement</h2>
        </section>

        <section className="section-audience" data-motion-reveal="rise">
          <p className="eyebrow">Who We are Building For</p>
          <h2>An inclusive ecosystem for everyone</h2>
        </section>

        <section className="section-vision" data-motion-reveal="rise">
          <h2>Making knowledge more accessible</h2>
        </section>
      </div>
    </PageMotion>
  );
}