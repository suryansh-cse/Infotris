import Link from "next/link";
import PageMotion from "@/components/PageMotion";

export default function AboutPage() {
  return (
    <PageMotion variant="about">
      <div className="page-shell">
        <section className="section-identity" data-motion-reveal="rise">
          <div className="section-header">
            <p className="eyebrow">Our Identity</p>
            <h2>Infotris</h2>
          </div>
          <p className="section-subtitle">
            We help people turn information into understanding, understanding into
            practical skills, and skills into meaningful creations.
          </p>
        </section>

        <section className="section-problem" data-motion-reveal="rise">
          <div className="section-header">
            <p className="eyebrow">The Problem</p>
            <h2>Information alone does not guarantee capability</h2>
          </div>
          <p className="section-body">
            People have access to enormous amounts of information, tutorials, and
            AI tools. Yet consuming information does not automatically develop
            understanding or practical ability. The challenge is connecting what
            people learn with what they can actually do.
          </p>
        </section>

        <section className="section-philosophy" data-motion-reveal="rise">
          <div className="section-header">
            <p className="eyebrow">Our Philosophy</p>
            <h2>Learn · Understand · Practise · Build · Grow</h2>
          </div>
          <div className="philosophy-grid">
            <div className="philosophy-card">
              <span className="philosophy-number">1</span>
              <h3>Learn</h3>
              <p>
                Curated paths that build knowledge from fundamentals to advanced
                concepts, with clear milestones and practical goals.
              </p>
            </div>
            <div className="philosophy-card">
              <span className="philosophy-number">2</span>
              <h3>Understand</h3>
              <p>
                Deep comprehension over memorization. We design for concepts that
                stick and transfer, not short-term recall that fades.
              </p>
            </div>
            <div className="philosophy-card">
              <span className="philosophy-number">3</span>
              <h3>Practise</h3>
              <p>
                Real capability comes from doing. We embed practice directly into
                the learning journey so you build skill through repetition and
                application.
              </p>
            </div>
            <div className="philosophy-card">
              <span className="philosophy-number">4</span>
              <h3>Build</h3>
              <p>
                Every learning path culminates in a concrete project you can show,
                use, and extend. An idea without execution is a thought, not a
                capability.
              </p>
            </div>
            <div className="philosophy-card">
              <span className="philosophy-number">5</span>
              <h3>Grow</h3>
              <p>
                Learning is a lifelong journey, not a trophy case. We track what you
                can do, not just what you have finished, so your progress reflects
                your growing capability over time.
              </p>
            </div>
          </div>
        </section>

        <section className="section-ecosystem" data-motion-reveal="rise">
          <div className="section-header">
            <p className="eyebrow">Our Ecosystem</p>
            <h2>One ecosystem. A continuous journey.</h2>
          </div>
          <div className="ecosystem-grid">
            <div className="ecosystem-card">
              <div className="ecosystem-icon">📚</div>
              <h3>Learning Paths</h3>
              <p>
                Structured journeys from beginner to advanced, guiding you from
                first concepts to expert-level competence with curated resources
                and clear milestones.
              </p>
            </div>
            <div className="ecosystem-card">
              <div className="ecosystem-icon">🤖</div>
              <h3>AI Learning Companion</h3>
              <p>
                An AI partner that helps you understand, not just gives answers.
                Explanations, hints, debugging feedback, and reflection support.
              </p>
            </div>
            <div className="ecosystem-card">
              <div className="ecosystem-icon">💻</div>
              <h3>Practice & Assessment</h3>
              <p>
                Challenges that develop understanding and problem-solving, with
                immediate feedback and hints that guide you toward the right
                thinking.
              </p>
            </div>
            <div className="ecosystem-card">
              <div className="ecosystem-icon">🔨</div>
              <h3>Project Building</h3>
              <p>
                Connecting learning with real-world projects and practical work.
                Every path includes projects you can ship to your portfolio.
              </p>
            </div>
            <div className="ecosystem-card">
              <div className="ecosystem-icon">🗺️</div>
              <h3>TrisGraph</h3>
              <p>
                A visual representation of skills, progress, and demonstrated
                capabilities. See your learning network come alive and track your
                growth across domains.
              </p>
            </div>
          </div>
        </section>

        <section className="section-ai-philosophy" data-motion-reveal="rise">
          <div className="section-header">
            <p className="eyebrow">Our AI Philosophy</p>
            <h2>AI as a Thinking Partner, Not a Replacement</h2>
          </div>
          <p className="section-body">
            Infotris sees AI as a thinking partner — not a shortcut. The role of
            AI is to amplify human curiosity, not replace independent thought. We
            believe the goal of AI in learning should be greater capability, not
            dependency.
          </p>
          <ul className="ai-principles">
            <li>Help explain difficult concepts in multiple ways until understanding clicks.</li>
            <li>Provide hints and guidance that point you toward the right thinking, not the right answer.</li>
            <li>Help learners understand mistakes by reframing errors as learning opportunities.</li>
            <li>Encourage independent problem-solving by asking guiding questions rather than giving solutions.</li>
            <li>Review and improve practical work, offering feedback on approach and style.</li>
            <li>Support reflection and continuous learning by helping you connect what you have learned to what is next.</li>
          </ul>
        </section>

        <section className="section-audience" data-motion-reveal="rise">
          <div className="section-header">
            <p className="eyebrow">Who We are Building For</p>
            <h2>An inclusive ecosystem for everyone</h2>
          </div>
          <div className="audience-grid">
            <div className="audience-card">
              <h3>Students</h3>
              <p>
                University and high school students using Infotris to supplement
                their education, explore subjects not offered at school, and build
                practical skills alongside their studies.
              </p>
            </div>
            <div className="audience-card">
              <h3>Developers</h3>
              <p>
                Software developers learning new languages, frameworks, and
                architectures — not just syntax, but how to think, design, and build
                better software.
              </p>
            </div>
            <div className="audience-card">
              <h3>Learners</h3>
              <p>
                Anyone on a learning journey, from beginners taking their first
                steps to professionals upskilling or reskilling around their work.
              </p>
            </div>
            <div className="audience-card">
              <h3>Creators</h3>
              <p>
                People who want to turn ideas into tangible projects, with the
                skills and confidence to build and ship work that matters.
              </p>
            </div>
          </div>
        </section>

        <section className="section-vision" data-motion-reveal="rise">
          <div className="section-header">
            <p className="eyebrow">Our Vision</p>
            <h2>Making knowledge more accessible</h2>
          </div>
          <p className="section-body">
            A future where people can continuously learn, demonstrate their
            abilities, build meaningful things, and develop their potential without
            being restricted by traditional learning boundaries. Where the gap
            between having an idea and having the capability to execute it is
            narrow — not because information is easier to find, but because the
            system helps you grow into the person who can make it real.
          </p>
          <p className="section-body">
            We are building Infotris as a long-term ecosystem, not a short-term
            course. The journey from knowledge to capability to creation to impact
            is continuous, and Infotris is designed to accompany you at every
            stage.
          </p>
          <div className="vision-cta">
            <Link className="button button-primary" href="/about/">
              Start Your Journey
            </Link>
          </div>
        </section>
      </div>
    </PageMotion>
  );
}