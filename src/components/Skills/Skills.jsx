import { useState, useEffect, useRef } from 'react';
import { skillsData } from '../../data/skills';
import { useReveal } from '../../hooks/useReveal';
import styles from './Skills.module.css';

const termLines = [
    { type: 'cmd', text: 'pip install -r requirements.nabi.txt', delay: 400 },
    { type: 'info', text: 'resolving package graph...', delay: 800 },
    { type: 'pkg', text: 'fetch python@3.11... ok', delay: 400 },
    { type: 'pkg', text: 'fetch pytorch@2.1... ok', delay: 300 },
    { type: 'pkg', text: 'fetch langchain@0.1... ok', delay: 300 },
    { type: 'info', text: 'compiling core modules...', delay: 600 },
    { type: 'warn', text: 'WARN: bypassing standard limits...', delay: 500 },
    { type: 'ok', text: '✓ All dependencies successfully injected.', delay: 800 }
];

const Skills = () => {
  const { ref, className, isVisible } = useReveal({ threshold: 0.2 });
  const [linesShown, setLinesShown] = useState([]);
  // A ref, not state — putting this in the dep array would re-fire the effect
  // the moment it flips and cancel the animation it just started.
  const hasRun = useRef(false);
  const bodyRef = useRef(null);

  useEffect(() => {
    if (!isVisible || hasRun.current) return;
    hasRun.current = true;

    let cancelled = false;
    const timers = [];

    const run = async () => {
      for (const line of termLines) {
        await new Promise((r) => timers.push(setTimeout(r, line.delay)));
        if (cancelled) return;
        setLinesShown((prev) => [...prev, line]);
        if (bodyRef.current) {
          bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
        }
      }
    };
    run();

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, [isVisible]);

  const isComplete = linesShown.length === termLines.length;

  return (
    <section id="stack" ref={ref} className={className}>
      <div className="section-inner">
        <div className="section-header-row">
            <div className="section-heading">
                <h2 className="section-title">
                    <span className="section-num">03.</span> Skills &amp; Stack
                </h2>
                <span className="section-alias">// model.dependencies</span>
            </div>
            <span className="section-comment">
                // pip freeze — every package traced to the work that used it
            </span>
        </div>

        <div className={styles.depsLayout}>
            {/* Terminal Left */}
            <div className={styles.depsTerminal}>
                <div className={styles.depsTerminalBar}>
                    <div className={`${styles.termDot} ${styles.red}`}></div>
                    <div className={`${styles.termDot} ${styles.yellow}`}></div>
                    <div className={`${styles.termDot} ${styles.green}`}></div>
                    <span className={styles.termTitle}>root@ai-env:~</span>
                </div>
                <div className={styles.depsTerminalBody} ref={bodyRef}>
                    {linesShown.map((line, idx) => (
                        <div key={idx} className={`${styles.termLine} ${styles[line.type]} ${styles.visible}`}>
                            {line.type === 'cmd' && <span className={styles.termPrompt}>$&gt;</span>}
                            {line.text}
                            {line.type === 'info' && <span className={styles.termMiniBar}> [||||    ]</span>}
                        </div>
                    ))}
                    {!isComplete && (
                        <div className={`${styles.termLine} ${styles.cmd} ${styles.visible}`}>
                            <span className={styles.termPrompt}>$&gt;</span>
                            <span className={styles.termCursor}></span>
                        </div>
                    )}
                </div>
            </div>

            {/* requirements.txt Right */}
            <div className={styles.depsConfig}>
                <div className={styles.configFileHeader}>
                    <span className={styles.configFilename}>requirements.nabi.txt</span>
                    <span className={styles.configVersion}># usage — where it shipped</span>
                </div>

                {skillsData.map((cat) => (
                    <div key={cat.groupLabel} className={styles.configGroup}>
                        <div className={styles.configGroupLabel}>{cat.groupLabel}</div>
                        {cat.skills.map((skill) => (
                            <div key={skill.name} className={styles.skillRow}>
                                <span className={styles.skillName}>{skill.name}</span>
                                <span className={styles.skillVer}>{skill.ver}</span>
                                {skill.usage && (
                                    <span className={styles.skillUsage}># {skill.usage}</span>
                                )}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
      </div>
    </section>
  );
};

export default Skills;