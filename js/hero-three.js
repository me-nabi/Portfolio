/* FILE: js/hero-three.js */

// Three.js AI Resume Scanner
(function() {
    const heroCanvas = document.getElementById('hero-canvas');
    const heroSection = document.querySelector('.hero');
    
    if (!heroCanvas || typeof THREE === 'undefined') {
        console.warn('Hero canvas or Three.js not available');
        return;
    }

    const scene = new THREE.Scene();
    
    const camera = new THREE.PerspectiveCamera(
        45,
        heroCanvas.clientWidth / heroCanvas.clientHeight,
        0.1,
        1000
    );
    camera.position.set(0, -0.7, 10);
    camera.lookAt(0, -0.7, 0);

    const renderer = new THREE.WebGLRenderer({ 
        alpha: true, 
        antialias: true 
    });
    renderer.setSize(heroCanvas.clientWidth, heroCanvas.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    heroCanvas.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0x0d1109, 0.4);
    scene.add(ambientLight);

    const primaryLight = new THREE.PointLight(0xf97316, 1.5, 20);
    primaryLight.position.set(3, 3, 4);
    scene.add(primaryLight);

    const secondaryLight = new THREE.PointLight(0x22c55e, 1.2, 15);
    secondaryLight.position.set(-3, 2, 3);
    scene.add(secondaryLight);

    const rimLight = new THREE.PointLight(0xffffff, 0.6, 12);
    rimLight.position.set(0, -2, -2);
    scene.add(rimLight);

    // Front lights - focused on header, less on content
    const frontLight1 = new THREE.PointLight(0xffffff, 1.5);
    frontLight1.position.set(0, 2, 6);  // positioned higher for header
    scene.add(frontLight1);
    
    const frontLight2 = new THREE.PointLight(0xf97316, 0.6);
    frontLight2.position.set(-2, 2, 5);
    scene.add(frontLight2);
    
    const frontLight3 = new THREE.PointLight(0x22c55e, 0.4);
    frontLight3.position.set(2, 1.5, 5);
    scene.add(frontLight3);

    // Create resume texture with BRIGHT colors
    function createResumeTexture() {
        const canvas = document.createElement('canvas');
        canvas.width = 768;
        canvas.height = 1024;
        const ctx = canvas.getContext('2d');

        // BACKGROUND — very dark base
        ctx.fillStyle = '#0f1408';
        ctx.fillRect(0, 0, 768, 1024);

        // TOP ACCENT BAR (bright)
        const grad = ctx.createLinearGradient(0, 0, 768, 0);
        grad.addColorStop(0, '#f97316');
        grad.addColorStop(1, '#22c55e');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 768, 14);

        // HEADER BACKGROUND - MUCH BRIGHTER for clear text visibility
        ctx.fillStyle = '#3d5228';
        ctx.fillRect(0, 14, 768, 130);

        // NAME - Crystal clear, no blur
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 58px Arial, sans-serif';
        ctx.fillText('Md Ehtasham Nabi', 36, 75);

        // ROLE - Bright orange, no blur
        ctx.fillStyle = '#ff9933';
        ctx.font = 'bold 30px monospace';
        ctx.fillText('AI Engineer', 38, 118);

        // DIVIDER
        ctx.strokeStyle = 'rgba(249,115,22,0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(36, 148);
        ctx.lineTo(732, 148);
        ctx.stroke();

        // SKILLS LABEL (very dim)
        ctx.fillStyle = '#147040';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('// CORE SKILLS', 36, 178);

        // SKILL BARS (much darker)
        const skills = [
            { label:'LLM Engineering', w:626, pct:'92%' },
            { label:'RAG Pipelines',   w:591, pct:'88%' },
            { label:'Python/FastAPI',  w:643, pct:'95%' },
            { label:'LangChain/LlamaIndex', w:542, pct:'82%' },
            { label:'Model Fine-tuning', w:612, pct:'90%' },
            { label:'Vector Databases', w:568, pct:'85%' }
        ];
        skills.forEach((s, i) => {
            const by = 196 + i * 28;
            // base (much darker)
            ctx.fillStyle = '#0a0f06';
            ctx.fillRect(36, by, 696, 16);
            // fill (darker orange)
            ctx.fillStyle = '#a84815';
            ctx.fillRect(36, by, s.w, 16);
            // label (darker text)
            ctx.fillStyle = '#7a8a6a';
            ctx.font = 'bold 11px monospace';
            ctx.fillText(s.label, 40, by + 11);
            // percentage
            ctx.fillStyle = '#5a6a4a';
            ctx.font = '10px monospace';
            ctx.fillText(s.pct, 740 - ctx.measureText(s.pct).width, by + 11);
        });

        // EXPERIENCE LABEL (very dim)
        ctx.fillStyle = '#147040';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('// EXPERIENCE', 36, 378);

        // Job 1
        ctx.fillStyle = '#9aa58a';
        ctx.font = 'bold 16px Arial';
        ctx.fillText('Senior AI Engineer', 36, 402);
        ctx.fillStyle = '#a84815';
        ctx.font = '500 13px monospace';
        ctx.fillText('@ Tech Company Inc.', 36, 420);
        ctx.fillStyle = '#4a5a3a';
        ctx.font = '12px monospace';
        ctx.fillText('Jan 2024 - Present', 36, 436);
        ctx.fillStyle = '#6a7a5a';
        ctx.font = '12px Arial';
        ctx.fillText('• Built RAG systems processing 10M+ documents', 36, 454);
        ctx.fillText('• Fine-tuned LLMs improving accuracy by 35%', 36, 470);
        ctx.fillText('• Deployed AI agents handling 50K queries/day', 36, 486);

        // Job 2
        ctx.fillStyle = '#9aa58a';
        ctx.font = 'bold 16px Arial';
        ctx.fillText('AI/ML Engineer', 36, 514);
        ctx.fillStyle = '#a84815';
        ctx.font = '500 13px monospace';
        ctx.fillText('@ Startup Labs', 36, 532);
        ctx.fillStyle = '#4a5a3a';
        ctx.font = '12px monospace';
        ctx.fillText('Jun 2022 - Dec 2023', 36, 548);
        ctx.fillStyle = '#6a7a5a';
        ctx.font = '12px Arial';
        ctx.fillText('• Developed NLP pipelines with 92% accuracy', 36, 566);
        ctx.fillText('• Implemented vector search using Pinecone', 36, 582);

        // EDUCATION LABEL (very dim)
        ctx.fillStyle = '#147040';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('// EDUCATION', 36, 612);

        ctx.fillStyle = '#9aa58a';
        ctx.font = 'bold 15px Arial';
        ctx.fillText('B.Tech in Computer Science', 36, 636);
        ctx.fillStyle = '#a84815';
        ctx.font = '13px monospace';
        ctx.fillText('University Name', 36, 654);
        ctx.fillStyle = '#4a5a3a';
        ctx.font = '12px monospace';
        ctx.fillText('2018 - 2022 | GPA: 3.8/4.0', 36, 670);

        // PROJECTS LABEL (very dim)
        ctx.fillStyle = '#147040';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('// KEY PROJECTS', 36, 700);

        ctx.fillStyle = '#6a7a5a';
        ctx.font = '12px Arial';
        ctx.fillText('• Enterprise RAG System - 98% accuracy', 36, 722);
        ctx.fillText('• Multi-Agent AI Framework - 5K users', 36, 738);
        ctx.fillText('• Custom LLM Fine-tuning Pipeline', 36, 754);
        ctx.fillText('• Real-time Document Intelligence API', 36, 770);

        // CERTIFICATIONS
        ctx.fillStyle = '#147040';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('// CERTIFICATIONS', 36, 800);
        ctx.fillStyle = '#6a7a5a';
        ctx.font = '12px Arial';
        ctx.fillText('• AWS Machine Learning Specialty', 36, 822);
        ctx.fillText('• DeepLearning.AI LangChain Expert', 36, 838);

        // BOTTOM DIVIDER (very dim)
        ctx.strokeStyle = 'rgba(20,112,64,0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(36, 860);
        ctx.lineTo(732, 860);
        ctx.stroke();

        // CONTACT INFO AT BOTTOM
        ctx.fillStyle = '#147040';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('// CONTACT', 36, 890);
        ctx.fillStyle = '#6a7a5a';
        ctx.font = '12px monospace';
        ctx.fillText('Email: your.email@example.com', 36, 912);
        ctx.fillText('GitHub: github.com/yourhandle', 36, 928);
        ctx.fillText('LinkedIn: linkedin.com/in/yourprofile', 36, 944);

        // SCANLINE OVERLAY (stronger for darker effect)
        for (let sy = 0; sy < 1024; sy += 3) {
            ctx.fillStyle = 'rgba(0,0,0,0.18)';
            ctx.fillRect(0, sy, 768, 1.5);
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        return texture;
    }

    // Resume card - BIGGER SIZE
    const cardGeometry = new THREE.BoxGeometry(3.8, 5.2, 0.06);
    const cardMaterial = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x1a2010),
        map: createResumeTexture(),
        metalness: 0.0,
        roughness: 0.95,
        emissive: new THREE.Color(0x0a1006),
        emissiveIntensity: 0.3
    });
    const resumeCard = new THREE.Mesh(cardGeometry, cardMaterial);
    resumeCard.position.set(0, 0, 0);
    resumeCard.rotation.y = 0.15;
    resumeCard.rotation.x = -0.05;
    scene.add(resumeCard);

    // Card edge outline
    const cardEdges = new THREE.EdgesGeometry(cardGeometry);
    const cardEdgeMaterial = new THREE.LineBasicMaterial({ 
        color: 0xf97316, 
        transparent: true, 
        opacity: 0.8 
    });
    const cardOutline = new THREE.LineSegments(cardEdges, cardEdgeMaterial);
    resumeCard.add(cardOutline);

    // Scan line setup
    const scanGroup = new THREE.Group();
    resumeCard.add(scanGroup);

    // Main bright line - WIDER
    const scanLineGeo = new THREE.PlaneGeometry(3.9, 0.022);
    const scanLineMat = new THREE.MeshBasicMaterial({
        color: 0x22c55e, 
        transparent: true, 
        opacity: 1.0, 
        depthWrite: false
    });
    const scanLine = new THREE.Mesh(scanLineGeo, scanLineMat);
    scanGroup.add(scanLine);

    // Glow line behind it - WIDER
    const glowLineGeo = new THREE.PlaneGeometry(3.9, 0.12);
    const glowLineMat = new THREE.MeshBasicMaterial({
        color: 0x22c55e, 
        transparent: true, 
        opacity: 0.18, 
        depthWrite: false
    });
    const glowLine = new THREE.Mesh(glowLineGeo, glowLineMat);
    glowLine.position.z = -0.01;
    scanGroup.add(glowLine);

    // Scan state variables - BIGGER CARD LIMITS
    let scanY = 2.65;
    const SCAN_TOP = 2.65;
    const SCAN_BOTTOM = -2.65;
    const SCAN_SPEED = 0.008;
    let scanPaused = false;
    let scanPauseTimer = 0;
    const SCAN_PAUSE_FRAMES = 90;

    // Popup management - appear one by one as scan passes
    const popupTriggers = [
        { id: 'cpop1', yPos: 2.0, fadeTime: 2000 },   // ai_engineer
        { id: 'cpop2', yPos: 0.8, fadeTime: 2000 },   // llm_pipeline
        { id: 'cpop3', yPos: -0.6, fadeTime: 2000 },  // rag_system
        { id: 'cpop4', yPos: -2.2, fadeTime: 2000 },  // fine_tuning
    ];
    const popupShown = new Set();
    const popupTimers = {};

    function updatePopups(scanY, scanPaused, scanPauseTimer) {
        if (scanPaused && scanPauseTimer < 10) {
            popupTriggers.forEach(p => {
                const el = document.getElementById(p.id);
                if(el) el.classList.remove('visible');
            });
            popupShown.clear();
            // Clear all timers
            Object.values(popupTimers).forEach(timer => clearTimeout(timer));
            return;
        }
        
        // Show popup when scan line passes through its Y position
        popupTriggers.forEach(p => {
            // Scan line moving down, trigger when it crosses popup position
            if (scanY <= p.yPos && scanY >= p.yPos - 0.3 && !popupShown.has(p.id)) {
                popupShown.add(p.id);
                const el = document.getElementById(p.id);
                if (el) {
                    el.classList.add('visible');
                    // Auto-fade after specified time
                    popupTimers[p.id] = setTimeout(() => {
                        el.classList.remove('visible');
                    }, p.fadeTime);
                }
            }
        });
    }

    // Mouse parallax
    let targetRotX = -0.05, targetRotY = 0.15;
    let currentRotX = -0.05, currentRotY = 0.15;

    heroSection.addEventListener('mousemove', (e) => {
        const rect = heroSection.getBoundingClientRect();
        const mouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
        const mouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
        targetRotY = 0.15 + mouseX * 0.25;
        targetRotX = -0.05 - mouseY * 0.15;
    });

    heroSection.addEventListener('mouseleave', () => {
        targetRotY = 0.15;
        targetRotX = -0.05;
    });

    heroCanvas.addEventListener('mouseenter', () => { frontLight1.intensity = 1.8; });
    heroCanvas.addEventListener('mouseleave', () => { frontLight1.intensity = 1.5; });

    // Animation state
    const startTime = Date.now();

    // Update scan line
    function updateScanLine() {
        if (scanPaused) {
            scanPauseTimer++;
            if (scanPauseTimer >= SCAN_PAUSE_FRAMES) {
                scanPaused = false;
                scanPauseTimer = 0;
                scanY = SCAN_TOP;
            }
            scanGroup.visible = false;
            return;
        }
        scanGroup.visible = true;
        scanY -= SCAN_SPEED;
        scanGroup.position.y = scanY;
        scanGroup.position.z = 0.04;
        
        // Flash intensity as it moves
        scanLineMat.opacity = 0.7 + Math.sin(Date.now() * 0.01) * 0.3;
        
        if (scanY <= SCAN_BOTTOM) {
            scanPaused = true;
            scanY = SCAN_BOTTOM;
        }
    }

    // Animation loop
    function animateHero() {
        requestAnimationFrame(animateHero);

        const elapsedTime = (Date.now() - startTime) / 1000;
        const time = elapsedTime;

        // Entry animation (0-1.8s)
        if (elapsedTime < 1.8) {
            const progress = elapsedTime / 1.8;
            const eased = 1 - Math.pow(1 - progress, 3);
            resumeCard.position.y = -6 + (6 * eased);
        } else {
            resumeCard.position.y = 0;

            // Scan line animation
            if (elapsedTime >= 2) {
                updateScanLine();
                updatePopups(scanY, scanPaused, scanPauseTimer);
                const sp = (SCAN_TOP - scanY) / (SCAN_TOP - SCAN_BOTTOM);
                window.dispatchEvent(new CustomEvent('scanProgress', {
                    detail: { progress: Math.min(1, Math.max(0, sp)), paused: scanPaused, pauseTimer: scanPauseTimer }
                }));
            }
        }

        // Resume float animation
        resumeCard.position.y += Math.sin(time * 0.7) * 0.003;

        // Mouse parallax smooth lerp
        currentRotY += (targetRotY - currentRotY) * 0.06;
        currentRotX += (targetRotX - currentRotX) * 0.06;
        resumeCard.rotation.y = currentRotY;
        resumeCard.rotation.x = currentRotX;

        // Sync overlays via event
        window.dispatchEvent(new CustomEvent('threeSync'));

        renderer.render(scene, camera);
    }

    // Handle resize
    function onHeroResize() {
        camera.aspect = heroCanvas.clientWidth / heroCanvas.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(heroCanvas.clientWidth, heroCanvas.clientHeight);
    }

    window.addEventListener('resize', onHeroResize);

    // Expose Three.js objects to overlay system
    window.portfolioThree = {
        resumeCard,
        camera,
        renderer,
        scene
    };

    // Dispatch ready event
    window.dispatchEvent(new CustomEvent('threeReady'));

    animateHero();
})();
