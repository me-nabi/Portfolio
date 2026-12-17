// Skills grouped by area. `where` is the evidence: the project or role that
// used it. Leave it out rather than inventing one.
export const skillsData = [
  {
    id: 'perception',
    title: 'Computer Vision',
    track: 'vision',
    items: [
      { name: 'OpenCV', where: 'Niti Vahan lanes & signs, Health Card Splitter, ARIA' },
      { name: 'YOLOv11 / Ultralytics', where: 'CV pipeline, sim-to-real study' },
      { name: 'ByteTrack · OSNet Re-ID', where: 'CV pipeline' },
      { name: 'Detection post-processing & tracking', where: 'VisionGuard' },
      { name: 'ArUco pose estimation', where: 'Niti Vahan parking, e-Yantra, ARIA' },
      { name: 'OCR: DocTR, Tesseract, LayoutParser', where: 'SmartEnsure (98% in production), MediScan' },
      { name: 'Face & gaze analysis (MediaPipe)', where: 'Ksham proctoring' },
      { name: 'Synthetic data: Blender, domain randomisation', where: 'sim-to-real study' },
    ],
  },
  {
    id: 'robotics',
    title: 'Physical AI',
    track: 'physical',
    items: [
      { name: 'Vision-language-action policies (SmolVLA)', where: 'Unified VLA, SmolVLA × LIBERO' },
      { name: 'Imitation learning · LeRobot', where: '3,102-run dataset, recovery demos' },
      { name: 'MuJoCo · robosuite · LIBERO', where: 'Unified VLA, SmolVLA × LIBERO' },
      { name: 'CoppeliaSim', where: 'Niti Vahan (eYRC 2026-27 theme, self-study)' },
      { name: 'ROS 2 · Gazebo · RViz2', where: 'ARIA, e-Yantra' },
      { name: 'Control: Ackermann, Stanley, path tracking', where: 'Niti Vahan' },
      { name: 'Coverage path planning', where: 'PathFlow' },
    ],
  },
  {
    id: 'ml',
    title: 'AI & LLMs',
    track: 'applied',
    items: [
      { name: 'PyTorch', where: 'every model trained here' },
      { name: 'Hugging Face Transformers & Hub', where: '10 models, 3 datasets published' },
      { name: 'LoRA / QLoRA fine-tuning', where: 'HindiKrishi (Qwen 2.5 3B), VLA vision LoRA' },
      { name: 'RAG · FAISS / Chroma', where: 'DocVision, vectorless legal RAG' },
      { name: 'LangChain · LangGraph agents', where: 'SmartEnsure, Agentic RAG' },
      { name: 'LLM evaluation (LLM-as-judge)', where: 'AuditLM' },
      { name: 'Speech: Whisper', where: 'ARIA, SmolVLA voice demo' },
    ],
  },
  {
    id: 'eng',
    title: 'Engineering',
    track: null,
    items: [
      { name: 'Python · C++ · Java · JavaScript · SQL' },
      { name: 'FastAPI · REST', where: 'SmartEnsure, MediScan, PathFlow' },
      { name: 'Docker', where: 'ISRO telemetry system' },
      { name: 'AWS S3 / SQS', where: 'SmartEnsure pipelines' },
      { name: 'GPU training: H100, A100, Kaggle T4', where: 'VLA, HindiKrishi, SmolVLA' },
      { name: 'Streamlit · Gradio', where: 'demos and dashboards' },
      { name: 'Linux · Git' },
    ],
  },
];
