import PageMotion from "@/components/PageMotion";
import styles from "@/app/about/about.module.css";

export default function AboutPage() {
  return (
    <PageMotion variant="home">
      <div className={styles.pageContainer}>
        <section className={styles.sectionIdentity} data-motion-reveal="rise">
          <p className={styles.eyebrow}>Our Identity</p>
          <h2>Infotris</h2>
        </section>

        <section className={styles.sectionProblem} data-motion-reveal="rise">
          <p className={styles.eyebrow}>The Problem</p>
          <h2>Information alone does not guarantee capability</h2>
        </section>

        <section className={styles.sectionPhilosophy} data-motion-reveal="rise">
          <p className={styles.eyebrow}>Our Philosophy</p>
          <h2>Learn � Understand � Practise � Build � Grow</h2>
        </section>

        <section className={styles.sectionEcosystem} data-motion-reveal="rise">
          <p className={styles.eyebrow}>Our Ecosystem</p>
          <h2>One ecosystem. A continuous journey.</h2>
        </section>

        <section className={styles.sectionFounder} data-motion-reveal="rise">
          <h2>The Person Behind Infotris</h2>
          <p>Suryansh</p>
        </section>

        <section className={styles.sectionAiPhilosophy} data-motion-reveal="rise">
          <p className={styles.eyebrow}>Our AI Philosophy</p>
          <h2>AI as a Thinking Partner, Not a Replacement</h2>
        </section>

        <section className={styles.sectionAudience} data-motion-reveal="rise">
          <p className={styles.eyebrow}>Who We are Building For</p>
          <h2>An inclusive ecosystem for everyone</h2>
        </section>

        <section className={styles.sectionVision} data-motion-reveal="rise">
          <h2>Making knowledge more accessible</h2>
        </section>
      </div>
    </PageMotion>
  );
}