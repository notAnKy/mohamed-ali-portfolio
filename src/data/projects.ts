export type ProjectLink = { label: string; href: string; kind: "live" | "play" | "source" };

export type Project = {
  id: string;
  name: string;
  shortName: string;
  kind: string;
  summary: string;
  detail: string;
  buildNote?: string;
  stack: string[];
  links: ProjectLink[];
  image?: string;
  imageAlt?: string;
};

const initialFeaturedProjects: Project[] = [
  {
    id: "riftbound",
    name: "Riftbound Survivors",
    shortName: "RIFTBOUND",
    kind: "SOLO GAME DEV · GODOT 4",
    summary: "Twenty waves. One arena. Every run asks what you keep and what you risk.",
    detail: "A wave-survival game built solo. Move to survive while weapons fire automatically; shape the run in a shop between waves. Local co-op brings two players into the same arena.",
    buildNote: "11 weapons · 25 items · 2-player local co-op",
    stack: ["Godot 4", "GDScript", "Local co-op"],
    image: "/projects/riftbound-combat.png",
    imageAlt: "Riftbound Survivors combat screenshot showing the player, enemies and wave HUD",
    links: [
      { label: "Play latest build", href: "https://github.com/notAnKy/riftbound-survivors/releases/latest", kind: "play" },
      { label: "Visit game site", href: "https://riftbound-web-iota.vercel.app/", kind: "live" },
      { label: "Game source", href: "https://github.com/notAnKy/riftbound-survivors", kind: "source" },
      { label: "Site source", href: "https://github.com/notAnKy/riftbound-web", kind: "source" },
    ],
  },
  {
    id: "hardwareprobe",
    name: "HardwareProbe",
    shortName: "HARDWARE PROBE",
    kind: "BROWSER TOOL · LIVE",
    summary: "A field kit for the things between your hands and your screen.",
    detail: "Check controllers, displays, GPUs, speakers, microphones, keyboards and mice through browser APIs.",
    buildNote: "Device checks run in your browser; the app has no backend and uploads nothing.",
    stack: ["React", "TypeScript", "Browser APIs"],
    image: "/projects/hardwareprobe-gamepad.png",
    imageAlt: "HardwareProbe controller tester with a connected DualShock 4 and live input measurements",
    links: [
      { label: "Open HardwareProbe", href: "https://hardwareprobe.vercel.app/", kind: "live" },
      { label: "Source", href: "https://github.com/notAnKy/hardwareprobe", kind: "source" },
    ],
  },
  {
    id: "clip",
    name: "Clip",
    shortName: "CLIP",
    kind: "OFFLINE WINDOWS EDITOR",
    summary: "Wide gameplay in. One vertical cut out.",
    detail: "Trim several clips, keep the action framed, add hook text and music, then export a single short.",
    buildNote: "The preview and exported video use the same FFmpeg filter graph.",
    stack: ["Electron", "React", "TypeScript", "FFmpeg"],
    image: "/projects/clip-trim-crop.png",
    imageAlt: "Clip's video crop editor with trim handles and a vertical export preview",
    links: [
      { label: "Download latest release", href: "https://github.com/notAnKy/clip/releases", kind: "play" },
      { label: "Source", href: "https://github.com/notAnKy/clip", kind: "source" },
    ],
  },
  {
    id: "plates",
    name: "Tunisian Plate Recognition",
    shortName: "PLATE / 93.3%",
    kind: "COMPUTER VISION · IN2 TECHNOLOGIES",
    summary: "A two-stage vision system, built for a local plate format.",
    detail: "YOLOv8 locates Tunisian plates, then a character-recognition model reads them without an external OCR engine.",
    buildNote: "93.3% exact full-plate accuracy on a held-out test set.",
    stack: ["Python", "YOLOv8", "PyTorch", "OpenCV"],
    image: "/projects/cam2drive-plates.png",
    imageAlt: "Cam2Drive license plate review dashboard with its date filter open and detected vehicle results",
    links: [
      { label: "AI service source", href: "https://github.com/notAnKy/Cam2Drive-Backend-AI", kind: "source" },
      { label: "Dashboard source", href: "https://github.com/notAnKy/Cam2Drive-Frontend", kind: "source" },
    ],
  },
];

