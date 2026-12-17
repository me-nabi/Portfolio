// Projects, in display order. The first entry with `flagship: true` gets the
// large slot; the rest fill the grid. Numbers come from each repo's README.
//
// `tracks`: applied (AI) | vision | physical — see TRACKS in site.js.
// `links[].kind` picks the icon: code | model | dataset | demo | video | site | package.
//
// Projects with `media` get a wide row (media beside the text); the rest go
// in the compact grid underneath. Media types:
//   media: { type: 'video', src: '/images/projects/my-demo.mp4', poster: '…jpg', alt: '…', aspect: '16 / 9' }
//   media: { type: 'image', src: '/images/projects/my-demo.gif', alt: '…', aspect: '16 / 9' }
//   media: { type: 'youtube', id: '<video id>', start: 30, poster: '…jpg', alt: '…' }
//   media: { type: 'chart', chart: 'sim2real' }   (see ProjectChart.jsx)
// Videos autoplay muted, only while on screen. Keep clips short (≤ 15 s) and
// small (≤ 3 MB, H.264 mp4 with +faststart); an mp4 is far smaller than a GIF.
// YouTube clips start loading only when the card scrolls into view.
//
// `privateNote` replaces the Code button when the code can't be shared.

const GH = 'https://github.com/me-nabi';
const HF = 'https://huggingface.co/me-nabi';

