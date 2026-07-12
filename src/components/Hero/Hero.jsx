import { useEffect, useRef, useState } from 'react';
import styles from './Hero.module.css';

// The headline proof points. Every one of these is verifiable — that is the
// whole point of putting them above the fold.
const CREDENTIALS = [
  { label: 'ISRO / URSC', note: 'Mission Planning Intern' },
  { label: 'e-Yantra AIR 3', note: 'of 400+ teams · IIT Bombay' },
  { label: 'Patent Filed', note: 'Project ARIA' },
  { label: '4 production pipelines', note: 'sole AI eng · SmartEnsure' },
  // Every one of the 10 entries in achievements.js is a podium finish.
  { label: '10x Hackathon Wins', note: 'national · robotics, AI, embedded' },
];

const EXTRACTED_SKILLS = [
  'LLM Engineering',
  'RAG Pipelines',
  'Python',
  'LangChain',
  'OCR',
  'FastAPI',
  'Computer Vision',
];

// Connector line lifecycle (ms): draw out, hold, then fade away.
const CONN_DRAW = 500;
const CONN_HOLD = 2000;
const CONN_FADE = 500;
const CONN_LIFETIME = CONN_DRAW + CONN_HOLD + CONN_FADE;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const Hero = () => {
  const canvasRef = useRef(null);
  const heroRef = useRef(null);

  const [roleText, setRoleText] = useState('');
  const [skillsList, setSkillsList] = useState([]);
  const [expTitle, setExpTitle] = useState('');
  const [expCompany, setExpCompany] = useState('');
  const [expDate, setExpDate] = useState('');

  const [extractState, setExtractState] = useState({
    role: false,
    skills: false,
    exp: false,
    creds: false,
    headerText: '// awaiting_scan...',
    dotActive: false,
  });

  const [popups, setPopups] = useState({ cpop1: false, cpop2: false });

  // The rail is always rendered — pct/stage just animate. Nothing appears or
  // disappears, so the layout never jumps.
  const [ocrStatus, setOcrStatus] = useState({
    text: 'Initializing OCR engine',
    tone: 'idle',
    pct: 0,
    stage: 1,
  });

  const popupTimers = useRef({});
  const popupRefs = useRef({ cpop1: null, cpop2: null });
  // Content fires once and stays; connector lines redraw on every scan pass.
  const extractionFired = useRef({ s1: false, s2: false, s3: false, s4: false, s5: false });
  const connectorFired = useRef({ role: false, skills: false, exp: false, creds: false });

  const connectorSvgRef = useRef(null);
  const blockRefs = useRef({ role: null, skills: null, exp: null, creds: null });
  // Card's projected screen box, refreshed every frame by syncCardOverlays.
  const cardCoords = useRef({ tlX: 0, tlY: 0, w: 0, h: 0 });
  const activeConnectors = useRef([]);

  // Reveal the whole extraction panel at once — used when motion is reduced, so
  // the content is never gated behind an animation the user opted out of.
  const revealPanelInstantly = () => {
    setExtractState({
      role: true,
      skills: true,
      exp: true,
      creds: true,
      headerText: '// analysis_complete ✓',
      dotActive: true,
    });
    setRoleText('AI Engineer');
    setSkillsList(EXTRACTED_SKILLS);
    setExpTitle('B.Tech — Computer Science');
    setExpCompany('MVJ College of Engineering');
    setExpDate('batch: 2022 → 2026');
    setOcrStatus({
      text: 'Analysis complete — credentials verified',
      tone: 'done',
      pct: 100,
      stage: 4,
    });
  };

  useEffect(() => {
    if (prefersReducedMotion()) {
      revealPanelInstantly();
      return;
    }

    const canvasEl = canvasRef.current;
    const heroEl = heroRef.current;
    const timers = popupTimers.current;
    const connectorSvgEl = connectorSvgRef.current;
    if (!canvasEl || !heroEl) return;

    let cancelled = false;
    let animFrame;
    let ocrTimer;
    let renderer;
    let onResize;
    let handleMouseMove;
    let handleMouseLeave;
    let handleCanvasEnter;
    let handleCanvasLeave;
    let cleanupThree = null;

    /**
     * Spawns a dashed line from an extracted block out to a point on the resume
     * card — the visual claim "this field came from there".
     *
     * Only the line's *identity* is created here. Its geometry is recomputed
     * every frame in updateConnectors, because both endpoints move: the block
     * scrolls with the page and the card drifts with the 3D animation. Baking
     * the coordinates in at spawn time strands the line mid-air the moment the
     * user scrolls.
     */
    const spawnConnector = (key, xFrac, yFrac, color, delay) => {
      if (!connectorSvgEl) return;

      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('stroke', color || '#22c55e');
      line.setAttribute('stroke-width', '1');
      line.setAttribute('stroke-dasharray', '4 3');
      line.setAttribute('opacity', '0');
      connectorSvgEl.appendChild(line);

      activeConnectors.current.push({
        el: line,
        key,
        xFrac,
        yFrac,
        startAt: performance.now() + delay,
      });
    };

    /** Re-anchors every live connector to its current endpoints. Runs each frame. */
    const updateConnectors = (now) => {
      if (!activeConnectors.current.length) return;
      const card = cardCoords.current;

      activeConnectors.current = activeConnectors.current.filter((conn) => {
        const age = now - conn.startAt;
        if (age < 0) return true; // still waiting out its stagger delay

        const fromEl = blockRefs.current[conn.key];
        if (!fromEl || age > CONN_LIFETIME) {
          conn.el.remove();
          return false;
        }

        // Both endpoints re-read every frame — this is what keeps the line glued
        // to its block while the page scrolls.
        const r = fromEl.getBoundingClientRect();
        const x1 = r.right + 4;
        const y1 = r.top + r.height / 2;
        const toX = card.tlX + card.w * conn.xFrac;
        const toY = card.tlY + card.h * conn.yFrac;

        const t = Math.min(age / CONN_DRAW, 1);
        conn.el.setAttribute('x1', x1);
        conn.el.setAttribute('y1', y1);
        conn.el.setAttribute('x2', x1 + (toX - x1) * t);
        conn.el.setAttribute('y2', y1 + (toY - y1) * t);

        const fadeStart = CONN_DRAW + CONN_HOLD;
        const opacity =
          age < fadeStart ? 0.5 : 0.5 * (1 - (age - fadeStart) / CONN_FADE);
        conn.el.setAttribute('opacity', Math.max(0, opacity).toFixed(3));

        return true;
      });
    };

    // Three.js is ~600kB. Load it as its own chunk so it never blocks first paint.
    import('three').then((THREE) => {
      if (cancelled) return;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        45,
        canvasEl.clientWidth / canvasEl.clientHeight,
        0.1,
        1000
      );
      // Centred on the card (was aimed at y=-0.7, which shoved the card up and
      // left dead space beneath it) and pulled in close so the card fills the
      // canvas — the rail then sits right under the card's edge.
      // z=6.9 makes the 5.2-unit-tall card fill ~91% of the canvas height, so
      // there is almost no letterboxing left for the rail to sit across.
      // Going much closer starts clipping the card's width at this aspect.
      camera.position.set(0, 0, 6.9);
      camera.lookAt(0, 0, 0);

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
      renderer.setSize(canvasEl.clientWidth, canvasEl.clientHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

      while (canvasEl.firstChild) canvasEl.removeChild(canvasEl.firstChild);
      canvasEl.appendChild(renderer.domElement);

      // Lights
      scene.add(new THREE.AmbientLight(0x0d1109, 0.4));

      const primaryLight = new THREE.PointLight(0xf97316, 1.5, 20);
      primaryLight.position.set(3, 3, 4);
      scene.add(primaryLight);

      const secondaryLight = new THREE.PointLight(0x22c55e, 1.2, 15);
      secondaryLight.position.set(-3, 2, 3);
      scene.add(secondaryLight);

      const rimLight = new THREE.PointLight(0xffffff, 0.6, 12);
      rimLight.position.set(0, -2, -2);
      scene.add(rimLight);

      const frontLight1 = new THREE.PointLight(0xffffff, 1.5);
      frontLight1.position.set(0, 2, 6);
      scene.add(frontLight1);

      const frontLight2 = new THREE.PointLight(0xf97316, 0.6);
      frontLight2.position.set(-2, 2, 5);
      scene.add(frontLight2);

      const frontLight3 = new THREE.PointLight(0x22c55e, 0.4);
      frontLight3.position.set(2, 1.5, 5);
      scene.add(frontLight3);

      function createResumeTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 768;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = '#0f1408';
        ctx.fillRect(0, 0, 768, 1024);

        const grad = ctx.createLinearGradient(0, 0, 768, 0);
        grad.addColorStop(0, '#f97316');
        grad.addColorStop(1, '#22c55e');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 768, 14);

        ctx.fillStyle = '#3d5228';
        ctx.fillRect(0, 14, 768, 130);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 58px Arial, sans-serif';
        ctx.fillText('Md Ehtasham Nabi', 36, 75);

        ctx.fillStyle = '#ff9933';
        ctx.font = 'bold 30px monospace';
        ctx.fillText('AI Engineer', 38, 118);

        ctx.strokeStyle = 'rgba(249,115,22,0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(36, 148);
        ctx.lineTo(732, 148);
        ctx.stroke();

        // Core skills, listed the way the Skills section now lists them:
        // capability + where it actually shipped. No self-assigned scores.
        ctx.fillStyle = '#147040';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('// CORE SKILLS', 36, 178);

        const skills = [
          'LLM Engineering · RAG Pipelines',
          'Python · FastAPI · Docker',
          'LangChain / LangGraph',
          'OCR (Tesseract / DocTR)',
          'Computer Vision · OpenCV',
          'AWS · Vector Databases',
        ];
        skills.forEach((label, i) => {
          const by = 200 + i * 26;
          ctx.fillStyle = '#0a0f06';
          ctx.fillRect(36, by - 12, 696, 20);
          ctx.fillStyle = '#a84815';
          ctx.fillRect(36, by - 12, 4, 20);
          ctx.fillStyle = '#8a9a7a';
          ctx.font = '13px monospace';
          ctx.fillText(label, 50, by + 2);
        });

        ctx.fillStyle = '#147040';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('// EXPERIENCE', 36, 378);

        ctx.fillStyle = '#9aa58a';
        ctx.font = 'bold 16px Arial';
        ctx.fillText('AI Engineer Intern', 36, 402);
        ctx.fillStyle = '#a84815';
        ctx.font = '500 13px monospace';
        ctx.fillText('@ ROOTZ TECH SOLUTIONS', 36, 420);
        ctx.fillStyle = '#4a5a3a';
        ctx.font = '12px monospace';
        ctx.fillText('Jan 2026 - Present', 36, 436);
        ctx.fillStyle = '#6a7a5a';
        ctx.font = '12px Arial';
        ctx.fillText('• Sole AI engineer — 4 production pipelines on SmartEnsure', 36, 454);
        ctx.fillText('• DocTR + Tesseract document intelligence at 98% accuracy', 36, 470);
        ctx.fillText('• Multi-tenant WhatsApp Business API (WABA) integration', 36, 486);

        ctx.fillStyle = '#9aa58a';
        ctx.font = 'bold 16px Arial';
        ctx.fillText('Mission Planning Intern', 36, 514);
        ctx.fillStyle = '#a84815';
        ctx.font = '500 13px monospace';
        ctx.fillText('@ URSC, ISRO', 36, 532);
        ctx.fillStyle = '#4a5a3a';
        ctx.font = '12px monospace';
        ctx.fillText('Apr 2025 - May 2025', 36, 548);
        ctx.fillStyle = '#6a7a5a';
        ctx.font = '12px Arial';
        ctx.fillText('• Designed structured response generation system', 36, 566);
        ctx.fillText('• Containerized application with Docker', 36, 582);

        ctx.fillStyle = '#147040';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('// EDUCATION', 36, 612);

        ctx.fillStyle = '#9aa58a';
        ctx.font = 'bold 15px Arial';
        ctx.fillText('B.Tech in Computer Science', 36, 636);
        ctx.fillStyle = '#a84815';
        ctx.font = '13px monospace';
        ctx.fillText('MVJ College of Engineering', 36, 654);
        ctx.fillStyle = '#4a5a3a';
        ctx.font = '12px monospace';
        ctx.fillText('2022 - 2026', 36, 670);

        ctx.fillStyle = '#147040';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('// KEY PROJECTS', 36, 700);

        ctx.fillStyle = '#6a7a5a';
        ctx.font = '12px Arial';
        ctx.fillText('• Project ARIA - Autonomous Robotic Integration', 36, 722);
        ctx.fillText('• Legal AI Navigator (Vectorless RAG)', 36, 738);
        ctx.fillText('• DocVision AI (Diagram Extraction)', 36, 754);
        ctx.fillText('• Mail-Buddy (AI Chrome Extension)', 36, 770);

        ctx.fillStyle = '#147040';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('// ACHIEVEMENTS', 36, 800);
        ctx.fillStyle = '#6a7a5a';
        ctx.font = '12px Arial';
        ctx.fillText('• e-Yantra Robotics Challenge AIR 3', 36, 822);
        ctx.fillText('• Avinya 2025 Smart Vehicle 1st Place', 36, 838);

        ctx.strokeStyle = 'rgba(20,112,64,0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(36, 860);
        ctx.lineTo(732, 860);
        ctx.stroke();

        ctx.fillStyle = '#147040';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('// CONTACT', 36, 890);
        ctx.fillStyle = '#6a7a5a';
        ctx.font = '12px monospace';
        ctx.fillText('Email: menabi2004@gmail.com', 36, 912);
        ctx.fillText('GitHub: github.com/me-nabi', 36, 928);
        ctx.fillText('LinkedIn: linkedin.com/in/md-ehtasham-nabi-609088259', 36, 944);

        for (let sy = 0; sy < 1024; sy += 3) {
          ctx.fillStyle = 'rgba(0,0,0,0.18)';
          ctx.fillRect(0, sy, 768, 1.5);
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        return texture;
      }

      const cardGeometry = new THREE.BoxGeometry(3.8, 5.2, 0.06);
      const cardTexture = createResumeTexture();
      const cardMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: cardTexture,
        metalness: 0.1,
        roughness: 0.8,
        emissive: 0x000000,
        emissiveIntensity: 0.2,
      });
      const resumeCard = new THREE.Mesh(cardGeometry, cardMaterial);
      resumeCard.position.set(0, 0, 0);
      resumeCard.rotation.y = 0.15;
      resumeCard.rotation.x = -0.05;
      scene.add(resumeCard);

      const cardEdges = new THREE.EdgesGeometry(cardGeometry);
      const cardEdgeMaterial = new THREE.LineBasicMaterial({
        color: 0xf97316,
        transparent: true,
        opacity: 0.8,
      });
      const cardOutline = new THREE.LineSegments(cardEdges, cardEdgeMaterial);
      resumeCard.add(cardOutline);

      const scanGroup = new THREE.Group();
      resumeCard.add(scanGroup);

      const scanLineGeo = new THREE.PlaneGeometry(3.9, 0.022);
      const scanLineMat = new THREE.MeshBasicMaterial({
        color: 0x22c55e,
        transparent: true,
        opacity: 1.0,
        depthWrite: false,
      });
      const scanLine = new THREE.Mesh(scanLineGeo, scanLineMat);
      scanGroup.add(scanLine);

      const glowLineGeo = new THREE.PlaneGeometry(3.9, 0.12);
      const glowLineMat = new THREE.MeshBasicMaterial({
        color: 0x22c55e,
        transparent: true,
        opacity: 0.18,
        depthWrite: false,
      });
      const glowLine = new THREE.Mesh(glowLineGeo, glowLineMat);
      glowLine.position.z = -0.01;
      scanGroup.add(glowLine);

      let scanY = 2.65;
      const SCAN_TOP = 2.65;
      const SCAN_BOTTOM = -2.65;
      // The scan line sweeps forever so the card always reads as "being scanned".
      // The extracted panel, however, fills in exactly once — the extractionFired
      // flags below are never reset, so the content never re-types on later passes.
      const SCAN_SPEED = 0.015;

      let targetRotX = -0.05;
      let targetRotY = 0.15;
      let currentRotX = -0.05;
      let currentRotY = 0.15;

      handleMouseMove = (e) => {
        const rect = heroEl.getBoundingClientRect();
        const mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        targetRotY = 0.15 + mouseX * 0.25;
        targetRotX = -0.05 - mouseY * 0.15;
      };
      handleMouseLeave = () => {
        targetRotY = 0.15;
        targetRotX = -0.05;
      };
      handleCanvasEnter = () => { frontLight1.intensity = 1.8; };
      handleCanvasLeave = () => { frontLight1.intensity = 1.5; };

      heroEl.addEventListener('mousemove', handleMouseMove);
      heroEl.addEventListener('mouseleave', handleMouseLeave);
      canvasEl.addEventListener('mouseenter', handleCanvasEnter);
      canvasEl.addEventListener('mouseleave', handleCanvasLeave);

      const startTime = Date.now();
      const popupShown = new Set();

      // Connectors only make sense while the hero is on screen.
      let heroInView = true;
      const heroObserver = new IntersectionObserver(
        ([entry]) => { heroInView = entry.isIntersecting; },
        { threshold: 0.1 }
      );
      heroObserver.observe(heroEl);

      const updatePopups = (scanYParam) => {
        const triggers = [
          { id: 'cpop1', yPos: 1.6, fadeTime: 2000 },
          { id: 'cpop2', yPos: -0.6, fadeTime: 2000 },
        ];

        triggers.forEach((p) => {
          if (scanYParam <= p.yPos && scanYParam >= p.yPos - 0.3 && !popupShown.has(p.id)) {
            popupShown.add(p.id);
            setPopups((prev) => ({ ...prev, [p.id]: true }));
            popupTimers.current[p.id] = setTimeout(() => {
              setPopups((prev) => ({ ...prev, [p.id]: false }));
            }, p.fadeTime);
          }
        });
      };

      // Keeps the floating popups pinned to the card's projected screen position.
      // Done imperatively (not via state) because it runs every frame.
      const syncCardOverlays = () => {
        const canvasRect = renderer.domElement.getBoundingClientRect();

        const topLeft = new THREE.Vector3(-3.8 / 2, 5.2 / 2, 0.07);
        topLeft.applyMatrix4(resumeCard.matrixWorld);
        topLeft.project(camera);

        const topRight = new THREE.Vector3(3.8 / 2, 5.2 / 2, 0.07);
        topRight.applyMatrix4(resumeCard.matrixWorld);
        topRight.project(camera);

        const tlX = canvasRect.left + ((topLeft.x + 1) / 2) * canvasRect.width;
        const tlY = canvasRect.top + ((-topLeft.y + 1) / 2) * canvasRect.height;
        const trX = canvasRect.left + ((topRight.x + 1) / 2) * canvasRect.width;
        const cardW = trX - tlX;
        const cardH = cardW * (5.2 / 3.8);

        // Published for drawConnector — this is where the lines have to land.
        cardCoords.current = { tlX, tlY, w: cardW, h: cardH };

        const positions = [
          { ref: popupRefs.current.cpop1, xFrac: 0.08, yFrac: 0.24 },
          { ref: popupRefs.current.cpop2, xFrac: 0.5, yFrac: 0.6 },
        ];
        positions.forEach(({ ref: el, xFrac, yFrac }) => {
          if (!el) return;
          const scale = Math.max(0.5, cardW / 280);
          el.style.left = `${tlX + cardW * xFrac}px`;
          el.style.top = `${tlY + cardH * yFrac}px`;
          el.style.transform = `scale(${scale})`;
        });
      };

      const animateHero = () => {
        animFrame = requestAnimationFrame(animateHero);
        const elapsed = (Date.now() - startTime) / 1000;

        if (elapsed < 1.8) {
          const progress = elapsed / 1.8;
          const eased = 1 - Math.pow(1 - progress, 3);
          resumeCard.position.y = -6 + 6 * eased;
        } else {
          resumeCard.position.y = 0;

          if (elapsed >= 2) {
            scanGroup.visible = true;
            scanY -= SCAN_SPEED;

            // Wrap back to the top for a continuous sweep. The popups and the
            // connector lines re-arm with it, so every pass looks like a live
            // extraction — but the extracted panel is left exactly as it was.
            if (scanY <= SCAN_BOTTOM) {
              scanY = SCAN_TOP;
              popupShown.clear();
              connectorFired.current = { role: false, skills: false, exp: false, creds: false };
            }

            scanGroup.position.y = scanY;
            scanGroup.position.z = 0.04;
            scanLineMat.opacity = 0.7 + Math.sin(Date.now() * 0.01) * 0.3;

            updatePopups(scanY);

            const sp = Math.min(1, Math.max(0, (SCAN_TOP - scanY) / (SCAN_TOP - SCAN_BOTTOM)));

            // Connector lines: re-armed on every pass, so the card always looks
            // like it is actively feeding the panel. Each points at the region of
            // the resume that field was "read" from. Skipped while the hero is
            // scrolled out of view — nothing to point at, and the lines would
            // only reappear stale.
            const conn = connectorFired.current;
            const link = (key, xFrac, yFrac, color, delay) => {
              conn[key] = true;
              if (heroInView) spawnConnector(key, xFrac, yFrac, color, delay);
            };

            if (sp >= 0.24 && !conn.role)   link('role',   0.40, 0.12, '#f97316', 200);
            if (sp >= 0.40 && !conn.skills) link('skills', 0.30, 0.32, '#f97316', 400);
            if (sp >= 0.57 && !conn.exp)    link('exp',    0.30, 0.52, '#22c55e', 400);
            if (sp >= 0.92 && !conn.creds)  link('creds',  0.30, 0.80, '#22c55e', 400);

            // Extracted content: fires once, then never again.
            {
              const fired = extractionFired.current;

              if (sp >= 0.1 && !fired.s1) {
                fired.s1 = true;
                setExtractState((s) => ({ ...s, headerText: '// extracting: name_field...' }));
              }
              if (sp >= 0.22 && !fired.s2) {
                fired.s2 = true;
                setExtractState((s) => ({ ...s, role: true, headerText: '// extracting: role_field...' }));
                const rt = 'AI Engineer';
                let i = 0;
                setRoleText('');
                const typeInterval = setInterval(() => {
                  if (i < rt.length) {
                    setRoleText(rt.slice(0, i + 1));
                    i++;
                  } else {
                    clearInterval(typeInterval);
                  }
                }, 60);
              }
              if (sp >= 0.38 && !fired.s3) {
                fired.s3 = true;
                setExtractState((s) => ({ ...s, skills: true, headerText: '// extracting: skills[]...' }));
                setSkillsList(EXTRACTED_SKILLS);
              }
              if (sp >= 0.55 && !fired.s4) {
                fired.s4 = true;
                setExtractState((s) => ({ ...s, exp: true, headerText: '// extracting: education[]...' }));
                setTimeout(() => setExpTitle('B.Tech — Computer Science'), 100);
                setTimeout(() => setExpCompany('MVJ College of Engineering'), 400);
                setTimeout(() => setExpDate('batch: 2022 → 2026'), 700);
              }
              if (sp >= 0.9 && !fired.s5) {
                fired.s5 = true;
                setExtractState((s) => ({
                  ...s,
                  creds: true,
                  headerText: '// credentials_verified ✓',
                  dotActive: true,
                }));
              }
            }
          }
        }

        resumeCard.position.y += Math.sin(elapsed * 0.7) * 0.003;
        currentRotY += (targetRotY - currentRotY) * 0.06;
        currentRotX += (targetRotX - currentRotX) * 0.06;
        resumeCard.rotation.y = currentRotY;
        resumeCard.rotation.x = currentRotX;

        syncCardOverlays();
        updateConnectors(performance.now());
        renderer.render(scene, camera);
      };

      animateHero();

      onResize = () => {
        if (!canvasEl.clientHeight) return;
        camera.aspect = canvasEl.clientWidth / canvasEl.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(canvasEl.clientWidth, canvasEl.clientHeight);
      };
      window.addEventListener('resize', onResize);

      // OCR status ticker — loops with the scan line. This is a live status
      // readout, not extracted content, so repeating it is the point.
      // Only commit a state change when the rounded percent actually moves,
      // otherwise this re-renders the whole hero 60x a second for nothing.
      const setPct = (v) =>
        setOcrStatus((s) => (s.pct === v ? s : { ...s, pct: v }));

      // Eases pct from -> to over ms, then resolves.
      const ramp = (from, to, ms, done) => {
        const start = performance.now();
        const step = (now) => {
          if (cancelled) return;
          const t = Math.min(1, (now - start) / ms);
          setPct(Math.round(from + (to - from) * t));
          if (t < 1) requestAnimationFrame(step);
          else done();
        };
        requestAnimationFrame(step);
      };

      const runStatus = () => {
        setOcrStatus({
          text: 'Initializing OCR engine',
          tone: 'idle',
          pct: 0,
          stage: 1,
        });

        ocrTimer = setTimeout(() => {
          setOcrStatus({ text: 'Scanning document', tone: 'scan', pct: 0, stage: 2 });

          ramp(0, 64, 2000, () => {
            setOcrStatus({
              text: 'Extracting entities [skill_detected: LLM]',
              tone: 'extract',
              pct: 64,
              stage: 3,
            });

            ramp(64, 96, 2200, () => {
              setOcrStatus({
                text: 'Analysis complete — credentials verified',
                tone: 'done',
                pct: 100,
                stage: 4,
              });
              ocrTimer = setTimeout(runStatus, 2600);
            });
          });
        }, 1400);
      };
      ocrTimer = setTimeout(runStatus, 400);

      // Full GPU/geometry teardown so StrictMode's double-mount can't leak a context.
      cleanupThree = () => {
        cancelAnimationFrame(animFrame);
        heroObserver.disconnect();
        window.removeEventListener('resize', onResize);
        heroEl.removeEventListener('mousemove', handleMouseMove);
        heroEl.removeEventListener('mouseleave', handleMouseLeave);
        canvasEl.removeEventListener('mouseenter', handleCanvasEnter);
        canvasEl.removeEventListener('mouseleave', handleCanvasLeave);

        cardGeometry.dispose();
        cardEdges.dispose();
        scanLineGeo.dispose();
        glowLineGeo.dispose();
        cardMaterial.dispose();
        cardEdgeMaterial.dispose();
        scanLineMat.dispose();
        glowLineMat.dispose();
        cardTexture.dispose();

        if (renderer.domElement.parentNode === canvasEl) {
          canvasEl.removeChild(renderer.domElement);
        }
        renderer.dispose();
      };
    });

    return () => {
      cancelled = true;
      clearTimeout(ocrTimer);
      Object.values(timers).forEach(clearTimeout);
      activeConnectors.current = [];
      if (connectorSvgEl) connectorSvgEl.replaceChildren();
      if (cleanupThree) cleanupThree();
    };
  }, []);

  return (
    <section id="hero" className={styles.hero} ref={heroRef}>
        <div className={styles.heroMainContent}>
            <div className={styles.statusBar}>
                <div className={styles.statusDot}></div>
                <span>status: 200 OK | open to AI/ML roles</span>
            </div>

            <h1 className={styles.heroTitle}>
                Md Ehtasham Nabi
            </h1>

            <h2 className={styles.heroHeadline}>
                <span className={styles.highlight}>AI Engineer</span>
            </h2>

            {/* Proof, above the fold. */}
            <ul className={styles.credentialStrip}>
                {CREDENTIALS.map((c) => (
                    <li key={c.label} className={styles.credential}>
                        <span className={styles.credentialLabel}>{c.label}</span>
                        <span className={styles.credentialNote}>{c.note}</span>
                    </li>
                ))}
            </ul>

            <p className={styles.heroDescription}>
                I&apos;m an AI engineer drawn to systems that reason and act — LLMs,
                retrieval, agents, and computer vision. What I enjoy most is the
                unglamorous part: taking a model out of the notebook and making it
                something people can actually rely on. Still building, still learning.
            </p>

            <div className={styles.heroCtas}>
                <a href="#inference" className={styles.btnPrimary}>View Projects</a>
                <a href="#deploy_me" className={styles.btnSecondary}>&gt;_ Execute: Contact.py</a>
            </div>
        </div>

        <div className={styles.heroExtractedWrapper}>
            <div className={styles.extractedPanel}>
                <div className={styles.extractHeader}>
                    <div className={`${styles.extractStatusDot} ${extractState.dotActive ? styles.active : ''}`}></div>
                    <span>{extractState.headerText}</span>
                </div>

                <div
                  ref={(el) => { blockRefs.current.role = el; }}
                  className={`${styles.extractBlock} ${extractState.role ? styles.visible : ''}`}
                >
                    <div className={styles.extractSourceTag}>extracted: role_field</div>
                    <div className={styles.extractRole}>
                        <span className={styles.extractRoleText}>{roleText}</span>
                        <span className={styles.extractCursor}>_</span>
                    </div>
                </div>

                <div
                  ref={(el) => { blockRefs.current.skills = el; }}
                  className={`${styles.extractBlock} ${extractState.skills ? styles.visible : ''}`}
                >
                    <div className={styles.extractSourceTag}>extracted: skills[]</div>
                    <div className={styles.extractSkillsList}>
                        {skillsList.map((skill, idx) => (
                            <span
                                key={skill}
                                className={`${styles.extractSkillTag} ${styles.visible}`}
                                style={{ transitionDelay: `${idx * 120}ms` }}
                            >
                                {skill}
                            </span>
                        ))}
                    </div>
                </div>

                <div
                  ref={(el) => { blockRefs.current.exp = el; }}
                  className={`${styles.extractBlock} ${extractState.exp ? styles.visible : ''}`}
                >
                    <div className={styles.extractSourceTag}>extracted: education[]</div>
                    <div className={styles.extractExpTitle}>{expTitle}</div>
                    <div className={styles.extractExpCompany}>{expCompany}</div>
                    <div className={styles.extractExpDate}>{expDate}</div>
                </div>

                {/* Was a fake "match_confidence: 94%" self-score. Now the scan
                    surfaces credentials that can actually be checked. */}
                <div
                  ref={(el) => { blockRefs.current.creds = el; }}
                  className={`${styles.extractBlock} ${extractState.creds ? styles.visible : ''}`}
                >
                    <div className={styles.extractSourceTag}>extracted: credentials[]</div>
                    <ul className={styles.extractCredList}>
                        {CREDENTIALS.map((c) => (
                            <li key={c.label} className={styles.extractCredItem}>
                                <span className={styles.extractCredCheck}>✓</span>
                                <span className={styles.extractCredLabel}>{c.label}</span>
                                <span className={styles.extractCredNote}>{c.note}</span>
                            </li>
                        ))}
                    </ul>

                    <div className={styles.extractContactIcons}>
                        <a href="https://github.com/me-nabi" target="_blank" rel="noreferrer" aria-label="GitHub">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                            </svg>
                        </a>
                        <a href="https://linkedin.com/in/md-ehtasham-nabi-609088259" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z"/>
                            </svg>
                        </a>
                        <span className={styles.extractLocationInline}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                                <circle cx="12" cy="10" r="3"></circle>
                            </svg>
                            Bengaluru
                        </span>
                    </div>
                </div>
            </div>
        </div>

        {/* Canvas and its status rail share one column, so the rail always sits
            flush under the card without magic offsets. */}
        <div className={styles.heroCanvasCol}>
            <div ref={canvasRef} className={styles.heroCanvas} aria-hidden="true"></div>

            <div
              className={`${styles.statusRail} ${styles[ocrStatus.tone]}`}
              role="status"
              aria-live="off"
            >
                <div className={styles.railHead}>
                    <span className={styles.railDot}></span>
                    <span className={styles.railLabel}>ocr_engine</span>
                    <span className={styles.railText}>{ocrStatus.text}</span>
                    <span className={styles.railStage}>[{ocrStatus.stage}/4]</span>
                    <span className={styles.railPct}>{ocrStatus.pct}%</span>
                </div>
                <div className={styles.railTrack}>
                    <span
                      className={styles.railFill}
                      style={{ width: `${ocrStatus.pct}%` }}
                    ></span>
                </div>
            </div>
        </div>

        {/* Dashed lines drawn from each extracted field out to the region of the
            resume it was read from. Viewport-fixed so it can span both columns. */}
        <svg ref={connectorSvgRef} className={styles.connectorLines} aria-hidden="true"></svg>

        <div className={styles.cardOverlay} aria-hidden="true">
            <div
              ref={(el) => { popupRefs.current.cpop1 = el; }}
              className={`${styles.cardFacePopup} ${styles.orange} ${popups.cpop1 ? styles.visible : ''}`}
            >
              entity_match: AI_ENGINEER
            </div>
            <div
              ref={(el) => { popupRefs.current.cpop2 = el; }}
              className={`${styles.cardFacePopup} ${styles.green} ${popups.cpop2 ? styles.visible : ''}`}
            >
              skill_match: LLM_PIPELINES
            </div>
        </div>

    </section>
  );
};

export default Hero;