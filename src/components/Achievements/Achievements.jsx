import { useState } from 'react';
import { achievementsData } from '../../data/achievements';
// TODO: certifications UI — data lives in ../../data/achievements (certificationsData).
// Re-enable the commented block at the bottom of this file once the certificate
// links are real (they are currently placeholder "#" hrefs).
import { useReveal } from '../../hooks/useReveal';
import styles from './Achievements.module.css';

const Achievements = () => {
  const { ref, className } = useReveal();
  const [showAllWins, setShowAllWins] = useState(false);

  // Collapsed shows the two headline wins; expanded shows everything at once,
  // all rendered at the same size.
  const visibleHackathons = showAllWins ? achievementsData : achievementsData.slice(0, 2);
  const hiddenCount = achievementsData.length - 2;

  return (
    <section id="arsenal" ref={ref} className={className}>
        <div className="section-inner">
            <div className="section-header-row">
                <div className="section-heading">
                    <h2 className="section-title">
                        <span className="section-num">04.</span> Achievements
                    </h2>
                    <span className="section-alias">// eval_metrics</span>
                </div>
                <span className="section-comment">
                    // verified achievements — runtime credentials
                </span>
            </div>

            {/* HACKATHONS */}
            <p className={styles.tierLabel} style={{ marginTop: '2rem', marginBottom: '1.5rem' }}>
                Hackathons &amp; Wins
            </p>
            
            {/* Collapsed: 2 featured landscape cards.
                Expanded: every win in one uniform portrait grid — the featured
                two included, so nothing is left oversized next to the rest. */}
            <div className={showAllWins ? styles.hackathonsPortrait : styles.hackathonsLandscape}>
                {visibleHackathons.map((hack) => {
                  // Only a card with a real destination is a link. It used to
                  // always be an <a>, falling back to href="#" with
                  // target="_blank" — which reopened the site in a new tab.
                  const Card = hack.link ? 'a' : 'div';
                  const linkProps = hack.link
                    ? { href: hack.link, target: '_blank', rel: 'noreferrer' }
                    : {};

                  return (
                    <Card
                      key={hack.id}
                      {...linkProps}
                      className={`${styles.hackCard} ${hack.link ? styles.hackCardLink : ''} ${showAllWins ? styles.portraitCard : styles.landscapeCard}`}
                    >
                        <div className={styles.hackImageWrap}>
                            {hack.image ? (
                                <img src={hack.image} alt={hack.alt || hack.name} loading="lazy" decoding="async" />
                            ) : (
                                <div className={styles.hackImgPlaceholder}>
                                    <span className={styles.hackImgIcon}>🏆</span>
                                    <span className={styles.hackImgLabel}>image_pending</span>
                                </div>
                            )}
                            {/* One rank badge per card — this used to render up to three. */}
                            <div className={`${styles.hackRankBadge} ${styles[hack.placeColor]}`}>{hack.place}</div>
                        </div>
                        <div className={styles.hackContent}>
                            <div className={styles.hackContentTop}>
                                <div className={styles.hackTitleRow}>
                                    <span className={styles.hackTrophy}>{hack.trophy}</span>
                                    <h4 className={styles.hackName}>{hack.name}</h4>
                                </div>
                                <span className={showAllWins ? styles.hackOrgSmall : styles.hackOrg}>
                                    {hack.org || hack.orgSmall}
                                </span>
                                {hack.team && <span className={styles.hackTeam}>{hack.team}</span>}
                                {hack.desc && <p className={styles.hackDesc}>{hack.desc}</p>}
                                <div className={styles.hackTags}>
                                    {(hack.tags || []).map((tag) => (
                                        <span key={tag} className={styles.tag}>{tag}</span>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </Card>
                  );
                })}
            </div>

            {/* Toggle Button */}
            <div className={styles.winsMoreWrap}>
                <button 
                  className={styles.winsToggleBtn} 
                  onClick={() => setShowAllWins(!showAllWins)}
                >
                    <span className={styles.togglePrompt}>&gt;</span> 
                    {showAllWins ? 'collapse_logs()' : 'fetch_all_records()'}
                    <span className={styles.winsCountBadge}>{showAllWins ? '-' : `+${hiddenCount}`}</span>
                </button>
            </div>

            {/* ─────────────────────────────────────────────────────────────
              CERTIFICATIONS — parked for now, switch on later.

              To enable:
                1. Add real `link` values in data/achievements.js
                   (they are all "#" placeholders right now).
                2. Re-add `certificationsData` to the import at the top.
                3. Uncomment the block below.

            <p className={styles.tierLabel} style={{ marginTop: '3rem', marginBottom: '1.5rem' }}>
                // certifications[]
            </p>

            <div className={styles.certGrid}>
                {certificationsData.map((cert) => (
                    <a
                      key={cert.name}
                      href={cert.link}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.certCard}
                    >
                        <span className={styles.certIssuer}>{cert.issuer}</span>
                        <span className={styles.certName}>{cert.name}</span>
                        <span className={styles.certYear}>{cert.year}</span>
                    </a>
                ))}
            </div>
            ───────────────────────────────────────────────────────────── */}

        </div>
    </section>
  );
};

export default Achievements;
