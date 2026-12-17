import { useReveal } from '../../hooks/useReveal';
import styles from './About.module.css';

// Same order as the Skills section: vision, physical AI, then AI.
const AREAS = [
  {
    track: 'vision',
    name: 'Computer Vision',
    line: 'Detection, tracking, OCR and synthetic data.',
    tools: 'YOLO · OpenCV · DocTR',
    proof: [
      { label: 'Sim-to-real', href: '#project-sim2real' },
      { label: 'Tracking + Re-ID', href: '#project-cv-pipeline' },
    ],
  },
  {
    track: 'physical',
    name: 'Physical AI',
    line: 'Robot-learning policies, simulation and control.',
    tools: 'SmolVLA · LeRobot · MuJoCo · ROS 2',
    proof: [
      { label: 'Unified VLA', href: '#project-unified-vla' },
      { label: 'Project ARIA', href: '#project-aria' },
    ],
  },
  {
    track: 'applied',
    name: 'AI',
    line: 'LLM systems, RAG, fine-tuning and evaluation.',
    tools: 'LangChain · QLoRA · FastAPI',
    proof: [
      { label: 'HindiKrishi', href: '#project-hindikrishi' },
      { label: 'AuditLM', href: '#project-auditlm' },
    ],
  },
];

const About = () => {
  const { ref, revealClass } = useReveal();

  return (
    <section id="about" className="section" aria-labelledby="about-title">
      <div ref={ref} className={`container ${styles.grid} ${revealClass}`}>
        <h2 id="about-title" className="sr-only">About me</h2>
        <p className={styles.headline}>Fascinated by AI, computer vision and physical AI.</p>

        <div className={styles.left}>
          <div className={styles.body}>
            <p>
              I’m Md Ehtasham Nabi, a founding member at Ksham, where I build the AI for live
              proctoring and adaptive interviews. Before that I interned at ISRO and SmartEnsure.
            </p>
            <p>
              Physical AI is what excites me most: models that leave the screen and act on a
              robot. That starts with computer vision, so most of my work is perception, with
              LLMs and fine-tuning on the AI side. I test in simulation first, then on hardware.
            </p>
          </div>

          <div className={`${styles.area} ${styles.edu}`}>
            <div className={styles.areaHead}>
              <span className={styles.eduLabel}>Education</span>
              <span className={styles.areaNo}>Graduated 2026</span>
            </div>
            <p className={styles.eduDegree}>B.E., Computer Science & Engineering</p>
            <p className={styles.areaLine}>MVJ College of Engineering, Bengaluru</p>
            <p className={styles.areaTools}>Nov 2022 – Oct 2026</p>
          </div>
        </div>

        <ul className={styles.areas} aria-label="What I work on">
          {AREAS.map((a, i) => (
            <li key={a.track} className={styles.area} data-track={a.track}>
              <div className={styles.areaHead}>
                <span className={`track ${styles.areaName}`} data-track={a.track}>{a.name}</span>
                <span className={styles.areaNo} aria-hidden="true">0{i + 1}</span>
              </div>
              <p className={styles.areaLine}>{a.line}</p>
              <p className={styles.areaTools}>{a.tools}</p>
              <p className={styles.areaProof}>
                <span className={styles.proofLabel}>See</span>
                {a.proof.map((p) => (
                  <a key={p.href} href={p.href}>
                    {p.label}
                  </a>
                ))}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default About;
