// Epochs are numbered newest-first (highest = most recent).
export const experienceData = [
  {
    id: "04",
    role: "AI Engineer Intern",
    active: true,
    company: "@ ROOTZ TECH SOLUTIONS PRIVATE LIMITED",
    link: "https://landing.smartensure.in/",
    date: "Jan 2026 → Present",
    hash: "#f2a3c1d",
    location: "📍 Bengaluru, KA",
    bullets: [
      "> Sole AI engineer owning four production pipelines end-to-end on SmartEnsure (insurtech SaaS) — Policy Scan, Bulk Upload, Health Card Splitter, and an LLM-powered Excel Intelligence Agent",
      "> Built document intelligence pipelines using DocTR + Tesseract with adaptive preprocessing, extracting structured data from scanned insurance cards at 98% accuracy in production",
      "> Engineered the Health Card Splitter with OpenCV — detects card regions, pairs fronts with backs, and returns structured JSON with field-level confidence scores",
      "> Developing a multi-tenant WhatsApp Business API (WABA) integration for SmartEnsure — automating lead capture, CRM synchronization, and scheduled follow-ups at scale"
    ],
    tags: ["Python", "FastAPI", "OpenCV", "DocTR", "AWS (SQS/S3)", "LangChain", "WhatsApp API"],
    metric: `"98% OCR accuracy in production"`
  },
  {
    id: "03",
    role: "Founding AI/ML Engineer",
    active: true,
    company: "@ KSHAM",
    link: "https://ksham.in/",
    date: "Founding Team → Present",
    hash: "#k5h4m0",
    location: "📍 Remote",
    bullets: [
      "> Architected an AI-powered proctoring system for technical hiring — real-time multi-face detection, gaze tracking, and phone detection to flag malpractice during live assessments",
      "> Captured a baseline face snapshot at session start, then ran continuous identity verification to detect impersonation and unauthorized presence in-frame",
      "> Built an adaptive questioning engine that reads a candidate's submitted answer and generates the next question via LLM — every interview path is unique, not a fixed question bank",
      "> Auto-generated per-candidate audit reports detailing every flagged anomaly with timestamps for hiring teams"
    ],
    tags: ["Python", "OpenCV", "MediaPipe", "FastAPI", "LLM", "Computer Vision"],
    metric: `"adaptive interviews — no fixed question bank"`
  },
  {
    id: "02",
    role: "Mission Planning and Operation Group Intern",
    company: "@ URSC, Indian Space Research Organisation (ISRO)",
    date: "April 2025 - May 2025",
    hash: "#b8e4a2f",
    bullets: [
      "> Designed and implemented a structured response generation system using Python and open-source NLP frameworks to streamline the retrieval of satellite telemetry data, enhancing mission planning efficiency by 30%",
      "> Utilized Docker to containerize the application, ensuring 100% deployment consistency across environments and improving scalability for future satellite missions"
    ],
    tags: ["Python", "NLP", "Docker", "Satellite Telemetry"],
    metric: `"ISRO-grade systems exposure ✓"`
  },
  {
    id: "01",
    role: "B.Tech, Computer Science & Engineering",
    company: "@ MVJ College of Engineering, Bengaluru",
    date: "2022 - 2026",
    hash: "#c9d1e0a",
    bullets: [
      "> Coursework across data structures, DBMS, operating systems, and machine learning",
      "> Built the robotics and CV foundation later applied at e-Yantra (AIR 3) and Project ARIA",
      "> 10+ national hackathon wins across robotics, AI, and embedded systems tracks"
    ],
    tags: ["Computer Science", "Machine Learning", "Robotics"],
    metric: `"Foundation: complete ✓"`
  }
];
