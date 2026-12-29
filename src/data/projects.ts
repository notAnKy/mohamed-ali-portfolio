import type { ModelName } from "@/scene/models";

export type ProjectLink = { label: string; href: string };
export type Shot = { src: string; w: number; h: number; alt: string };
export type Project = {
  id: string;
  name: string;
  group: string;
  line: string;
  fact: string;
  stack: string;
  model: ModelName;
  bg: string;
  ink: string;
  links: ProjectLink[];
  shots: Shot[];
};

const DARK = "#1b1440";
const LIGHT = "#ffffff";
const gh = (repo: string) => `https://github.com/notAnKy/${repo}`;
const release = (repo: string) => `${gh(repo)}/releases/latest`;
const shots = (name: string, list: [number, number, string][]): Shot[] => list.map(([w, h, alt], i) => ({ src: `/shots/${name}-${i + 1}`, w, h, alt }));

export const projects: Project[] = [
  {
    id: "disklens", name: "DiskLens", group: "Windows apps", model: "disk", bg: "#12b5a6", ink: DARK,
    line: "Shows what is filling your disk, finds duplicates and junk, and frees up space safely.",
    fact: "It scans 1.8 million files in about 8 seconds, and never touches Windows or your apps.",
    stack: "Rust, Tauri, TypeScript",
    links: [{ label: "Download", href: release("DiskLens") }, { label: "Code", href: gh("DiskLens") }],
    shots: shots("disklens", [[1280, 800, "DiskLens showing folders by size next to a coloured map of the disk"], [1280, 800, "The page that lists what can be removed safely"], [1280, 800, "The duplicate files page"]]),
  },
  {
    id: "postswap", name: "PostSwap", group: "Windows apps", model: "swap", bg: "#dfe6ff", ink: DARK,
    line: "A fast API client like Postman, with no account. Your requests are plain files you can keep in git.",
    fact: "The installer is under 5 MB, and it opens your Postman collections.",
    stack: "Rust, Tauri, React, TypeScript",
    links: [{ label: "Download", href: release("postswap") }, { label: "Code", href: gh("postswap") }],
    shots: shots("postswap", [[1400, 875, "PostSwap with a request and its JSON answer"], [1400, 875, "Three tests written in JavaScript, all passing"], [1400, 875, "PostSwap in dark mode"]]),
  },
  {
    id: "gamescan", name: "GameScan", group: "Windows apps", model: "gamepad", bg: "#b9ee3f", ink: DARK,
    line: "An honest checkup for your gaming PC. Every change is explained, and every change can be undone.",
    fact: "There is no magic button. It shows what is going on and lets you decide.",
    stack: "Rust, Tauri, TypeScript",
    links: [{ label: "Download", href: release("gamescan") }, { label: "Code", href: gh("gamescan") }],
    shots: shots("gamescan", [[1360, 860, "GameScan overview with live processor, graphics card and memory use"], [1360, 860, "The list of Windows settings that help games"], [1360, 860, "The network test with ping and packet loss"]]),
  },
  {
    id: "site-x-ray", name: "Site X-ray", group: "Security", model: "ribs", bg: "#0b57d8", ink: LIGHT,
    line: "A browser extension that shows who is watching you on any website, with a grade from A to F.",
    fact: "Each rib is another company the page talks to. The orange ones are trackers.",
    stack: "TypeScript, browser extension",
    links: [{ label: "Download", href: release("site-x-ray") }, { label: "Code", href: gh("site-x-ray") }],
    shots: shots("xray", [[1200, 675, "A shop drawn as a ribcage with three new trackers and a grade of C"], [1280, 800, "The X-ray drawn over a real page, with its hidden trackers listed"], [400, 560, "Two scans of the same site compared"]]),
  },
  {
    id: "syn-flood", name: "SYN Flood IDPS", group: "Security", model: "shield", bg: "#14184a", ink: LIGHT,
    line: "Detects a denial-of-service attack with machine learning, then blocks the attacker by itself.",
    fact: "I recorded my own traffic, compared seven models and put the best one in a live detector.",
    stack: "Python, Scapy, scikit-learn, iptables",
    links: [{ label: "See the 3D slides", href: "https://syn-flood-idps-presentation.vercel.app" }, { label: "Code", href: gh("syn-flood-idps") }],
    shots: shots("syn", [[1002, 352, "The detector raising an alert and blocking the attacker"], [1210, 605, "The seven models compared"], [960, 720, "Why a simple packet limit is not enough"]]),
  },
  {
    id: "substitute-king", name: "The Substitute King", group: "Games", model: "crown", bg: "#7b3fe4", ink: LIGHT,
    line: "A card game where you steal your enemy's next move and hit him with it.",
    fact: "Over 180 cards, three characters, and a story that goes on each time you die.",
    stack: "Godot, GDScript",
    links: [{ label: "Get the game", href: "https://play-substitute-king.vercel.app" }, { label: "itch.io", href: "https://notanky.itch.io/the-substitute-king" }],
    shots: shots("king", [[1200, 630, "The Substitute King title picture"], [1200, 675, "The gods offering their powers"], [1200, 675, "The shop between fights"]]),
  },
  {
    id: "zombie-world", name: "Zombie World", group: "Games", model: "zombie", bg: "#ff7a2f", ink: DARK,
    line: "3D zombie survival, alone or with up to three friends. Build a town and hold out against the hordes.",
    fact: "Seven lands, 29 guns, 20 kinds of zombies and six bosses.",
    stack: "Godot, GDScript",
    links: [{ label: "Get the game", href: "https://zombieworldweb.vercel.app" }],
    shots: shots("zombie", [[1200, 630, "Four players on a street at night"], [1400, 788, "The city"], [1400, 788, "The forest"], [1400, 788, "The snow land"]]),
  },
  {
    id: "wraith", name: "Wraith: Hollow Spire", group: "Games", model: "city", bg: "#cf1679", ink: LIGHT,
    line: "Swing, glide and dive through a neon comic-book city, right in your browser.",
    fact: "Nothing to install. It runs best in Chrome or Edge on a computer.",
    stack: "Three.js, WebGPU, JavaScript",
    links: [{ label: "Play now", href: "https://wraith-hollow-spire.vercel.app" }, { label: "Code", href: gh("wraith-hollow-spire") }],
    shots: shots("wraith", [[1400, 788, "Swinging above a neon street"], [1400, 788, "Diving head first toward the city"], [1400, 788, "The towers of Hollow Spire"]]),
  },
  {
    id: "fnhub", name: "FNHub", group: "Web apps", model: "island", bg: "#27b1ff", ink: DARK,
    line: "Everything Fortnite in one place: live item shop, player stats, cosmetics, map and news.",
    fact: "The shop page counts down to the next refresh.",
    stack: "React, TypeScript, Tailwind CSS",
    links: [{ label: "Open", href: "https://fortnitehub.vercel.app" }, { label: "Code", href: gh("fortnitehub") }],
    shots: shots("fnhub", [[1400, 875, "The live item shop"], [1400, 875, "The interactive map"], [1400, 875, "The player stats page"]]),
  },
  {
    id: "game-library", name: "Game Library", group: "Web apps", model: "shelf", bg: "#a9eec8", ink: DARK,
    line: "Track, rate and review the games you play, and share your collection on a public profile.",
    fact: "Friends, lists and an activity feed, with real accounts behind them.",
    stack: "Next.js, TypeScript, Supabase",
    links: [{ label: "Open", href: "https://game-library-cyan-ten.vercel.app" }, { label: "Code", href: gh("game-library") }],
    shots: shots("library", [[1400, 875, "Popular games to discover"], [1400, 875, "A personal game library"], [1400, 875, "A public player profile"]]),
  },
];

