import { useState } from 'react';
import { experienceData } from '../../data/experience';
import { useReveal } from '../../hooks/useReveal';
import styles from './Experience.module.css';

const Experience = () => {
  const { ref, className } = useReveal();
  const [openEpoch, setOpenEpoch] = useState(
    experienceData[0]?.id // latest role open by default
  );

  const toggleEpoch = (id) => {
    setOpenEpoch(openEpoch === id ? null : id);
  };

  return (
    <section id="training" ref={ref} className={className}>
        <div className="section-inner">
            <div className="section-header-row">
                <div className="section-heading">
                    <h2 className="section-title">
                        <span className="section-num">01.</span> Experience
                    </h2>
                    <span className="section-alias">// training_runs</span>
                </div>
                <span className="section-comment">
                    // git log — career history as model training epochs
                </span>
            </div>

            <div className={styles.timelineContainer}>
                {experienceData.map((exp) => (
                    <div key={exp.id} className={styles.epochRow}>
                        <div className={styles.epochLabel}>
                            <span className={styles.epochTag}>EPOCH {exp.id}</span>
                            <div className={`${styles.epochLine} ${styles.visible}`}></div>
                        </div>

                        <div
                            className={`${styles.epochCard} ${exp.active ? styles.current : ''} ${openEpoch === exp.id ? styles.open : ''}`}
                            onClick={() => toggleEpoch(exp.id)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    toggleEpoch(exp.id);
                                }
                            }}
                            role="button"
                            tabIndex={0}
                            aria-expanded={openEpoch === exp.id}
                            aria-label={`${exp.role} at ${exp.company}`}
                        >
                            <div className={styles.epochCardHeader}>
                                <div className={styles.epochCardTitle}>
                                    <h3 className={styles.epochRole}>
                                        {exp.role} 
                                        {exp.active && <span className={styles.activeBadge}>● ACTIVE</span>}
                                    </h3>
                                    {exp.link ? (
                                        <a
                                          href={exp.link}
                                          target="_blank"
                                          rel="noreferrer"
                                          className={`${styles.epochCompany} ${styles.epochCompanyLink}`}
                                          onClick={(e) => e.stopPropagation()}
                                        >
                                            {exp.company} ↗
                                        </a>
                                    ) : (
                                        <span className={styles.epochCompany}>{exp.company}</span>
                                    )}
                                </div>
                                <div className={styles.epochDate}>
                                    batch: {exp.date} <span className={styles.commitHash}>{exp.hash}</span>
                                    {exp.location && <span className={styles.epochLocation}>{exp.location}</span>}
                                </div>
                                <div className={styles.epochArrow}>▶</div>
                            </div>

                            <div className={styles.epochCardBody}>
                                <div className={styles.epochDetails}>
                                    <div className={styles.epochComment}>// weights_updated</div>
                                    <ul className={styles.epochBullets}>
                                        {exp.bullets.map((b, i) => (
                                            <li key={i}>{b}</li>
                                        ))}
                                    </ul>
                                    <div className={styles.epochTags}>
                                        {exp.tags.map((tag, i) => (
                                            <span key={i} className={styles.tag}>{tag}</span>
                                        ))}
                                    </div>
                                    <div className={styles.epochMetric}>
                                        <span className={styles.metricLabel}>eval_metric:</span>
                                        <span className={styles.metricValue}>{exp.metric}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    </section>
  );
};

export default Experience;
