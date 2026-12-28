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

        <section className="section-founder" data-motion-reveal="rise">
          <div className="founder-section">
            <div className="founder-portrait">
              <div className="portrait-image">
                <svg
                  aria-hidden="true"
                  className="portrait-svg"
                  viewBox="0 0 200 200"
                  width="180"
                  height="180"
                >
                  <circle cx="100" cy="100" r="90" fill="#181a24" />
                  <text
                    x="100"
                    y="110"
                    text-anchor="middle"
                    fill="#8892b0"
                    fontFamily="Inter, sans-serif"
                    fontSize="32"
                    fontWeight="500"
                  >
                    SS
                  </text>
                </svg>
              </div>
              <div className="portrait-fallback">
                <span className="fallback-text">Suryansh</span>
              </div>
            </div>

            <div className="founder-bio">
              <h2>The Person Behind Infotris</h2>

              <p className="founder-name">Suryansh</p>
              <p className="founder-role">Founder of Infotris</p>

              <p className="founder-story">
                Infotris originated from a problem that many learners experience:
                tutorial hell and the lack of direction in learning.
              </p>

              <p className="founding-idea">
                Knowledge is everywhere. Direction is not.
              </p>

              <p className="founder-description">
                There is an enormous amount of knowledge available online, but finding
                the right direction and turning that knowledge into practical capability
                is difficult. Infotris was envisioned as an ecosystem that helps people
                move beyond passively consuming information and develop real
                understanding, practical skills and the ability to build meaningful
                things.
              </p>
            </div>

            <div className="founder-social">
              <h3>Say hello</h3>

              <div className="social-links">
                <a
                  aria-label="GitHub profile"
                  className="social-link"
                  href="https://github.com/suryansh-cse"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg
                    aria-hidden="true"
                    className="social-icon"
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="currentColor"
                      d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 7.36 8.207 5.807.599-.262.863-.48.863-.603-3.337.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-2.357-1.333-2.357-.663-.082-.74.016-7.26 4.041-4.011 2.291-6.325 1.658-6.325 1.658-.546 1.391.177 2.457.805 2.457.673a6.686 6.686 0 0 0 3.302.443 6.54 6.54 0 0 0 .697-3.238 6.516 6.516 0 0 0-3.067-3.095l-.082-.45.082-.45a5.479 5.479 0 0 0-.44-3.301 5.55 5.55 0 0 0-3.067-1.314l-.786.57A5.548 5.548 0 0 0 4 11.425l-.78-.39A7.027 7.027 0 0 0 1 8.243v4.794a7.026 7.026 0 0 0 1.406 4.993l.373.283a7.028 7.028 0 0 0 3.16 1.195l.38 1.178c.53-.823 1.233-1.476 2.333-1.476 1.393 0 2.608.83 3.222.83.512 0 .926-.117 1.23-.19l.003-.122c.802 1.845 3.233 2.49 4.796 2.49 3.666 0 4.657-1.813 4.657-5.934 0-2.023-.57-3.413-1.333-4.288-1.105.42-1.131.437-1.131.753 0 .34.1.5.1 1.039-1.787-.205-3.648-1.375-3.648-3.957 0-1.316.464-2.339 1.225-3.133-.125-.138-.25-.258-.373-.373a3.718 3.718 0 0 0-.362-.362l-.45-.082l-.45.082a3.697 3.697 0 0 0-.373.362l-.082.45a5.048 5.048 0 0 1-.148 3.184l.082.45a5.05 5.05 0 0 1 .373 3.3zM12 2.165c3.032 0 5.5 2.467 5.5 5.5 0 3.033-2.468 5.5-5.5 5.5-3.033 0-5.5-2.467-5.5-5.5 0-3.032 2.467-5.5 5.5-5.5z"
                    />
                  </svg>
                  <span className="social-label">GitHub</span>
                </a>

                <a
                  aria-label="LinkedIn profile"
                  className="social-link"
                  href="#"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg
                    aria-hidden="true"
                    className="social-icon"
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="currentColor"
                      d="M20.447 20.452h-3.55 count 10.19 c-.702 1.275-1.527 2.426-2.47 3.173-.39 1.527-.925 2.378-1.53 2.378-1.5 0-2.458-1.292-2.968-2.094-.508-.797-.508-1.66 0-2.448l3.556-.775c.718.506 1.527.753 2.366.606 1.568-.28 2.418-1.27 2.418-2.857 0-1.566-.86-2.694-2.266-2.694-1.397 0-2.267.923-2.266 2.694l3.516 1.264c.173.062.318.093.453.12.12.023.236.035.339.027 6.167-2.295 9.365-5.007 9.598-5.332.336-.481.505-1.108.505-1.809v-3.868c0-2.287-1.543-3.968-3.863-3.968-1.735 0-2.85.818-3.094 1.253h.028c.189 1.05.392 2.01.573 2.848l-3.305 5.088 4.264 1.3c.482 1.23.917 2.49 1.257 3.709 1.53 4.117-1.113 6.603-5.238 6.885-1.253.076-2.517-1.19-3.215-2.737-.5-.495-.753-1.13-.753-1.809v-3.868c0-2.168 1.418-3.723 3.618-3.723 2.43 0 3.573 2.086 3.573 4.754 0 1.26-.32 2.357-1.08 3.263l3.465 1.206c-.007.183-.012.368-.012.556 0 3.965-3.215 7.16-7.16 7.16-1.19 0-2.294-.225-3.324-.68-.6-.275-1.26-.383-1.865-.383-1.528 0-2.648 1.22-2.648 2.875 0 1.527.808 2.513 2.273 2.513 1.25 0 2.358-.507 3.136-1.266l-.037-.142zM12 6.804a4.796 4.796 0 1 0 0-9.592 4.796 4.796 0 0 0 0 9.592z"
                    />
                  </svg>
                  <span className="social-label">LinkedIn</span>
                </a>

                <a
                  aria-label="Twitter/X profile"
                  className="social-link"
                  href="#"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg
                    aria-hidden="true"
                    className="social-icon"
                    viewBox="0 0 24 24"
                  >
                    <path
                      fill="currentColor"
                      d="M12.55 2.77a.941.941 0 0 1 .3 1.23l.098.264.07.165a4.493 4.493 0 0 1 1.178 2.057 4.5 4.5 0 0 1-.53 2.218l-.046.133.043.265a2.666 2.666 0 0 1-.37 1.23h-.045a4.567 4.567 0 0 1-1.53-.588l-.069-.17a2.658 2.658 0 0 1-.288-.855l-.053-.155-.048-.154a2.617 2.617 0 0 1-.26-.855l-.047-.138a4.436 4.436 0 0 1-1.13-.456l-.055-.145-.066-.168a2.588 2.588 0 0 1-.252-.795l-.023-.083-.046-.137a2.49 2.49 0 0 1-.227-.758l-.041-.126.002-.204a2.371 2.371 0 0 1-.163-.658l-.029-.117.018-.23a2.26 2.26 0 0 1-.157-.578l-.03-.13-.037-.144a2.164 2.164 0 0 1-.142-.56l-.032-.122.003-.212a2.067 2.067 0 0 1-.118-.518l-.048-.152a1.997 1.997 0 0 1-.107-.48l-.036-.133a1.85 1.85 0 0 1-.095-.448l-.016-.071a1.646 1.646 0 0 1-.066-.375l-.02-.092a1.472 1.472 0 0 1-.049-.335l-.012-.068.002-.15a1.55 1.55 0 0 1 .051-.443l-.014-.071.002-.154a1.468 1.468 0 0 1 .056-.456l.004-.156a1.373 1.373 0 0 1 .04-.446l-.001-.07.006-.16a1.295 1.295 0 0 1 .039-.438l-.002-.072a1.158 1.158 0 0 1 .021-.37l-.003-.089a.965.965 0 0 1 .01-.348l-.004-.097a.85.85 0 0 1-.006-.336l-.003-.098.001-.138a.72.72 0 0 1 .004-.318l-.001-.082a.6 .6 0 0 1 .003-.288l-.001-.076.006-.169a.499.499 0 0 1 .046-.352l.006-.169a.381.381 0 0 1 .027-.317l.003-.087.005-.134a.31.31 0 0 1 .024-.268l.003-.085.007-.133a.281.281 0 0 1 .02-.238l.003-.085.009-.154a.255.255 0 0 1 .034-.225l.006-.09.01-.154a.235.235 0 0 1 .033-.218l.006-.09.013-.146a.22.22 0 0 1 .035-.188l.006-.086.014-.148a.2.2 0 0 1 .036-.168l.006-.082.015-.153a.182.182 0 0 1 .036-.158l.003-.079.016-.153a.156.156 0 0 1 .027-.14l.002-.076.017-.154a.131.131 0 0 1 .02-.131l.003-.074.017-.153a.114.114 0 0 1 .017-.118l.003-.07.017-.155a.096.096 0 0 1 .009-.121l.002-.075.016-.153a.08.08 0 0 1 .007-.129l.002-.08.016-.153a.053.053 0 0 1 .005-.118l.002-.073.015-.152a.01.01 0 0 1 .003-.092.003-.066.003-.052.003-.042.003-.024.003 0 0 1 .003 0l.003-.06a.026.026 0 0 1 .003-.034.026.026 0 0 1 0-.016l-.003-.054.003-.05.003-.042.003-.02.003 0 0 1 .003 0l-.003-.046.003-.03.003-.01.003 0 0 1 .003 0z"
                    />
                  </svg>
                  <span className="social-label">Twitter/X</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="section-ai-philosophy" data-motion-reveal="rise">
          <div className="section-header">
            <p className="eyebrow">Our AI Philosophy</p>
            <h2>AI as a Thinking Partner, Not a Replacement</h2>
          </div>
          <p className="section-body">
            Infotris sees AI as a thinking partner - not a shortcut. The role of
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
                architectures - not just syntax, but how to think, design, and build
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
            narrow - not because information is easier to find, but because the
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