import { useEffect, useMemo, useRef, useState } from 'react';
import { projectsData } from '../../data/projects';
import { TRACKS } from '../../data/site';
import { useReveal } from '../../hooks/useReveal';
import { AwardIcon, LinkKindIcon, LockIcon, PlayIcon } from '../Icons';
import ProjectChart from './ProjectChart';
import styles from './Projects.module.css';

// Collapsed view: this many media rows and compact cards (per filter = all).
const INITIAL_ROWS = 4;
const INITIAL_CARDS = 3;
const FILTERS = [
  { key: 'all', label: 'All' },
  ...Object.entries(TRACKS).map(([key, t]) => ({ key, label: t.label })),
];

/**
 * Autoplaying, muted demo clip that only plays while on screen.
 * In projects.js use either `src: '/images/projects/demo.mp4'` or a list of
 * `sources` (webm + mp4). A GIF works as `type: 'image'`.
 */
const DemoVideo = ({ media }) => {
  const ref = useRef(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.25 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className={styles.media}
      poster={media.poster}
      muted
      loop
      playsInline
      preload="none"
      controls={false}
      aria-label={media.alt}
      style={{ aspectRatio: media.aspect }}
    >
      {(media.sources || [{ src: media.src }]).map((s) => (
        <source key={s.src} src={s.src} type={s.type} />
      ))}
    </video>
  );
};

/**
 * A YouTube clip that behaves like the local demo videos: the poster shows
 * first, the player is only created once the card is on screen, then it plays
 * muted and pauses again when scrolled away. With reduced motion it waits for
 * a click. youtube-nocookie avoids tracking cookies until the visitor plays.
 */
const YT_ORIGIN = 'https://www.youtube-nocookie.com';

