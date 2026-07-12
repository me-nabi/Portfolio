import { useState, useEffect, useRef } from 'react';
import { projectsData } from '../../data/projects';
import { useReveal } from '../../hooks/useReveal';
import styles from './Projects.module.css';

// Must stay in step with the card-scan-sweep animation in Projects.module.css.
const SCAN_MS = 650;

const ExternalIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="13" height="13" aria-hidden="true">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
    <polyline points="15 3 21 3 21 9"></polyline>
    <line x1="10" y1="14" x2="21" y2="3"></line>
  </svg>
);

const Projects = () => {
  const { ref, className } = useReveal();
  const [viewMode, setViewMode] = useState('featured'); // 'featured' or 'grid'
  const [flipped, setFlipped] = useState({});
  const [scanning, setScanning] = useState({});
  const scanTimers = useRef({});

  // Clicking a card sweeps a scan line across it, then flips to the case study.
  // Clicking a flipped card just flips straight back — no second scan.
  const scanAndFlip = (id) => {
    if (flipped[id]) {
      setFlipped((prev) => ({ ...prev, [id]: false }));
      return;
    }
    if (scanning[id]) return;

    setScanning((prev) => ({ ...prev, [id]: true }));
    scanTimers.current[id] = setTimeout(() => {
      setScanning((prev) => ({ ...prev, [id]: false }));
      setFlipped((prev) => ({ ...prev, [id]: true }));
    }, SCAN_MS);
  };

  useEffect(() => {
    const timers = scanTimers.current;
    return () => Object.values(timers).forEach(clearTimeout);
  }, []);

  const toggleView = () => {
    Object.values(scanTimers.current).forEach(clearTimeout);
    setFlipped({}); // never leave a card mid-flip when the layout changes
    setScanning({});
    setViewMode((prev) => (prev === 'featured' ? 'grid' : 'featured'));
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ignore the shortcut while the user is typing in a field.
      if (e.target.closest('input, textarea, select, [contenteditable]')) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key.toLowerCase() === 'm') toggleView();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <section id="inference" ref={ref} className={className}>
      <div className="section-inner">
        <div className="section-header-row">
            <div className="section-heading">
                <h2 className="section-title">
                    <span className="section-num">02.</span> Projects
                </h2>
                <span className="section-alias">// inference_outputs</span>
            </div>
            <span className="section-comment">
                // what the model produced — projects in production
            </span>
        </div>

        <div className={styles.projectsStateBar}>
            <div className={styles.stateDot}></div>
            <span className={styles.projectsStateText}>
              {viewMode === 'featured' ? 'mode: FEATURED_HIGHLIGHTS' : 'mode: FULL_GRID_VIEW'}
            </span>
            <button type="button" className={styles.stateHint} onClick={toggleView}>
              {viewMode === 'featured'
                ? '// showing: featured_runs[2] // press M to toggle'
                : '// showing: all_runs // press M to toggle'}
            </button>
        </div>

        <div className={viewMode === 'featured' ? styles.projectsFeaturedMode : styles.projectsGridMode}>
            {projectsData.map((project, index) => (
                <div
                  key={project.id}
                  className={`${styles.projectItem} ${!project.featured ? styles.compactOnly : ''}`}
                >
                    {/* FEATURED CASE CARD (hidden in grid mode) */}
                    <div className={styles.caseCardInner}>
                        <div className={styles.caseLeft}>
                            <div className={styles.caseMeta}>
                                <span className={`${styles.statusBadge} ${project.badge === 'DEPLOYED' ? styles.deployed : styles.training}`}>
                                    {project.badge}
                                </span>
                            </div>
                            <h3 className={styles.caseTitle}>{project.title}</h3>
                            <div className={styles.caseTags}>
                                {project.tags.map((tag) => (
                                    <span key={tag} className={styles.ctag}>{tag}</span>
                                ))}
                            </div>
                            <div className={styles.caseLinks}>
                                {project.demo && (
                                    <a
                                      href={project.demo}
                                      target="_blank"
                                      rel="noreferrer"
                                      className={`${styles.caseLink} ${styles.demoLink}`}
                                    >
                                        ▶ live_demo
                                    </a>
                                )}
                                <a
                                  href={project.link}
                                  target="_blank"
                                  rel="noreferrer"
                                  className={styles.caseLink}
                                >
                                    &lt;/&gt; source
                                </a>
                            </div>
                            <div className={styles.caseWatermark}>{`0${index + 1}`}</div>
                        </div>
                        <div className={styles.caseRight}>
                            <div className={styles.caseBlock}>
                                <span className={`${styles.caseLabel} ${styles.problem}`}>THE PROBLEM</span>
                                <p>{project.problem}</p>
                            </div>
                            <div className={styles.caseBlock}>
                                <span className={`${styles.caseLabel} ${styles.approach}`}>THE APPROACH</span>
                                <p>{project.approach}</p>
                            </div>
                            <div className={styles.caseBlock}>
                                <span className={`${styles.caseLabel} ${styles.result}`}>THE RESULT</span>
                                <p className={styles.resultText}>{project.result}</p>
                            </div>
                        </div>
                    </div>

                    {/* COMPACT FLIP CARD (hidden in featured mode). Click sweeps a
                        scan line across the card, then flips to the case study. */}
                    <div
                      className={`${styles.flipCard} ${flipped[project.id] ? styles.flipped : ''} ${scanning[project.id] ? styles.scanning : ''}`}
                      onClick={() => scanAndFlip(project.id)}
                      onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              scanAndFlip(project.id);
                          }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-pressed={!!flipped[project.id]}
                      aria-label={`${project.compactTitle} — ${flipped[project.id] ? 'close details' : 'inspect details'}`}
                    >
                        {scanning[project.id] && <div className={styles.cardScanLine} />}

                        {/* FRONT FACE */}
                        <div className={styles.flipFront}>
                            <div className={styles.compactTop}>
                                <span className={styles.compactTitle}>{project.compactTitle}</span>
                                <span className={`${styles.statusBadge} ${project.badge === 'DEPLOYED' ? styles.deployed : styles.training} ${styles.small}`}>
                                    {project.badge}
                                </span>
                            </div>
                            <p className={styles.compactDesc}>{project.compactDesc}</p>
                            <div className={styles.compactTags}>
                                {project.tags.slice(0, 6).map((tag) => (
                                    <span key={tag} className={styles.ctag}>{tag}</span>
                                ))}
                            </div>
                            <div className={styles.flipFrontFooter}>
                                <span className={styles.flipHint}>// click to inspect ▶</span>
                                <a
                                  href={project.demo || project.link}
                                  target="_blank"
                                  rel="noreferrer"
                                  className={`${styles.cardGithubLink} ${styles.frontGithub}`}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                    <ExternalIcon />
                                    <span>{project.demo ? 'view project' : 'source'}</span>
                                </a>
                            </div>
                        </div>

                        {/* BACK FACE */}
                        <div className={styles.flipBack}>
                            <div className={styles.flipBackHeader}>
                                <span className={`${styles.flipHint} ${styles.backHint}`}>// click to close ◀</span>
                                <a
                                  href={project.demo || project.link}
                                  target="_blank"
                                  rel="noreferrer"
                                  className={`${styles.cardGithubLink} ${styles.backGithub}`}
                                  onClick={(e) => e.stopPropagation()}
                                >
                                    <ExternalIcon />
                                    <span>{project.demo ? 'View Project ↗' : 'Source ↗'}</span>
                                </a>
                            </div>

                            <div className={`${styles.flipBackLabel} ${styles.problemLabel}`}>THE PROBLEM</div>
                            <p className={styles.flipBackText}>{project.shortProblem || project.problem}</p>

                            <div className={`${styles.flipBackLabel} ${styles.approachLabel}`}>THE APPROACH</div>
                            <p className={styles.flipBackText}>{project.shortApproach || project.approach}</p>

                            <div className={`${styles.flipBackLabel} ${styles.resultLabel}`}>THE RESULT</div>
                            <p className={styles.flipBackResult}>{project.shortResult || project.result}</p>
                        </div>
                    </div>
                </div>
            ))}
        </div>

        {/* TOGGLE BUTTON */}
        <div className={styles.projectsToggleWrap}>
            <button className={styles.projectsToggleBtn} onClick={toggleView}>
                <span className={styles.togglePrompt}>&gt;_</span>
                <span>{viewMode === 'featured' ? 'load_more_outputs()' : 'collapse_outputs()'}</span>
            </button>
        </div>

      </div>
    </section>
  );
};

export default Projects;