/* FILE: js/main.js */

// Toggle epoch cards
function toggleEpoch(card) {
    const isOpen = card.classList.contains('open');
    document.querySelectorAll('.epoch-card.open').forEach(c => c.classList.remove('open'));
    if (!isOpen) card.classList.add('open');
}

// Contact form submit handler
function handleSubmit(btn) {
    btn.textContent = '> sending...';
    btn.disabled = true;
    setTimeout(() => {
        btn.textContent = '> [SUCCESS] Message sent ✓';
        btn.style.background = 'var(--accent2)';
    }, 1500);
}

// Navbar scroll effect
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Mobile menu toggle
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('active');
});

// Close mobile menu when link clicked
navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('active');
    });
});

// Scroll-triggered animations
const sections = document.querySelectorAll('section:not(.hero)');
const observerOptions = {
    threshold: 0.15,
    rootMargin: '0px 0px -100px 0px'
};

const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, observerOptions);

sections.forEach(section => {
    sectionObserver.observe(section);
});

// Timeline line fill animation for training_runs
const trainingSection = document.getElementById('training');
if (trainingSection) {
    const lineObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const lines = trainingSection.querySelectorAll('.epoch-line');
                lines.forEach((line, i) => {
                    setTimeout(() => {
                        line.classList.add('visible');
                    }, i * 250);
                });
                lineObserver.disconnect();
            }
        });
    }, { threshold: 0.2 });
    lineObserver.observe(trainingSection);
}

// Projects view toggle (featured vs grid)
let projectsExpanded = false;

function toggleProjectsView() {
    const container = document.getElementById('projects-container');
    const btnText = document.getElementById('toggle-btn-text');
    const stateText = document.getElementById('projects-state-text');
    
    if (!container || !btnText || !stateText) return;
    
    const totalProjects = container.querySelectorAll('.project-item').length;
    const featuredCount = container.querySelectorAll('.project-item:not(.compact-only)').length;

    projectsExpanded = !projectsExpanded;

    // Reset all flipped cards when toggling
    container.querySelectorAll('.flip-card.flipped').forEach(c => c.classList.remove('flipped'));

    if (projectsExpanded) {
        // Switch to grid mode
        container.classList.remove('projects-featured-mode');
        // Force reflow to restart animations
        void container.offsetWidth;
        container.classList.add('projects-grid-mode');
        btnText.textContent = 'collapse_outputs()';
        
        // Animate state text
        stateText.style.opacity = '0';
        setTimeout(() => {
            stateText.textContent = `// showing: all_outputs[${totalProjects}]`;
            stateText.style.opacity = '1';
        }, 200);

    } else {
        // Switch back to featured mode
        container.classList.remove('projects-grid-mode');
        // Force reflow
        void container.offsetWidth;
        container.classList.add('projects-featured-mode');
        btnText.textContent = 'load_more_outputs()';

        stateText.style.opacity = '0';
        setTimeout(() => {
            stateText.textContent = `// showing: featured_runs[${featuredCount}]`;
            stateText.style.opacity = '1';
        }, 200);
    }
}

// Keyboard shortcut: press M to toggle projects view
document.addEventListener('keydown', (e) => {
    if (e.key === 'm' || e.key === 'M') {
        const inferenceSection = document.getElementById('inference');
        if (inferenceSection) toggleProjectsView();
    }
});

// Add state text transition on load
document.addEventListener('DOMContentLoaded', () => {
    const stateText = document.getElementById('projects-state-text');
    if (stateText) {
        stateText.style.transition = 'opacity 0.2s ease';
    }
});

// Project cards expandable
const projectCards = document.querySelectorAll('.project-card');
projectCards.forEach(card => {
    const header = card.querySelector('.project-header');
    if (header) {
        header.addEventListener('click', () => {
            card.classList.toggle('expanded');
        });
    }
});

// AI Terminal Widget
const aiToggle = document.getElementById('aiToggle');
const aiPanel = document.getElementById('aiPanel');
const aiSend = document.getElementById('aiSend');
const aiInput = document.getElementById('aiInput');
const aiMessages = document.getElementById('aiMessages');

