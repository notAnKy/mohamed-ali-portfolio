export const profile = {
  name: "Mohamed Ali Jemmali",
  email: "jemmalimohamed0@gmail.com",
  github: "https://github.com/notAnKy",
  itch: "https://notanky.itch.io/the-substitute-king",
};

export const experience = [
  {
    role: "Computer vision intern", place: "IN2 Technologies", when: "August to September 2026",
    text: "I built a model that finds Tunisian number plates and reads them without any text-recognition engine. It gets the full plate exactly right 93.3% of the time on images it had never seen.",
  },
  {
    role: "Full-stack and AI developer", place: "ACOBA, Tunis", when: "February to June 2025",
    text: "My final-year project: video surveillance for Cam2Drive, a product with real clients. It reads plates, counts people and draws heatmaps from live cameras.",
  },
  {
    role: "Software development intern", place: "Quetatech, Mahdia", when: "December 2023 to January 2024",
    text: "I made a desktop app for employee attendance and two WordPress plugins.",
  },
];

export const education = [
  { role: "Engineering diploma, cybersecurity", place: "TEK-UP University", when: "2025 to 2028" },
  { role: "Licence in Information Technology, with honours", place: "ISET Mahdia", when: "2022 to 2025" },
];

export const skills = [
  ["Apps and games", "Rust, Tauri, C++, Godot, Three.js, Electron"],
  ["Web", "TypeScript, React, Next.js, Angular, Tailwind CSS"],
  ["Servers and data", "FastAPI, Spring Boot, Node.js, Symfony, PostgreSQL, Supabase, MongoDB"],
  ["AI and vision", "Python, PyTorch, YOLOv8, OpenCV, scikit-learn, LangChain"],
  ["Security", "Kali Linux, Scapy, iptables, Spring Security, JWT"],
  ["Languages", "Arabic, English, French"],
] as const;
