import { useEffect, useRef, useState } from 'react';
import styles from './ProjectChart.module.css';

// Charts drawn natively (instead of a matplotlib PNG) so they follow the
// site's type, colours and light/dark theme. Keyed by `media.chart`.
const CHARTS = {
  sim2real: {
    title: 'mAP50 on real images, by real images added to synthetic training',
    xLabel: 'real images added',
    yLabel: 'mAP50 on real test set',
    xMax: 1000,
    yMax: 80,
    xTicks: [0, 200, 400, 600, 800, 1000],
    yTicks: [0, 20, 40, 60, 80],
    points: [
      [0, 1.4],
      [50, 4.8],
      [100, 7.7],
      [200, 50.6],
      [400, 73.3],
      [700, 57.6],
      [998, 75.1],
    ],
    // points that get a direct label (index → text)
    labels: { 3: '50.6%', 6: '75.1%' },
    band: [100, 200, 'the jump'],
    ref: [40.5, 'synthetic-only model on synthetic images: 40.5%'],
    fmt: (x, y) => [`${x} real images`, `${y.toFixed(1)}% mAP50`],
  },
};

const M = { top: 22, right: 18, bottom: 40, left: 42 };

const ProjectChart = ({ chart }) => {
  const c = CHARTS[chart];
  const wrapRef = useRef(null);
  const [w, setW] = useState(560);
  const [hover, setHover] = useState(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(el);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setDrawn(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  if (!c) return null;
  const h = Math.round(Math.min(360, Math.max(230, w * 0.62)));
  const iw = w - M.left - M.right;
  const ih = h - M.top - M.bottom;
  const x = (v) => M.left + (v / c.xMax) * iw;
  const y = (v) => M.top + ih - (v / c.yMax) * ih;
  const d = c.points.map(([px, py], i) => `${i ? 'L' : 'M'}${x(px).toFixed(1)},${y(py).toFixed(1)}`).join('');

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const mx = ((e.clientX - r.left) / r.width) * w;
    let best = 0;
    c.points.forEach(([px], i) => {
      if (Math.abs(x(px) - mx) < Math.abs(x(c.points[best][0]) - mx)) best = i;
    });
    setHover(best);
  };

  const hp = hover != null ? c.points[hover] : null;
  const [t1, t2] = hp ? c.fmt(hp[0], hp[1]) : [];
  const tipLeft = hp ? Math.min(Math.max(x(hp[0]), 70), w - 70) : 0;

  return (
    <figure className={styles.chart} ref={wrapRef}>
      <figcaption className={styles.title}>{c.title}</figcaption>
      <div className={styles.plot}>
        <svg
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          role="img"
          aria-label={`${c.title}. Rises from 1.4% with no real images to 75.1% with 998.`}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
        >
          {/* threshold band */}
          <rect
            className={styles.band}
            x={x(c.band[0])}
            y={M.top}
            width={x(c.band[1]) - x(c.band[0])}
            height={ih}
          />
          <text className={styles.bandLabel} x={(x(c.band[0]) + x(c.band[1])) / 2} y={M.top - 7} textAnchor="middle">
            {c.band[2]}
          </text>

          {c.yTicks.map((t) => (
            <g key={`y${t}`}>
              <line className={styles.grid} x1={M.left} x2={w - M.right} y1={y(t)} y2={y(t)} />
              <text className={styles.tick} x={M.left - 8} y={y(t) + 4} textAnchor="end">
                {t}%
              </text>
            </g>
          ))}
          {c.xTicks.map((t) => (
            <text key={`x${t}`} className={styles.tick} x={x(t)} y={h - M.bottom + 18} textAnchor="middle">
              {t}
            </text>
          ))}
          <text className={styles.axis} x={M.left + iw / 2} y={h - 6} textAnchor="middle">
            {c.xLabel}
          </text>

          {/* reference line */}
          <line className={styles.ref} x1={M.left} x2={w - M.right} y1={y(c.ref[0])} y2={y(c.ref[0])} />
          <text className={styles.refLabel} x={w - M.right} y={y(c.ref[0]) - 6} textAnchor="end">
            {w < 420 ? 'synthetic-only, on synthetic: 40.5%' : c.ref[1]}
          </text>

          <path
            className={`${styles.line} ${drawn ? styles.lineOn : ''}`}
            d={d}
            pathLength="1"
          />

          {hp && (
            <line className={styles.cross} x1={x(hp[0])} x2={x(hp[0])} y1={M.top} y2={M.top + ih} />
          )}

          {c.points.map(([px, py], i) => (
            <g key={px} className={`${styles.pt} ${drawn ? styles.ptOn : ''}`} style={{ transitionDelay: `${0.15 + (px / c.xMax) * 0.9}s` }}>
              <circle className={styles.dot} cx={x(px)} cy={y(py)} r={hover === i ? 6 : 4.5} />
              {c.labels[i] && (
                <text
                  className={styles.value}
                  x={x(px) + (i === 0 ? 8 : i === c.points.length - 1 ? -8 : -10)}
                  y={y(py) + (i === 0 ? -9 : -11)}
                  textAnchor={i === 0 ? 'start' : 'end'}
                >
                  {c.labels[i]}
                </text>
              )}
            </g>
          ))}
        </svg>

        {hp && (
          <div className={styles.tip} style={{ left: tipLeft, top: Math.max(y(hp[1]) - 58, 0) }} aria-hidden="true">
            <strong>{t2}</strong>
            <span>{t1}</span>
          </div>
        )}
      </div>

      <table className="sr-only">
        <caption>{c.title}</caption>
        <thead>
          <tr>
            <th scope="col">{c.xLabel}</th>
            <th scope="col">{c.yLabel}</th>
          </tr>
        </thead>
        <tbody>
          {c.points.map(([px, py]) => (
            <tr key={px}>
              <td>{px}</td>
              <td>{py}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
};

export default ProjectChart;