if (aiToggle && aiPanel) {
    aiToggle.addEventListener('click', () => {
        aiPanel.classList.toggle('active');
    });
}

if (aiMessages && aiInput && aiSend) {
    const addAIMessage = (message) => {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'ai-message';
        messageDiv.innerHTML = `<span class="ai-prompt">&gt;</span> ${message}`;
        aiMessages.appendChild(messageDiv);
        aiMessages.scrollTop = aiMessages.scrollHeight;
    };

    const handleAIQuery = () => {
        const query = aiInput.value.trim();
        if (!query) return;

        addAIMessage(`You: ${query}`);
        aiInput.value = '';

        setTimeout(() => {
            addAIMessage('Running query... <span style="color: var(--accent2)">[OK]</span>');
        }, 500);

        setTimeout(() => {
            addAIMessage('Ehtasham is currently open to backend roles. Initializing response...');
        }, 1200);

        setTimeout(() => {
            const responses = [
                'Ehtasham specializes in data extraction, backend APIs, and GCP automation. His expertise includes Python, Pandas, and building scalable pipelines.',
                'You can reach Ehtasham via the contact form below or connect on LinkedIn. He responds within 24 hours.',
                'Ehtasham has successfully delivered 4+ production architectures with zero-downtime deployment records.',
                'His unique background in music and cricket brings creative problem-solving to complex technical challenges.'
            ];
            const randomResponse = responses[Math.floor(Math.random() * responses.length)];
            addAIMessage(randomResponse);
        }, 2000);
    };

    aiSend.addEventListener('click', handleAIQuery);
    aiInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleAIQuery();
        }
    });
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// ── SKILL ROWS: build HTML ──
document.querySelectorAll('.skill-row').forEach(row => {
    const skill = row.dataset.skill;
    const pct   = parseInt(row.dataset.pct);
    const ver   = row.dataset.ver;
    const projects = row.dataset.projects;
    
    let barColor;
    if (pct >= 88) {
        barColor = 'linear-gradient(to right, #f97316, #22c55e)';
    } else if (pct >= 78) {
        barColor = 'linear-gradient(to right, #f97316, #eab308)';
    } else {
        barColor = 'linear-gradient(to right, #ea580c, #f97316)';
    }
    
    const tooltipHTML = projects 
        ? `<span class="skill-tooltip">used in: ${projects}</span>`
        : '';
    
    row.innerHTML = `
        <span class="skill-name">
            ${skill}
            <span class="skill-ver">${ver}</span>
        </span>
        <div class="skill-bar-wrap">
            <div class="skill-bar-fill" 
                 data-target="${pct}"
                 style="background: ${barColor}">
            </div>
        </div>
        <span class="skill-pct">${pct}%</span>
        ${tooltipHTML}
    `;
});

// ── TERMINAL ANIMATION DATA ──
const terminalLines = [
    { type:'cmd',  text:'pip install -r requirements.nabi.txt', delay:0 },
    { type:'info', text:'Resolving 5 dependency groups...', delay:600 },
    { type:'pkg',  text:'Installing langchain langraph...', delay:1100 },
    { type:'ok',   text:'✓ nlp_stack      [████████████] done', delay:1700 },
    { type:'pkg',  text:'Installing torch transformers...', delay:2100 },
    { type:'ok',   text:'✓ ml_core        [████████████] done', delay:2700 },
    { type:'pkg',  text:'Installing tesseract doctr faiss...', delay:3000 },
    { type:'ok',   text:'✓ vision_data    [████████████] done', delay:3600 },
    { type:'pkg',  text:'Installing fastapi uvicorn...', delay:3900 },
    { type:'ok',   text:'✓ backend_sys    [████████████] done', delay:4400 },
    { type:'warn', text:'NOTE: java, cpp loaded from system', delay:4700 },
    { type:'ok',   text:'✓ languages      [██████████░░] done', delay:5100 },
    { type:'info', text:'', delay:5400 },
    { type:'ok',   text:'Successfully installed 23 packages', delay:5600 },
    { type:'cmd',  text:'python -c "import nabi; nabi.run()"', delay:6200 },
    { type:'ok',   text:'>> All systems nominal. Ready ✓', delay:7000 },
];