export const featuredProjects: Project[] = [
  ...initialFeaturedProjects,
  {
    id: "game-library", name: "Game Library", shortName: "GAME LIBRARY", kind: "SOCIAL GAME PLATFORM · LIVE",
    summary: "A web app for tracking, reviewing and discovering games with friends.",
    detail: "Player profiles, collection progression, reviews, curated lists and a shared activity feed.",
    buildNote: "Supabase supports the player profiles, collections and community features.",
    stack: ["Next.js", "TypeScript", "Supabase"], image: "/projects/game-library-profile.webp",
    imageAlt: "Game Library public player profile showing collection progression and social information",
    links: [
      { label: "Visit live app", href: "https://game-library-cyan-ten.vercel.app/", kind: "live" },
      { label: "Source", href: "https://github.com/notAnKy/game-library", kind: "source" },
    ],
  },
  {
    id: "fnhub", name: "FNHub", shortName: "FNHUB", kind: "COMPANION WEB APP · LIVE",
    summary: "Shop, map, player stats and game news together in one companion app.",
    detail: "A React app with a live item shop, interactive map, cosmetics browser, player stats, news and a game-modes explorer, using public API data.",
    buildNote: "A small Vercel API proxy keeps the external service key out of the browser.",
    stack: ["React", "TypeScript", "Tailwind CSS"], image: "/projects/fnhub-map.png",
    imageAlt: "FNHub companion app map page screenshot",
    links: [
      { label: "Visit FNHub", href: "https://fortnitehub.vercel.app/", kind: "live" },
      { label: "Source", href: "https://github.com/notAnKy/fortnitehub", kind: "source" },
    ],
  },
];