const YouTubeClip = ({ media }) => {
  const boxRef = useRef(null);
  const frameRef = useRef(null);
  const inView = useRef(false);
  const [live, setLive] = useState(false);
  const [ready, setReady] = useState(false);

  const send = (func) =>
    frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), YT_ORIGIN);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(
      ([e]) => {
        inView.current = e.isIntersecting;
        if (e.isIntersecting) {
          if (!reduce) setLive(true);
          send('playVideo');
        } else send('pauseVideo');
      },
      { threshold: 0.45 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const params = new URLSearchParams({
    autoplay: '1',
    mute: '1',
    playsinline: '1',
    rel: '0',
    modestbranding: '1',
    enablejsapi: '1',
    start: String(media.start || 0),
  });

  return (
    <div ref={boxRef} className={styles.yt} style={{ aspectRatio: media.aspect || '16 / 9' }}>
      <img
        className={`${styles.media} ${styles.ytPoster}`}
        src={media.poster}
        alt={live ? '' : media.alt}
        loading="lazy"
        decoding="async"
      />
      {live ? (
        <iframe
          ref={frameRef}
          className={`${styles.ytFrame} ${ready ? styles.ytReady : ''}`}
          src={`${YT_ORIGIN}/embed/${media.id}?${params}`}
          title={media.alt}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          onLoad={() => {
            setReady(true);
            if (!inView.current) setTimeout(() => send('pauseVideo'), 400);
          }}
        />
      ) : (
        <button type="button" className={styles.ytPlay} onClick={() => setLive(true)}>
          <PlayIcon size={22} />
          <span className="sr-only">Play video</span>
        </button>
      )}
    </div>
  );
};

const MediaBody = ({ media }) => {
  switch (media.type) {
    case 'video':
      return <DemoVideo media={media} />;
    case 'youtube':
      return <YouTubeClip media={media} />;
    case 'chart':
      return <ProjectChart chart={media.chart} />;
    default:
      return (
        <img
          className={styles.media}
          src={media.src}
          alt={media.alt}
          loading="lazy"
          decoding="async"
          style={{ aspectRatio: media.aspect }}
        />
      );
  }
};

// The small tag that opens each caption, so a clip reads as this project's
// demo rather than a loose picture.
const KIND_LABEL = { video: 'Demo', youtube: 'Demo', chart: 'Result', image: 'Output' };

const Media = ({ media }) => {
  if (!media) return null;
  const moving = media.type === 'video' || media.type === 'youtube';
  return (
    <figure className={styles.figure} data-kind={media.type}>
      <div className={styles.frame}>
        <div className={styles.screen}>
          <MediaBody media={media} />
          {media.type !== 'chart' && <span className={styles.corners} aria-hidden="true" />}
        </div>
      </div>
      {media.caption && (
        <figcaption className={styles.figcaption}>
          <span className={styles.capTag}>
            <span className={moving ? styles.capDot : styles.capSquare} aria-hidden="true" />
            {KIND_LABEL[media.type] || 'Demo'}
          </span>
          <span>{media.caption}</span>
        </figcaption>
      )}
    </figure>
  );
};

// Wide clips (16:9 and the like) get a bigger media column.
const isWide = (media) => {
  if (media.type === 'chart') return false;
  const [w, h] = String(media.aspect || '16 / 9').split('/').map(Number);
  return w / h >= 1.4;
};

// Accolades (patent, ranks) get a warm highlight so they read at a glance.
const Badge = ({ text }) => (
  <span className={styles.badge}>
    <AwardIcon size={13} />
    {text}
  </span>
);

const Links = ({ links, privateNote }) => (
  <div className={styles.links}>
    {links.map((l) => (
      <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className={styles.link}>
        <LinkKindIcon kind={l.kind} />
        {l.label}
      </a>
    ))}
    {privateNote && (
      <span className={styles.private}>
        <LockIcon size={14} />
        {privateNote}
      </span>
    )}
  </div>
);

const Foot = ({ p }) => (
  <div className={styles.cardFoot}>
    <div className="tag-list">
      {p.stack.map((s) => (
        <span key={s} className="tag">{s}</span>
      ))}
    </div>
    <Links links={p.links} privateNote={p.privateNote} />
  </div>
);

const Tracks = ({ tracks }) => (
  <ul className={styles.tracks} aria-label="Areas">
    {Object.keys(TRACKS).filter((t) => tracks.includes(t)).map((t) => (
      <li key={t}>
        <span className="track" data-track={t}>
          {TRACKS[t].short}
        </span>
      </li>
    ))}
  </ul>
);

const Metrics = ({ metrics, big }) => (
  <dl className={`${styles.metrics} ${big ? styles.metricsBig : ''}`}>
    {metrics.map((m) => (
      <div key={m.label} className={styles.metric}>
        <dt className={styles.metricValue}>{m.value}</dt>
        <dd className={styles.metricLabel}>{m.label}</dd>
      </div>
    ))}
  </dl>
);

const Details = ({ items, open }) => (
  <details className={styles.details} open={open}>
    <summary>
      How it works <span className={styles.detailCount}>{items.length}</span>
    </summary>
    <ul>
      {items.map((d) => (
        <li key={d}>{d}</li>
      ))}
    </ul>
  </details>
);

const Flagship = ({ p }) => (
  <article id={`project-${p.id}`} className={styles.flagship}>
    <div className={styles.flagMedia}>
      <Media media={p.media} />
    </div>
    <div className={styles.flagBody}>
      <div className={styles.cardTop}>
        <span className={styles.flagLabel}>Featured</span>
        <Tracks tracks={p.tracks} />
      </div>
      <h3 className={styles.flagTitle}>{p.title}</h3>
      {p.kicker && <p className={styles.kicker}>{p.kicker}</p>}
      <p className={styles.summary}>{p.summary}</p>
      <Metrics metrics={p.metrics} big />
      <Details items={p.details} />
      <Foot p={p} />
    </div>
  </article>
);

// A project with media: media on one side, text on the other. Rows
// alternate sides on wide screens and stack (media first) on narrow ones.
const Feature = ({ p, flip }) => (
  <article
    id={`project-${p.id}`}
    className={`${styles.feature} ${flip ? styles.flip : ''} ${isWide(p.media) ? styles.wide : ''}`}
  >
    <div className={styles.featMedia} data-kind={p.media.type}>
      <Media media={p.media} />
    </div>
    <div className={styles.featBody}>
      <div className={styles.cardTop}>
        <Tracks tracks={p.tracks} />
        {p.badge && <Badge text={p.badge} />}
      </div>
      <h3 className={styles.featTitle}>{p.title}</h3>
      <p className={styles.summary}>{p.summary}</p>
      <Metrics metrics={p.metrics} />
      <Details items={p.details} />
      <Foot p={p} />
    </div>
  </article>
);

const Card = ({ p }) => (
  <article id={`project-${p.id}`} className={styles.card} data-track={p.tracks[0]}>
    <div className={styles.cardTop}>
      <Tracks tracks={p.tracks} />
      {p.badge && <Badge text={p.badge} />}
    </div>
    <h3 className={styles.title}>{p.title}</h3>
    <p className={styles.summary}>{p.summary}</p>
    <Metrics metrics={p.metrics} />
    <Details items={p.details} />
    <Foot p={p} />
  </article>
);

const Projects = () => {
  const { ref, revealClass } = useReveal({ threshold: 0.05 });
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState(false);

  const flagship = projectsData.find((p) => p.flagship);
  const rest = useMemo(() => projectsData.filter((p) => !p.flagship), []);

  const matching = filter === 'all' ? rest : rest.filter((p) => p.tracks.includes(filter));
  const showFlagship = filter === 'all' || flagship.tracks.includes(filter);
  const limited = filter === 'all' && !expanded;
  const rows = matching.filter((p) => p.media);
  const cards = matching.filter((p) => !p.media);
  const visibleRows = limited ? rows.slice(0, INITIAL_ROWS) : rows;
  const visibleCards = limited ? cards.slice(0, INITIAL_CARDS) : cards;
  const hiddenCount = matching.length - visibleRows.length - visibleCards.length;

  const countFor = (key) =>
    key === 'all' ? projectsData.length : projectsData.filter((p) => p.tracks.includes(key)).length;

  // Links elsewhere on the page (and shared URLs) point at #project-<id>. If
  // that card is filtered out or collapsed, open everything, then scroll to it.
  useEffect(() => {
    const reveal = (id, behavior) => {
      setFilter('all');
      setExpanded(true);
      const go = () => document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' });
      // A long smooth scroll can stop short (busy main thread, media sizing
      // in). When it ends, check where the card landed and go again if needed.
      let tries = 0;
      const settle = () => {
        const el = document.getElementById(id);
        if (!el) return;
        const want = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
        if (Math.abs(el.getBoundingClientRect().top - want) > 8 && tries++ < 2) {
          window.addEventListener('scrollend', settle, { once: true });
          go();
        }
      };
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          go();
          if (behavior === 'smooth') window.addEventListener('scrollend', settle, { once: true });
        })
      );
      return go;
    };
    const fromHash = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (id.startsWith('project-') && !document.getElementById(id)) reveal(id, 'smooth');
    };
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="#project-"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(1);
      if (document.getElementById(id)) return; // already rendered
      e.preventDefault();
      history.pushState(null, '', `#${id}`);
      reveal(id, 'smooth');
    };
    // Page opened on a deep link: jump without animating (the page sets
    // scroll-behavior: smooth), then re-align once web fonts settle the layout.
    const initial = decodeURIComponent(location.hash.slice(1));
    if (initial.startsWith('project-')) {
      const go = reveal(initial, 'instant');
      document.fonts?.ready.then(() => requestAnimationFrame(go));
    }
    document.addEventListener('click', onClick);
    window.addEventListener('hashchange', fromHash);
    window.addEventListener('popstate', fromHash);
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('hashchange', fromHash);
      window.removeEventListener('popstate', fromHash);
    };
  }, []);

  return (
    <section id="projects" className="section" aria-labelledby="projects-title">
      <div ref={ref} className={`container ${revealClass}`}>
        <header className="section-head">
          <span className="section-index">02 / Projects</span>
          <h2 id="projects-title" className="section-title">Selected work</h2>
          <p className="section-lede">
            Numbers come from each project’s own evaluation. Code, models and data are linked
            where public.
          </p>
        </header>

        <div className={styles.toolbar} role="group" aria-label="Filter projects by area">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              className={styles.filter}
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
              <span className={styles.count}>{countFor(f.key)}</span>
            </button>
          ))}
        </div>

        {showFlagship && <Flagship p={flagship} />}

        <div className={styles.rows}>
          {visibleRows.map((p, i) => (
            <Feature key={p.id} p={p} flip={i % 2 === 1} />
          ))}
        </div>

        {visibleCards.length > 0 && (
          <>
            {visibleRows.length > 0 && <h3 className={styles.subhead}>More projects</h3>}
            <div className={styles.grid}>
              {visibleCards.map((p) => (
                <Card key={p.id} p={p} />
              ))}
            </div>
          </>
        )}

        {filter === 'all' && (hiddenCount > 0 || expanded) && (
          <div className={styles.more}>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                if (expanded) document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' });
                setExpanded((v) => !v);
              }}
              aria-expanded={expanded}
            >
              {expanded ? 'Show fewer' : `Show all ${projectsData.length} projects (${hiddenCount} more)`}
            </button>
          </div>
        )}

        <p className={styles.note}>
          More experiments (fine-tuning runs, agents, MCP servers) live on{' '}
          <a href="https://github.com/me-nabi?tab=repositories" target="_blank" rel="noreferrer">
            GitHub
          </a>{' '}
          and{' '}
          <a href="https://huggingface.co/me-nabi" target="_blank" rel="noreferrer">
            Hugging Face
          </a>
          .
        </p>
      </div>
    </section>
  );
};

export default Projects;
