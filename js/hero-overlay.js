/* FILE: js/hero-overlay.js */

// Hero Overlay System - Syncs HTML overlays with 3D card position + extraction animation
(function() {
    let portfolioThree = null;

    // Shared card screen coords for connector lines
    let _tlX = 0, _tlY = 0, _cardScreenWidth = 0, _cardScreenHeight = 0;

    // â”€â”€â”€ CONNECTOR LINE DRAWING â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    function drawConnector(fromEl, toX, toY, color) {
        const svg = document.getElementById('connector-lines');
        if (!svg || !fromEl) return;

        const fromRect = fromEl.getBoundingClientRect();
        const x1 = fromRect.right + 4;
        const y1 = fromRect.top + fromRect.height / 2;

        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x1);
        line.setAttribute('y1', y1);
        line.setAttribute('x2', x1);
        line.setAttribute('y2', y1);
        line.setAttribute('stroke', color || '#22c55e');
        line.setAttribute('stroke-width', '1');
        line.setAttribute('stroke-dasharray', '4 3');
        line.setAttribute('opacity', '0.5');
        svg.appendChild(line);

        const startTime = performance.now();
        const duration = 500;
        function animLine(now) {
            const t = Math.min((now - startTime) / duration, 1);
            line.setAttribute('x2', x1 + (toX - x1) * t);
            line.setAttribute('y2', y1 + (toY - y1) * t);
            if (t < 1) {
                requestAnimationFrame(animLine);
            } else {
                setTimeout(() => {
                    line.style.transition = 'opacity 0.5s';
                    line.style.opacity = '0';
                    setTimeout(() => { if (svg.contains(line)) svg.removeChild(line); }, 600);
                }, 2000);
            }
        }
        requestAnimationFrame(animLine);
    }

    // â”€â”€â”€ EXTRACTION SEQUENCE â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    const extractionSequence = [
        {
            progress: 0.10, fired: false, action: () => {
                const block = document.getElementById('exb-name');
                if (block) block.classList.add('visible');
                const h = document.getElementById('extract-header-text');
                if (h) h.textContent = '// extracting: name_field...';
                setTimeout(() => {
                    drawConnector(
                        document.getElementById('exb-name'),
                        _tlX + _cardScreenWidth * 0.3,
                        _tlY + _cardScreenHeight * 0.06,
                        '#f97316'
                    );
                }, 200);
            }
        },
        {
            progress: 0.22, fired: false, action: () => {
                const block = document.getElementById('exb-role');
                if (block) block.classList.add('visible');
                const h = document.getElementById('extract-header-text');
                if (h) h.textContent = '// extracting: role_field...';
                const roleText = 'AI Engineer';
                const roleEl = block ? block.querySelector('.extract-role-text') : null;
                if (roleEl) {
                    let i = 0;
                    roleEl.textContent = '';
                    const typeInterval = setInterval(() => {
                        if (i < roleText.length) { roleEl.textContent += roleText[i++]; }
                        else { clearInterval(typeInterval); }
                    }, 60);
                }
                setTimeout(() => {
                    drawConnector(
                        document.getElementById('exb-role'),
                        _tlX + _cardScreenWidth * 0.4,
                        _tlY + _cardScreenHeight * 0.12,
                        '#f97316'
                    );
                }, 200);
            }
        },
        {
            progress: 0.38, fired: false, action: () => {
                const block = document.getElementById('exb-skills');
                if (block) block.classList.add('visible');
                const h = document.getElementById('extract-header-text');
                if (h) h.textContent = '// extracting: skills[]...';
                const skillsList = document.getElementById('extract-skills-list');
                if (skillsList) {
                    const skills = [
                        'LLM Engineering', 'RAG Pipelines', 'Python',
                        'LangChain', 'Fine-tuning', 'FastAPI', 'HuggingFace'
                    ];
                    skillsList.innerHTML = '';
                    skills.forEach((skill, idx) => {
                        const tag = document.createElement('span');
                        tag.className = 'extract-skill-tag';
                        tag.textContent = skill;
                        skillsList.appendChild(tag);
                        setTimeout(() => tag.classList.add('visible'), idx * 120);
                    });
                }
                setTimeout(() => {
                    drawConnector(
                        document.getElementById('exb-skills'),
                        _tlX + _cardScreenWidth * 0.3,
                        _tlY + _cardScreenHeight * 0.32,
                        '#f97316'
                    );
                }, 400);
            }
        },
        {
            progress: 0.55, fired: false, action: () => {
                const block = document.getElementById('exb-exp');
                if (block) block.classList.add('visible');
                const h = document.getElementById('extract-header-text');
                if (h) h.textContent = '// extracting: education[]...';
                const expTitle = block ? block.querySelector('.extract-exp-title') : null;
                const expCo = block ? block.querySelector('.extract-exp-company') : null;
                const expDate = block ? block.querySelector('.extract-exp-date') : null;
                setTimeout(() => { if (expTitle) expTitle.textContent = 'B.Tech — Computer Science'; }, 100);
                setTimeout(() => { if (expCo) expCo.textContent = 'MVJ College of Engineering'; }, 400);
                setTimeout(() => { if (expDate) expDate.textContent = 'batch: 2022 → 2026'; }, 700);
                setTimeout(() => {
                    drawConnector(
                        document.getElementById('exb-exp'),
                        _tlX + _cardScreenWidth * 0.3,
                        _tlY + _cardScreenHeight * 0.52,
                        '#22c55e'
                    );
                }, 400);
            }
        },
        {
            progress: 0.90, fired: false, action: () => {
                const block = document.getElementById('exb-score');
                if (block) block.classList.add('visible');
                const h = document.getElementById('extract-header-text');
                if (h) h.textContent = '// analysis_complete âœ“';
                const dot = document.getElementById('extract-status-dot');
                if (dot) dot.classList.add('active');
                setTimeout(() => {
                    const fill = document.getElementById('score-bar-fill');
                    const pct = document.getElementById('score-pct');
                    if (fill) fill.style.width = '94%';
                    let count = 0;
                    const counter = setInterval(() => {
                        count += 2;
                        if (count >= 94) { count = 94; clearInterval(counter); }
                        if (pct) pct.textContent = count + '%';
                    }, 30);
                }, 300);
            }
        }
    ];

    function fireExtractionSequence(scanProgress) {
        extractionSequence.forEach(step => {
            if (!step.fired && scanProgress >= step.progress) {
                step.fired = true;
                step.action();
            }
        });
    }

    function resetExtractionSequence() {
        extractionSequence.forEach(s => { s.fired = false; });
        ['exb-name', 'exb-role', 'exb-skills', 'exb-exp', 'exb-score'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.remove('visible');
        });
        const sl = document.getElementById('extract-skills-list');
        if (sl) sl.innerHTML = '';
        const fill = document.getElementById('score-bar-fill');
        if (fill) fill.style.width = '0%';
        const pct = document.getElementById('score-pct');
        if (pct) pct.textContent = '0%';
        const roleEl = document.querySelector('.extract-role-text');
        if (roleEl) roleEl.textContent = '';
        const headerEl = document.getElementById('extract-header-text');
        if (headerEl) headerEl.textContent = '// awaiting_scan...';
        const dot = document.getElementById('extract-status-dot');
        if (dot) dot.classList.remove('active');
    }

    // â”€â”€â”€ THREE.JS OVERLAY SYNC â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    window.addEventListener('threeReady', function() {
        portfolioThree = window.portfolioThree;
        if (!portfolioThree) { console.warn('portfolioThree not available'); return; }
        initOverlaySystem();
    });

    // hero-three.js loads first and fires threeReady before this listener registers.
    // Check immediately in case the event already fired.
    if (window.portfolioThree) {
        portfolioThree = window.portfolioThree;
        initOverlaySystem();
    }

    function initOverlaySystem() {
        const { resumeCard, camera, renderer } = portfolioThree;
        const cardW = 3.8;
        const cardH = 5.2;

        function syncCardOverlays() {
            const canvasRect = renderer.domElement.getBoundingClientRect();

            const topLeftNDC = new THREE.Vector3(-cardW / 2, cardH / 2, 0.07);
            topLeftNDC.applyMatrix4(resumeCard.matrixWorld);
            topLeftNDC.project(camera);

            const topRightNDC = new THREE.Vector3(cardW / 2, cardH / 2, 0.07);
            topRightNDC.applyMatrix4(resumeCard.matrixWorld);
            topRightNDC.project(camera);

            const tlX = canvasRect.left + ((topLeftNDC.x + 1) / 2) * canvasRect.width;
            const tlY = canvasRect.top + ((-topLeftNDC.y + 1) / 2) * canvasRect.height;
            const trX = canvasRect.left + ((topRightNDC.x + 1) / 2) * canvasRect.width;
            const cardScreenWidth = trX - tlX;
            const cardScreenHeight = cardScreenWidth * (cardH / cardW);

            // Store for connector lines
            _tlX = tlX; _tlY = tlY;
            _cardScreenWidth = cardScreenWidth;
            _cardScreenHeight = cardScreenHeight;

            // Hide contact icons
            const iconsEl = document.getElementById('card-contact-icons');
            if (iconsEl) iconsEl.style.display = 'none';

            // Position card-face popups
            const popupPositions = [
                { id: 'cpop1', xFrac: 0.08, yFrac: 0.22 },
                { id: 'cpop2', xFrac: 0.08, yFrac: 0.42 },
                { id: 'cpop3', xFrac: 0.52, yFrac: 0.58 },
                { id: 'cpop4', xFrac: 0.52, yFrac: 0.78 }
            ];
            popupPositions.forEach(p => {
                const el = document.getElementById(p.id);
                if (!el) return;
                el.style.position = 'fixed';
                el.style.left = (tlX + cardScreenWidth * p.xFrac) + 'px';
                el.style.top = (tlY + cardScreenHeight * p.yFrac) + 'px';
                const scale = cardScreenWidth / 280;
                el.style.transform = el.classList.contains('visible')
                    ? `scale(${Math.max(0.5, scale)}) translateY(0px)`
                    : `scale(${Math.max(0.5, scale)}) translateY(4px)`;
                el.style.transformOrigin = 'top left';
            });

            // Bottom bar is now positioned with CSS sticky, no JS positioning needed
        }

        window.addEventListener('threeSync', syncCardOverlays);

        window.addEventListener('scanProgress', (e) => {
            const { progress, paused, pauseTimer } = e.detail;
            if (paused && pauseTimer < 10) {
                resetExtractionSequence();
                ['cpop1', 'cpop2', 'cpop3', 'cpop4'].forEach(id => {
                    const el = document.getElementById(id);
                    if (el) el.classList.remove('visible');
                });
                return;
            }
            fireExtractionSequence(progress);
        });
    }

    // â”€â”€â”€ OCR STATUS BAR ANIMATION â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    const ocrTextEl = document.getElementById('ocr-text');
    const ocrProgressEl = document.getElementById('ocr-progress');
    const ocrBarEl = document.getElementById('ocr-bar');
    const ocrPctEl = document.getElementById('ocr-pct');
    const ocrStatusInnerEl = document.getElementById('ocr-status-inner');

    if (ocrTextEl && ocrProgressEl && ocrBarEl && ocrPctEl && ocrStatusInnerEl) {
        function setStatus(text, color) {
            ocrTextEl.textContent = text;
            ocrStatusInnerEl.style.color = color;
        }

        function runProgress(durationMs, done) {
            ocrProgressEl.style.display = 'inline-flex';
            ocrProgressEl.style.alignItems = 'center';
            ocrProgressEl.style.gap = '6px';
            ocrBarEl.style.width = '0px';
            ocrPctEl.textContent = '0%';
            const start = performance.now();
            function tick(now) {
                const t = Math.min(1, (now - start) / durationMs);
                ocrBarEl.style.width = (t * 80) + 'px';
                ocrPctEl.textContent = Math.round(t * 100) + '%';
                if (t < 1) requestAnimationFrame(tick);
                else done();
            }
            requestAnimationFrame(tick);
        }

        function cycleStatus() {
            ocrProgressEl.style.display = 'none';
            setStatus(' Initializing OCR engine... [READY]', '#9ca38a');
            setTimeout(() => {
                setStatus(' Scanning document...', '#f97316');
                runProgress(2000, () => {
                    ocrProgressEl.style.display = 'none';
                    setStatus(' Extracting entities... [skill_detected: LLM]', '#22c55e');
                    setTimeout(() => {
                        setStatus(' Analysis complete. Score: EXCEPTIONAL âœ“', '#eab308');
                        setTimeout(cycleStatus, 2000);
                    }, 2200);
                });
            }, 2500);
        }

        setTimeout(cycleStatus, 400);
    }

    // â”€â”€â”€ DOWNLOAD BUTTON â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    const resumeDlBtn = document.getElementById('card-dl-btn');
    if (resumeDlBtn) {
        resumeDlBtn.addEventListener('click', function() {
            const btn = this;
            const origText = btn.textContent;
            btn.textContent = 'loading...';
            btn.style.borderColor = '#22c55e';
            btn.style.color = '#22c55e';
            setTimeout(() => { btn.textContent = 'done âœ“'; }, 800);
            setTimeout(() => {
                btn.textContent = origText;
                btn.style.borderColor = '';
                btn.style.color = '';
            }, 2500);
        });
    }
})();