export const labProjects: Project[] = [
  {
    id: "studymind", name: "StudyMind", shortName: "STUDYMIND", kind: "FOUR-AGENT STUDY WORKFLOW",
    summary: "Four focused agents turn course material into a study session.",
    detail: "Summarizer extracts key points, Quiz Maker creates questions, Reviewer scores output, and Explainer answers follow-up questions about the source material.",
    stack: ["LangGraph", "FastAPI", "React", "PostgreSQL"], image: "/projects/studymind-home.png",
    imageAlt: "StudyMind document upload screen for its four-agent study workflow",
    links: [{ label: "Source", href: "https://github.com/notAnKy/smart-study-assistant", kind: "source" }],
  },
  {
    id: "secureops", name: "SecureOps", shortName: "SECUREOPS", kind: "SECURITY OPERATIONS PLATFORM",
    summary: "Client requests move through specialist work and report review.",
    detail: "An academic full-stack platform with distinct Client, Admin and Employee portals, request tracking, task assignment and report validation.",
    stack: ["React", "Spring Boot", "Spring Security", "PostgreSQL"],
    links: [
      { label: "Frontend source", href: "https://github.com/notAnKy/secureops-frontend", kind: "source" },
      { label: "Backend source", href: "https://github.com/notAnKy/secureops-backend", kind: "source" },
    ],
  },
  {
    id: "isitvibecoded", name: "IsItVibeCoded", shortName: "IS IT VIBE CODED?", kind: "WEBSITE INSPECTOR",
    summary: "An explainable score with the evidence next to it.",
    detail: "Inspects a public page's structure, styling, metadata, content and accessibility. Its own documentation says the Vibe Score is a pattern index, not proof of authorship.",
    stack: ["Next.js", "TypeScript", "Cheerio", "Playwright"], image: "/projects/vibecoded-analysis.png",
    imageAlt: "IsItVibeCoded synthetic example report with score, confidence and evidence categories",
    links: [{ label: "Source", href: "https://github.com/notAnKy/isitvibecoded", kind: "source" }],
  },
  {
    id: "cam2drive", name: "Cam2Drive", shortName: "CAM2DRIVE", kind: "CLIENT SAAS · ACOBA",
    summary: "AI video analysis inside an existing surveillance platform.",
    detail: "The React dashboard joins a Node/Express auth service and a FastAPI vision service for detection, plate recognition, people counting and heatmaps.",
    stack: ["React", "Node.js", "FastAPI", "YOLOv8", "OpenCV"], image: "/projects/cam2drive-plates.png",
    imageAlt: "Cam2Drive license-plate dashboard screenshot",
    links: [
      { label: "Dashboard source", href: "https://github.com/notAnKy/Cam2Drive-Frontend", kind: "source" },
      { label: "Vision service", href: "https://github.com/notAnKy/Cam2Drive-Backend-AI", kind: "source" },
      { label: "Auth service", href: "https://github.com/notAnKy/Cam2Drive-Server-Node", kind: "source" },
    ],
  },
  {
    id: "internship-assistant", name: "Internship Assistant", shortName: "INTERNSHIP ASSISTANT", kind: "DOCUMENT-GROUNDED CAREER TOOL",
    summary: "Job-fit feedback grounded in a CV and job description.",
    detail: "A RAG workflow surfaces source citations alongside CV analysis, skill gaps and interview preparation.",
    stack: ["React", "FastAPI", "LangChain", "ChromaDB"],
    links: [
      { label: "Frontend source", href: "https://github.com/notAnKy/internship-assistant-frontend", kind: "source" },
      { label: "Backend source", href: "https://github.com/notAnKy/internship-assistant-backend", kind: "source" },
    ],
  },
  {
    id: "marsa", name: "Marsa Storefront", shortName: "MARSA", kind: "FULL-STACK STOREFRONT",
    summary: "An end-to-end storefront for a fictional Tunisian clothing label.",
    detail: "Guest checkout, customer accounts, stock-aware sizes and an admin back office built as an engineering project.",
    stack: ["Next.js", "Prisma", "PostgreSQL"],
    links: [{ label: "Source", href: "https://github.com/notAnKy/marsa-storefront", kind: "source" }],
  },
  {
    id: "agent-select", name: "Agent Select Case Study", shortName: "AGENT SELECT", kind: "DESIGN CASE STUDY",
    summary: "A standalone case-study repository.", detail: "The public repository contains the case-study deliverable.", stack: ["HTML"],
    links: [{ label: "Case study source", href: "https://github.com/notAnKy/agent-select-case-study", kind: "source" }],
  },
  {
    id: "tijara", name: "TIJARA Online Shop", shortName: "TIJARA", kind: "SYMFONY E-COMMERCE",
    summary: "Product discovery and cart management with a role-aware admin side.",
    detail: "A Symfony and MySQL application for browsing, searching and managing products and client carts.", stack: ["Symfony", "PHP", "MySQL", "Twig"],
    links: [{ label: "Source", href: "https://github.com/notAnKy/TIJARA-Online-Shop-Symfony", kind: "source" }],
  },
  {
    id: "attendance", name: "Time Tracker", shortName: "TIME TRACKER", kind: "DESKTOP ATTENDANCE TOOL",
    summary: "An employee attendance and work-hours application.",
    detail: "Administrator and employee interfaces, authentication, reporting and PDF exports. The CV also lists a separate Quetatech attendance application.",
    stack: ["PHP Desktop", "SQLite"],
    links: [{ label: "Source", href: "https://github.com/notAnKy/time-tracker-application", kind: "source" }],
  },
  {
    id: "wp-club", name: "Club Management API", shortName: "WP / CLUB API", kind: "WORDPRESS PLUGIN",
    summary: "REST endpoints for clubs, members and owners.", detail: "A WordPress plugin that adds API key authentication and club-management data tables.", stack: ["PHP", "WordPress REST API"],
    links: [{ label: "Source", href: "https://github.com/notAnKy/WordPress-Club-Management-API-Plugin", kind: "source" }],
  },
  {
    id: "wp-qr", name: "QR Document Search", shortName: "WP / QR DOCS", kind: "WORDPRESS PLUGIN",
    summary: "Find and open documents by scanning a QR code or entering a reference.",
    detail: "A WordPress plugin for QR-assisted PDF lookup in an uploads directory.", stack: ["PHP", "WordPress"],
    links: [{ label: "Source", href: "https://github.com/notAnKy/WordPress-QR-Doc-Search", kind: "source" }],
  },
];

export const archiveProjects = [...featuredProjects, ...labProjects];
