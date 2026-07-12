// `shortProblem` / `shortApproach` / `shortResult` are the condensed versions
// shown on the back of the compact flip card. Optional — the card falls back to
// the full text (and scrolls) when they're absent.
export const projectsData = [
  {
    id: "0",
    featured: true,
    badge: "PATENT FILED",
    title: "Project ARIA — Autonomous Robotic Integration for Automation",
    compactTitle: "Project ARIA",
    tags: ["Python", "OpenCV", "Whisper", "OpenAI API", "ROS2", "ArUco"],
    link: "https://project-aria.vercel.app/",
    demo: "https://project-aria.vercel.app/",
    problem: "Traditional robotic systems depend heavily on manual control and lack natural human interaction, making them difficult to deploy in real-world environments.",
    approach: "Built a CV pipeline using OpenCV and ArUco markers for real-time object detection and navigation. Integrated Whisper Small for voice interaction in 22 Indian languages and a GPT-based command execution workflow for natural language instructions.",
    result: "85% autonomous task completion. 90% object detection accuracy. 70% reduction in manual controller usage. Submitted for patent filing.",
    shortProblem: "Robotic systems relying on manual control with no natural language or autonomous task capability.",
    shortApproach: "CV pipeline with OpenCV + ArUco markers, Whisper for 22-language voice input, GPT command execution.",
    shortResult: "85% autonomous task completion. 90% object detection. 70% less manual control. Patent filed.",
    compactDesc: "Autonomous robotic assistant with CV, voice in 22 Indian languages, and GPT-based command execution."
  },
  {
    id: "1",
    featured: true,
    badge: "DEPLOYED",
    title: "Legal AI Navigator (LegalInspect)",
    compactTitle: "Legal AI Navigator",
    tags: ["Python", "FastAPI", "Streamlit", "Gemini API", "RAG", "PyMuPDF"],
    link: "https://github.com/me-nabi/PageIndex-Vectorless-RAG-for-Legal-Contract-Analysis",
    problem: "Legal documents are too complex to query accurately — traditional RAG shreds them into unstructured chunks, destroying hierarchical context and making precise citation impossible.",
    approach: "Built a Vectorless RAG platform using a custom PageIndex architecture that maps legal documents into a hierarchical JSON tree (Sections, Clauses, Definitions) with exact page numbers — enabling reasoning-based retrieval instead of vector similarity.",
    result: "100% accurate page citations. Full structural context preserved. AI answers backed by exact clause + page references.",
    shortProblem: "Traditional RAG destroys legal document structure, making accurate clause-level citation impossible.",
    shortApproach: "Vectorless RAG with PageIndex — a hierarchical JSON tree mapping every clause to exact page numbers for reasoning-based retrieval.",
    shortResult: "100% accurate page citations. Full structural context preserved. AI answers with exact clause references.",
    compactDesc: "Vectorless RAG with PageIndex architecture for legal documents. 100% accurate page citations."
  },
  {
    id: "2",
    featured: false,
    badge: "DEPLOYED",
    title: "DocVision AI",
    compactTitle: "DocVision AI",
    tags: ["Python", "VectorDB", "Embeddings", "RAG", "Diagrams"],
    link: "https://github.com/me-nabi/DocVision-AI/blob/main/README.md",
    problem: "Searching large PDFs for both textual answers and visual references is slow — traditional systems lack semantic understanding and intent-aware retrieval.",
    approach: "Built an end-to-end RAG pipeline with intent classification — routes queries to either semantic text retrieval or direct diagram extraction from the PDF.",
    result: "Faster, accurate retrieval of both text and visuals. Semantic search + diagram extraction from complex documents.",
    compactDesc: "AI-powered document intelligence — query PDFs via natural language for text answers and visual diagram extraction."
  },
  {
    id: "3",
    featured: false,
    badge: "DEPLOYED",
    title: "Mail-Buddy",
    compactTitle: "Mail-Buddy",
    tags: ["Chrome Ext", "Gemini API", "Prompt Eng", "Gmail API", "Web Scrape"],
    link: "https://github.com/me-nabi/Email_AI_Assistance",
    problem: "Manual email drafting is repetitive and slow — existing AI tools require external platforms or backend-heavy setups, breaking the native Gmail workflow.",
    approach: "Chrome Extension that detects Gmail compose windows, extracts thread context, and uses the Gemini API to generate tone-specific replies (professional, casual, formal) — no backend required.",
    result: "Context-aware replies generated instantly inside Gmail. Customizable tone, seamless UX, zero external setup.",
    compactDesc: "AI Chrome Extension for Gmail — generates context-aware email replies in professional, casual, and formal tones, directly inside the compose window."
  },
  {
    id: "4",
    featured: false,
    badge: "DEPLOYED",
    title: "MediScan AI",
    compactTitle: "MediScan AI",
    tags: ["FastAPI", "Streamlit", "OpenCV", "Tesseract", "LayoutParser", "PyMuPDF"],
    link: "https://github.com/me-nabi/health-card-Scanning-using-OCR#health-card-ai-system",
    problem: "Manual health card processing is slow and error-prone — handling large volumes with front/back matching, OCR extraction, and policy verification is inefficient.",
    approach: "LayoutParser detection with OpenCV fallback, Tesseract OCR preprocessing, automatic front/back pairing logic, policy validation against database, and structured PDF generation via FastAPI/Streamlit.",
    result: "End-to-end automated health card processing. Reliable OCR extraction, automatic card matching, real-time validation workflows.",
    compactDesc: "AI-powered health card processing — automated OCR extraction, front/back matching, and policy validation with PDF generation."
  },
  {
    id: "5",
    featured: false,
    badge: "DEPLOYED",
    title: "Student DBMS",
    compactTitle: "Student DBMS",
    tags: ["PHP", "MySQL", "HTML", "CSS", "CRUD"],
    link: "https://github.com/me-nabi/STUDENT-DBMS",
    problem: "Managing student records manually is inefficient and error-prone — handling updates, deletions, and large amounts of student information requires a centralized system.",
    approach: "PHP + MySQL CRUD-based database operations with HTML/CSS frontend interface. Deployed on XAMPP with phpMyAdmin for structured data storage and management.",
    result: "Centralized database-driven system for student records. Improved data accessibility and reduced manual handling effort.",
    compactDesc: "Web-based student database management with CRUD operations — centralized system for adding, updating, and managing student records."
  },
  {
    id: "6",
    featured: false,
    badge: "DEPLOYED",
    title: "PathFlow AI",
    compactTitle: "PathFlow AI",
    tags: ["FastAPI", "SQLAlchemy", "SQLite", "JavaScript", "HTML5 Canvas", "Path Planning"],
    link: "https://github.com/me-nabi/Full-Stack-Path-Planning-Application",
    problem: "Autonomous robots need efficient area coverage in obstacle-rich environments without collisions or missed regions — critical for cleaning, warehouses, agriculture, and industrial inspection.",
    approach: "Boustrophedon-inspired coverage algorithm, FastAPI backend for path computation, SQLite/SQLAlchemy for trajectory storage, HTML5 Canvas for real-time simulation, REST APIs for saving and replaying paths.",
    result: "Sub-10ms path generation. Smooth real-time simulation. Complete area coverage with efficient obstacle avoidance.",
    compactDesc: "Full-stack path planning platform for autonomous robots — boustrophedon coverage algorithm with real-time trajectory visualization and replay."
  }
];