export const groups = [...new Set(projects.map((p) => p.group))];

export type MoreProject = { name: string; line: string; href: string; code?: string };
export const moreProjects: MoreProject[] = [
  { name: "HardwareProbe", line: "Test your controller, screen, keyboard, mouse and sound in the browser", href: "https://hardwareprobe.vercel.app", code: gh("hardwareprobe") },
  { name: "Whiteboard", line: "Infinite whiteboard for diagrams, sticky notes and sketches", href: "https://whiteboard-xi-eight.vercel.app", code: gh("whiteboard") },
  { name: "Riftbound Survivors", line: "Wave-survival game with 20 waves and local co-op", href: "https://riftbound-web-iota.vercel.app", code: gh("riftbound-survivors") },
  { name: "2048", line: "The classic puzzle with a daily challenge and a leaderboard", href: "https://2048-gamma-seven.vercel.app", code: gh("2048") },
  { name: "Nova", line: "Team chat with channels, direct messages, files and tasks", href: "https://nova-seven-bice.vercel.app", code: gh("nova") },
  { name: "Internet Test", line: "Speed test that rates your connection for gaming, streaming and calls", href: "https://internettest-ruby.vercel.app", code: gh("internettest") },
  { name: "IsItVibeCoded", line: "Checks a website for signs of AI-assisted coding", href: "https://isitvibecoded-theta.vercel.app", code: gh("isitvibecoded") },
  { name: "Replay", line: "Press Alt+F10 to save the last 20 seconds of your game", href: gh("Replay") },
  { name: "Clip", line: "Turns gameplay clips into vertical videos for TikTok and Shorts", href: gh("clip") },
  { name: "Plan", line: "A calm Android planner for tasks and events, with no account", href: gh("plan") },
  { name: "StudyMind", line: "Four AI agents that summarise your course, quiz you and explain it", href: gh("smart-study-assistant") },
  { name: "SecureOps", line: "Connects companies with security specialists, from request to report", href: gh("secureops-frontend") },
  { name: "Internship Assistant", line: "Compares your CV with a job offer and shows its sources", href: gh("internship-assistant-frontend") },
  { name: "3D world", line: "My first 3D portfolio, where you drive a car between projects", href: "https://notanky.github.io/", code: gh("notanky.github.io") },
];
