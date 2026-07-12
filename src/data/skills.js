// Skills are listed as dependencies with the work that proves them.
// `usage` is the evidence column — keep every entry traceable to a real
// project or role. Leave it undefined rather than inventing one.
export const skillsData = [
  {
    groupLabel: "# [languages]",
    skills: [
      { name: "python", ver: ">=3.10", usage: "every project below" },
      { name: "sql", ver: "mysql / sqlite", usage: "Student DBMS, PathFlow AI" },
      { name: "java", ver: ">=17" },
      { name: "cpp", ver: ">=17" }
    ]
  },
  {
    groupLabel: "# [generative_ai_and_nlp]",
    skills: [
      { name: "langchain / langgraph", ver: ">=0.1.0", usage: "RAG system, WhatsApp agent @ Rootz" },
      { name: "rag / vector-search", ver: ">=2.0", usage: "Legal AI Navigator, DocVision AI" },
      { name: "llm-app-development", ver: "latest", usage: "Mail-Buddy, Legal AI Navigator, ARIA" },
      { name: "embeddings / chunking", ver: ">=1.0", usage: "DocVision AI" },
      { name: "faiss / chroma", ver: ">=0.4", usage: "DocVision AI" },
      { name: "prompt-engineering", ver: "latest", usage: "Mail-Buddy, ARIA voice pipeline" }
    ]
  },
  {
    groupLabel: "# [computer_vision_and_ocr]",
    skills: [
      { name: "tesseract / doctr", ver: ">=1.0", usage: "98% accuracy in production — SmartEnsure" },
      { name: "opencv", ver: ">=4.8", usage: "Project ARIA, e-Yantra, MediScan AI" },
      { name: "layoutparser", ver: ">=0.3", usage: "MediScan AI" },
      { name: "structured-data-extraction", ver: ">=1.0", usage: "insurance-card pipelines @ Rootz" },
      { name: "aruco / localization", ver: ">=4.8", usage: "Project ARIA, e-Yantra (AIR 3)" }
    ]
  },
  {
    groupLabel: "# [backend_and_infra]",
    skills: [
      { name: "fastapi", ver: ">=0.100", usage: "Legal AI Navigator, MediScan, PathFlow" },
      { name: "restful-apis", ver: ">=1.0", usage: "WhatsApp Business API @ Rootz" },
      { name: "aws", ver: "cloud-practitioner", usage: "OCR infra @ Rootz" },
      { name: "docker", ver: ">=24.0", usage: "containerised telemetry system @ ISRO" },
      { name: "ai-pipeline-design", ver: ">=1.0", usage: "Rootz, Project ARIA" }
    ]
  },
  {
    groupLabel: "# [ml_foundations]",
    skills: [
      { name: "pytorch", ver: ">=2.1" },
      { name: "transformers", ver: ">=4.0", usage: "Whisper (22 languages) — Project ARIA" },
      { name: "pandas / numpy", ver: ">=2.0" },
      { name: "supervised-learning", ver: ">=1.0" },
      { name: "neural-networks", ver: ">=1.0" }
    ]
  }
];