export const projectsData = [
  {
    id: 'unified-vla',
    flagship: true,
    title: 'Unified VLA for Industrial Quality Control',
    tracks: ['physical', 'vision'],
    summary:
      'One vision-language-action model runs a whole quality-control station: it finds defective bottles on a moving belt, stops it, picks the bad one and rejects it. If a grasp misses, it notices and tries again.',
    metrics: [
      { value: '87%', label: 'unseen scenes solved end to end' },
      { value: '96%', label: 'defective bottles rejected (263/274)' },
      { value: '0.7 cm', label: 'median grasp error' },
      { value: '1.41 M', label: 'training frames' },
    ],
    details: [
      'SmolVLA (450 M) with a SigLIP vision encoder and flow-matching action head; outputs arm, gripper and belt actions at 20 Hz.',
      'Trained on 3,102 scripted demos, 600 of them with deliberate grasp mistakes and recoveries. That is where the re-grasp comes from.',
      'Built on LIBERO + MuJoCo; 80k steps on one H100 (~9 h). Open issue: false alarms on good bottles (21/726).',
    ],
    stack: ['SmolVLA', 'LeRobot', 'LIBERO', 'MuJoCo', 'PyTorch', 'LoRA'],
    links: [
      { label: 'Code', href: `${GH}/unified-vla-quality-control`, kind: 'code' },
      { label: 'Model', href: `${HF}/unified-vla-quality-control`, kind: 'model' },
      { label: 'Dataset', href: 'https://huggingface.co/datasets/me-nabi/conveyor-v4-data', kind: 'dataset' },
    ],
    media: {
      type: 'video',
      sources: [
        { src: '/images/projects/vla-teaser.webm', type: 'video/webm' },
        { src: '/images/projects/vla-teaser.mp4', type: 'video/mp4' },
      ],
      poster: '/images/projects/vla-teaser-poster.jpg',
      alt: 'The robot misses its first grasp on a bottle with a missing cap, sees the miss, grasps again and places it in the reject box.',
      caption: 'Missed grasp → noticed → re-grasp, all from the policy.',
      aspect: '4 / 5',
    },
  },
  {
    id: 'krishi-cobot',
    title: 'Krishi coBot: Multi-Robot Vertical Farm',
    badge: 'AIR 3 · e-Yantra',
    tracks: ['physical', 'vision'],
    summary:
      'A rover and a UR5 arm run a vertical farm: the rover reads plant-health markers along the rows, the arm picks and sorts the produce. Simulation first, then the real arena.',
    metrics: [
      { value: '94%+', label: 'marker + fruit detection' },
      { value: '10 Hz', label: 'real-time perception' },
      { value: 'AIR 3', label: 'eYRC 2026' },
    ],
    details: [
      'Navigation: the eBot rover follows crop rows on its own 2D LiDAR navigator. RANSAC fits the row lines; DBSCAN clusters the scan to find plant-health markers.',
      'Marker shapes (triangle or square = plant condition) are classified by segmenting the point cloud, no learned model needed.',
      'Fruit detection in HSV, tuned to hold up under the arena’s changing light. ArUco markers seen through a depth camera give 3D poses for the UR5 to pick and sort.',
      'The two robots coordinate over wireless to hand off a fertiliser container.',
      'Same stack in ROS 2 + Gazebo and on hardware, debugged in RViz2.',
    ],
    stack: ['ROS 2', 'Gazebo', 'OpenCV', 'UR5', '2D LiDAR', 'RANSAC · DBSCAN'],
    links: [{ label: 'Demo video', href: 'https://www.youtube.com/watch?v=Esk3T1T9ukM', kind: 'video' }],
    privateNote: 'Code private · competition NDA',
    media: {
      type: 'youtube',
      id: 'Esk3T1T9ukM',
      start: 34,
      poster: '/images/projects/krishi-cobot-poster.jpg',
      alt: 'The e-Yantra Krishi coBot arena: raised planters in rows, the rover and a robot arm working the farm.',
      caption: 'Simulation run, then the hardware arena.',
    },
  },
  {
    id: 'aria',
    title: 'Project ARIA',
    badge: 'Patent filed',
    tracks: ['physical', 'vision', 'applied'],
    summary:
      'A robot assistant you can talk to: vision for detection and navigation, Whisper for 22 Indian languages, and an LLM that turns commands into actions.',
    metrics: [
      { value: '85%', label: 'autonomous task completion' },
      { value: '90%', label: 'detection accuracy' },
      { value: '−70%', label: 'manual control' },
    ],
    details: [
      'Speech in, actions out: Whisper transcribes the command, an LLM maps it to a navigation goal or a skill like docking.',
      'Maps the space with SLAM, then plans paths and avoids obstacles on its own.',
      'OpenCV + ArUco for real-time detection and localisation (docking, landmarks).',
      'Runs on a Jetson Nano in Docker. Won Prakalp ’25 and Project Expo 2026.',
    ],
    stack: ['ROS 2', 'SLAM', 'OpenCV', 'ArUco', 'Whisper', 'GPT'],
    links: [
      { label: 'Live site', href: 'https://project-aria.vercel.app/', kind: 'site' },
      { label: 'Robot demo', href: 'https://www.youtube.com/watch?v=rGJVfofgvmo', kind: 'video' },
    ],
    media: {
      type: 'youtube',
      id: 'Es8PbVLU6XI',
      start: 62,
      poster: '/images/projects/aria-poster.jpg',
      alt: 'Gazebo simulation: the robot receives the spoken command “Go to the petrol pump and start docking” and drives to the dock.',
      caption: '“Go to the petrol pump and start docking”: voice → plan → drive.',
    },
  },
  {
    id: 'smolvla-libero',
    title: 'SmolVLA × LIBERO, Voice-Controlled',
    tracks: ['physical', 'applied'],
    summary:
      'Fine-tuned SmolVLA on LIBERO manipulation tasks using free Kaggle GPUs. Say a task, Whisper transcribes it, the robot does it in simulation.',
    metrics: [
      { value: '10% → 40%', label: 'success, 20k → 100k steps' },
      { value: '100k', label: 'steps on free T4s' },
    ],
    details: [
      'Training resumes from Hub checkpoints, so runs survive Kaggle’s 12-hour limit.',
      'Faster-Whisper → task matching → SmolVLA → MuJoCo, streamed to a Gradio app.',
    ],
    stack: ['SmolVLA', 'LeRobot', 'LIBERO', 'Whisper', 'Gradio'],
    links: [
      { label: 'Code', href: `${GH}/smolvla-libero`, kind: 'code' },
      { label: 'Model', href: `${HF}/smolvla-libero-100k-final`, kind: 'model' },
    ],
    media: {
      type: 'video',
      src: '/images/projects/smolvla-libero.mp4',
      poster: '/images/projects/smolvla-libero-poster.jpg',
      alt: 'Simulated Franka arm picks up a black bowl and places it on the plate.',
      caption: '100k checkpoint, LIBERO-Spatial: “pick up the black bowl and place it on the plate”.',
      aspect: '1 / 1',
    },
  },
  {
    id: 'niti-vahan',
    title: 'Niti Vahan: Camera-Only Driving',
    tracks: ['physical', 'vision'],
    summary:
      'A simulated car that follows lanes, reads signs, avoids obstacles and parks, using one camera. Self-study of the e-Yantra 2026-27 theme.',
    metrics: [
      { value: '1', label: 'camera, no other sensors' },
      { value: '7', label: 'tasks, steering to full lap' },
    ],
    details: [
      'OpenCV lane detection with a bird’s-eye warp and Stanley steering; ArUco-based parking.',
    ],
    stack: ['OpenCV', 'CoppeliaSim', 'Stanley control', 'ArUco'],
    links: [{ label: 'Code', href: `${GH}/eYRC-2026-NitiVahan`, kind: 'code' }],
    media: {
      type: 'video',
      src: '/images/projects/niti-vahan.mp4',
      poster: '/images/projects/niti-vahan-poster.jpg',
      alt: 'The car drives past parked obstacles and a pizzeria, then parks in the bay marked by a P sign and an ArUco tag. Inset: its own camera view with detections.',
      caption: 'Hard lap at 3× speed, ending in the parking bay. Inset: the only sensor it has.',
      aspect: '960 / 656',
    },
  },
  {
    id: 'cv-pipeline',
    title: 'Detection → Tracking → Re-ID',
    tracks: ['vision'],
    summary:
      'A video pipeline that detects people, keeps their IDs across frames and restores them after occlusion.',
    metrics: [
      { value: '45.6%', label: 'mAP50, vs 39.7% baseline' },
      { value: '41+', label: 'people tracked in one street video' },
    ],
    details: [
      'YOLOv11 detection, ByteTrack association, OSNet embeddings for re-identification.',
    ],
    stack: ['YOLOv11', 'ByteTrack', 'OSNet', 'OpenCV'],
    links: [{ label: 'Code', href: `${GH}/cv-pipeline`, kind: 'code' }],
    media: {
      type: 'video',
      src: '/images/projects/cv-reid.mp4',
      poster: '/images/projects/cv-reid-poster.jpg',
      alt: 'A busy tram stop: every pedestrian has a box and an ID that stays the same as they walk and pass behind others.',
      caption: 'IDs hold across frames; Re-ID restores them after occlusion.',
      aspect: '16 / 9',
    },
  },
  {
    id: 'sim2real',
    title: 'Sim-to-Real for Transparent Objects',
    tracks: ['vision', 'physical'],
    summary:
      'How much real data does a detector trained on synthetic glass need? I rendered the data in Blender, measured the gap and closed it.',
    metrics: [
      { value: '1.4% → 75.1%', label: 'mAP50 on real images' },
      { value: '~200', label: 'real images to cross the gap' },
    ],
    details: [
      'Domain-randomised Blender pipeline with automatic YOLO labels, zero manual annotation.',
      'Synthetic-only YOLOv11s: 40.5% on synthetic, 1.4% on real. Adding real images jumps from 7.7% (100) to 50.6% (200).',
    ],
    stack: ['YOLOv11', 'Blender', 'Domain randomisation', 'PyTorch'],
    links: [{ label: 'Code', href: `${GH}/sim2real-transparent-detection`, kind: 'code' }],
    media: {
      type: 'chart',
      chart: 'sim2real',
      caption: 'Below ~200 real images the synthetic-trained detector barely works; past it, it beats its own synthetic score.',
    },
  },
  {
    id: 'visionguard',
    title: 'VisionGuard: Stable Hand Tracking',
    tracks: ['vision'],
    summary:
      'Turns noisy hand detections from head-mounted cameras into stable tracks, using size, shape and motion checks.',
    metrics: [
      { value: '153,876', label: 'detections, 39 sessions' },
      { value: '6', label: 'filter stages' },
    ],
    details: [
      'Frame filters (duplicates, size, aspect) then track filters (flicker, jumps, frozen boxes).',
    ],
    stack: ['Python', 'OpenCV', 'Tracking', 'Streamlit'],
    links: [{ label: 'Code', href: `${GH}/VisionGuard-Post-detection-filtering-for-reliable-hand-tracking`, kind: 'code' }],
    media: {
      type: 'image',
      src: '/images/projects/visionguard.jpg',
      alt: 'Two head-camera frames side by side: raw detections in red include a hair dryer and a stray box; after filtering, only the two hands remain in green.',
      caption: 'Left: raw detections (red). Right: what survives the filters (green).',
      aspect: '960 / 632',
    },
  },
  {
    id: 'hindikrishi',
    title: 'HindiKrishi: Farming Advice LLM',
    tracks: ['applied'],
    summary:
      'Qwen 2.5 3B fine-tuned with QLoRA to answer farmers’ questions in Hindi. Runs on a 6 GB GPU.',
    metrics: [
      { value: '21K', label: 'instruction pairs' },
      { value: '83 min', label: 'training on one A100' },
    ],
    details: [
      'Data from ICAR PDFs, Vikaspedia and AI4Bharat; 4-bit QLoRA, final loss 0.388.',
    ],
    stack: ['Qwen 2.5', 'QLoRA', 'PEFT', 'Transformers'],
    links: [
      { label: 'Code', href: `${GH}/farmer-advisory-ai`, kind: 'code' },
      { label: 'Model', href: `${HF}/farmer-advisory-hindi-qwen2.5-3b`, kind: 'model' },
      { label: 'Demo', href: 'https://huggingface.co/spaces/me-nabi/farmer-advisory-demo', kind: 'demo' },
    ],
  },
  {
    id: 'auditlm',
    title: 'AuditLM',
    tracks: ['applied'],
    summary:
      'An open-source Python package that audits LLM pipelines: hallucination and faithfulness scores, cost, latency and agent traces.',
    metrics: [{ value: 'PyPI', label: 'pip install auditlm' }],
    details: [
      'LLM-as-judge checks each claim against the retrieved context. Results stay in local SQLite; only the judge call goes out.',
    ],
    stack: ['Python', 'LLM-as-judge', 'SQLite', 'Streamlit'],
    links: [
      { label: 'Code', href: `${GH}/auditlm`, kind: 'code' },
      { label: 'PyPI', href: 'https://pypi.org/project/auditlm/', kind: 'package' },
    ],
  },
  {
    id: 'health-card',
    title: 'MediScan: Health-Card OCR',
    tracks: ['vision', 'applied'],
    summary:
      'Finds each health card on a scan, pairs fronts with backs, reads the fields and checks them against policy records.',
    metrics: [{ value: 'Front ↔ back', label: 'paired automatically' }],
    details: ['LayoutParser with an OpenCV fallback, Tesseract OCR, FastAPI + Streamlit.'],
    stack: ['OpenCV', 'Tesseract', 'LayoutParser', 'FastAPI'],
    links: [{ label: 'Code', href: `${GH}/health-card-Scanning-using-OCR`, kind: 'code' }],
  },
  {
    id: 'legal-rag',
    title: 'Vectorless RAG for Legal Contracts',
    tracks: ['applied'],
    summary:
      'Maps a contract into a tree of sections and clauses with page numbers, then reasons over the tree instead of vector search.',
    metrics: [{ value: 'Page-exact', label: 'citations' }],
    details: ['PageIndex tree, Gemini for reasoning, PyMuPDF for parsing.'],
    stack: ['RAG', 'PageIndex', 'Gemini', 'FastAPI'],
    links: [{ label: 'Code', href: `${GH}/PageIndex-Vectorless-RAG-for-Legal-Contract-Analysis`, kind: 'code' }],
  },
  {
    id: 'docvision',
    title: 'DocVision AI',
    tracks: ['applied', 'vision'],
    summary:
      'Ask a PDF a question and get a grounded answer or the right diagram. A classifier routes each query.',
    metrics: [{ value: '2', label: 'tools, auto-routed' }],
    details: ['FAISS retrieval, diagram extraction and LLM reasoning with visible agent traces.'],
    stack: ['RAG', 'FAISS', 'Embeddings', 'FastAPI'],
    links: [{ label: 'Code', href: `${GH}/DocVision-AI`, kind: 'code' }],
  },
  {
    id: 'pathflow',
    title: 'PathFlow: Coverage Path Planning',
    tracks: ['physical'],
    summary:
      'Plans a sweep that covers a whole area around obstacles, for cleaning and inspection robots, with live simulation.',
    metrics: [{ value: '< 10 ms', label: 'per path' }],
    details: ['FastAPI planner, SQLite trajectories, Canvas simulation and replay.'],
    stack: ['Path planning', 'FastAPI', 'SQLAlchemy', 'Canvas'],
    links: [{ label: 'Code', href: `${GH}/Full-Stack-Path-Planning-Application`, kind: 'code' }],
  },
  {
    id: 'mail-buddy',
    title: 'Mail-Buddy',
    tracks: ['applied'],
    summary:
      'A Chrome extension that drafts Gmail replies in the tone you pick, right in the compose window. No backend.',
    metrics: [{ value: '0', label: 'setup, runs in the browser' }],
    details: ['Reads the thread context and calls the Gemini API with tone-specific prompts.'],
    stack: ['Chrome Extension', 'Gemini API', 'JavaScript'],
    links: [{ label: 'Code', href: `${GH}/Email_AI_Assistance`, kind: 'code' }],
  },
];