// ── INTERSECTION OBSERVER ──
const stackSection = document.getElementById('stack');
if (stackSection) {
    const stackObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                startDepsAnimation();
                stackObserver.disconnect();
            }
        });
    }, { threshold: 0.2 });
    stackObserver.observe(stackSection);
}

function startDepsAnimation() {
    const body = document.getElementById('deps-terminal-body');
    if (!body) return;
    body.innerHTML = '';

    // Add cursor initially
    const cursorEl = document.createElement('span');
    cursorEl.className = 'term-cursor';
    body.appendChild(cursorEl);

    terminalLines.forEach((line, i) => {
        setTimeout(() => {
            // Remove cursor
            const cur = body.querySelector('.term-cursor');
            if (cur) cur.remove();

            const el = document.createElement('div');
            el.className = `term-line ${line.type}`;

            if (line.type === 'cmd') {
                el.innerHTML = `
                    <span class="term-prompt">(venv) $</span>
                    <span>${line.text}</span>`;
            } else {
                el.innerHTML = `<span>${line.text}</span>`;
            }

            body.appendChild(el);
            requestAnimationFrame(() => el.classList.add('visible'));

            // Re-add cursor after last line
            if (i === terminalLines.length - 1) {
                const newCursor = document.createElement('div');
                newCursor.className = 'term-line visible';
                newCursor.innerHTML = `
                    <span class="term-prompt">(venv) $</span>
                    <span class="term-cursor"></span>`;
                body.appendChild(newCursor);
                
                // Add replay button after animation completes
                setTimeout(() => {
                    const replayBtn = document.createElement('div');
                    replayBtn.className = 'term-replay-btn';
                    replayBtn.innerHTML = '// replay_animation()';
                    replayBtn.onclick = () => {
                        replayBtn.remove();
                        startDepsAnimation();
                    };
                    body.appendChild(replayBtn);
                }, 500);
            } else {
                const newCursor = document.createElement('span');
                newCursor.className = 'term-cursor';
                body.appendChild(newCursor);
            }

            // Auto-scroll terminal
            body.scrollTop = body.scrollHeight;

        }, line.delay);
    });

    // Animate skill bars after short delay
    setTimeout(() => {
        document.querySelectorAll('.skill-bar-fill').forEach((bar, i) => {
            setTimeout(() => {
                bar.style.width = bar.dataset.target + '%';
            }, i * 80);
        });
    }, 1000);
}

// ── TOGGLE HACKATHONS ──
let hackathonsExpanded = false;

function toggleHackathons() {
    hackathonsExpanded = !hackathonsExpanded;
    const container = document.getElementById('hackathons-container');
    const btnText = document.getElementById('wins-toggle-text');
    const badge = document.getElementById('wins-count-badge');

    if (hackathonsExpanded) {
        // Switch to portrait grid
        container.classList.remove('hackathons-landscape');
        container.classList.add('hackathons-portrait');
        btnText.textContent = 'collapse_wins()';
        if (badge) badge.style.display = 'none';
    } else {
        // Switch back to landscape
        container.classList.remove('hackathons-portrait');
        container.classList.add('hackathons-landscape');
        btnText.textContent = 'load_all_wins()';
        if (badge) {
            badge.style.display = '';
            badge.textContent = '+8 more';
        }
    }
}

// ── SCAN AND FLIP ──
function scanAndFlip(card) {
    if (card.classList.contains('flipped')) {
        // Flipping back — no scan needed, just flip
        card.classList.remove('flipped');
        return;
    }

    if (card.classList.contains('scanning')) return;
    card.classList.add('scanning');

    // Create scan line element
    const scanLine = document.createElement('div');
    scanLine.className = 'card-scan-line';
    card.appendChild(scanLine);

    // After scan completes (600ms), flip the card
    setTimeout(() => {
        card.classList.remove('scanning');
        card.classList.add('flipped');
        scanLine.remove();
    }, 650);
}
