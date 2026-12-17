// Newest first. Every bullet is traceable to the résumé or to shipped work.
// `tracks` uses the keys from TRACKS in site.js.
export const experienceData = [
  {
    id: 'ksham',
    role: 'Founding AI/ML Engineer',
    org: 'Ksham',
    link: 'https://ksham.in/',
    start: 'Jul 2026',
    end: 'Present',
    current: true,
    location: 'Remote',
    tracks: ['vision', 'applied'],
    summary:
      'Built the AI for a technical-hiring platform: live proctoring and adaptive interviews.',
    bullets: [
      'Real-time proctoring: multi-face, gaze and phone detection during live assessments.',
      'Continuous identity checks against a face snapshot taken at the start.',
      'An LLM writes each next question from the candidate’s last answer, so no two interviews match.',
      'Audit reports with every flagged event and its timestamp.',
    ],
    stack: ['Python', 'OpenCV', 'MediaPipe', 'FastAPI', 'LLMs'],
  },
  {
    id: 'rootz',
    role: 'AI Engineer Intern',
    org: 'Rootz Tech Solutions · SmartEnsure',
    orgNote: 'Insurtech SaaS',
    link: 'https://landing.smartensure.in/',
    start: 'Jan 2026',
    end: 'Jun 2026',
    location: 'Bengaluru',
    tracks: ['vision', 'applied'],
    summary:
      'Sole AI engineer; owned four production pipelines: Policy Scan, Bulk Upload, Health Card Splitter and an LLM Excel agent.',
    bullets: [
      'OCR pipeline on DocTR + Tesseract reads scanned insurance cards at 98% accuracy in production.',
      'Health Card Splitter (OpenCV) finds cards on a page, pairs fronts with backs and returns JSON with confidence scores.',
      'Queue-based processing on AWS SQS + S3 behind FastAPI.',
      'Built a WhatsApp Business API integration for leads, CRM sync and follow-ups.',
    ],
    stack: ['Python', 'OpenCV', 'DocTR', 'Tesseract', 'FastAPI', 'AWS SQS/S3', 'LangChain'],
  },
  {
    id: 'isro',
    role: 'Intern, Mission Planning & Operations Group',
    org: 'URSC, Indian Space Research Organisation (ISRO)',
    start: 'Apr 2025',
    end: 'May 2025',
    location: 'Bengaluru',
    tracks: ['applied'],
    summary: 'Faster access to satellite telemetry for the mission-planning team.',
    bullets: [
      'NLP-based retrieval over telemetry data, improving mission-planning efficiency by 30%.',
      'Containerised with Docker for consistent deployment.',
    ],
    stack: ['Python', 'NLP', 'Docker'],
  },
];
