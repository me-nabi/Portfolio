import { skillsData } from '../../data/skills';
import { TRACKS } from '../../data/site';
import { useReveal } from '../../hooks/useReveal';
import styles from './Skills.module.css';

const Skills = () => {
  const { ref, revealClass } = useReveal({ threshold: 0.05 });

  return (
    <section id="skills" className="section" aria-labelledby="skills-title">
      <div ref={ref} className={`container ${revealClass}`}>
        <header className="section-head">
          <span className="section-index">04 / Skills</span>
          <h2 id="skills-title" className="section-title">Skills</h2>
          <p className="section-lede">Each tool is listed with where I used it.</p>
        </header>

        <div className={styles.grid}>
          {skillsData.map((group) => (
            <section key={group.id} className={styles.group} aria-labelledby={`skills-${group.id}`}>
              <div className={styles.groupHead}>
                <h3 id={`skills-${group.id}`} className={styles.groupTitle}>
                  {group.title}
                </h3>
                {group.track && (
                  <span className="track" data-track={group.track}>
                    {TRACKS[group.track].short}
                  </span>
                )}
              </div>
              <ul className={styles.list}>
                {group.items.map((s) => (
                  <li key={s.name} className={styles.row}>
                    <span className={styles.name}>{s.name}</span>
                    {s.where && <span className={styles.where}>{s.where}</span>}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Skills;
