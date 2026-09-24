import Link from "next/link";
import { featuredProjects, labProjects } from "@/data/projects";

const destinations = [
  { id: "riftbound", label: "Riftbound", x: 50, y: 14, kind: "GAME DEV" },
  { id: "hardwareprobe", label: "HardwareProbe", x: 77, y: 32, kind: "BROWSER TOOL" },
  { id: "clip", label: "Clip", x: 63, y: 65, kind: "DESKTOP TOOL" },
  { id: "plates", label: "Plate / CV", x: 32, y: 49, kind: "VISION SYSTEM" },
  { id: "studymind", label: "StudyMind", x: 19, y: 76, kind: "STUDY TOOL" },
  { id: "fnhub", label: "FNHub", x: 88, y: 76, kind: "WEB APP" },
  { id: "game-library", label: "Game Library", x: 15, y: 56, kind: "SOCIAL APP" },
  { id: "lab", label: "The Lab", x: 44, y: 89, kind: "EXPERIMENTS" },
];

const visited = new Set([...featuredProjects, ...labProjects].map((project) => project.id));

export function WorldMap() {
  return (
    <section className="atlas" id="map" aria-labelledby="atlas-heading">
      <div className="atlas-heading">
        <p className="chapter-label"><span>WORLD MAP</span><span>35° 30′ N / 11° 04′ E</span></p>
        <h2 id="atlas-heading">Choose a<br /><i>destination.</i></h2>
        <p className="atlas-intro">A small map of the things I make. Tap a signal and drop into its world.</p>
      </div>
      <div className="map-illustration">
        <svg className="map-routes" viewBox="0 0 1000 650" preserveAspectRatio="none" aria-hidden="true">
          <path d="M500 84 C620 98 720 151 766 207 S797 328 637 393 S463 461 445 556" />
          <path d="M500 84 C410 144 346 218 318 318 S261 425 190 494 S294 550 445 556" />
          <path d="M318 318 C442 304 567 342 637 393 S774 472 880 494" />
          <path d="M190 494 C315 411 376 408 637 393" />
          <path d="M318 318 C265 339 183 334 150 364 S162 456 190 494" />
          <circle cx="500" cy="84" r="5" /><circle cx="318" cy="318" r="4" /><circle cx="637" cy="393" r="4" />
        </svg>
        <div className="atlas-ring atlas-ring-one" aria-hidden="true" />
        <div className="atlas-ring atlas-ring-two" aria-hidden="true" />
        {destinations.map((destination, index) => (
          <Link
            href={destination.id === "lab" ? "#lab" : `#${destination.id}`}
            className={`map-node map-node-${index + 1}${visited.has(destination.id) || destination.id === "lab" ? " is-active" : ""}`}
            key={destination.id}
            style={{ left: `${destination.x}%`, top: `${destination.y}%` }}
            aria-label={`Travel to ${destination.label}, ${destination.kind.toLowerCase()}`}
          >
            <span className="node-orbit" aria-hidden="true"><i /></span>
            <span className="node-title">{destination.label}</span>
            <span className="node-kind">{destination.kind}</span>
          </Link>
        ))}
        <span className="map-coord coord-nw">ZONE 01 — BUILT WORLDS</span>
        <span className="map-coord coord-se">SCROLL / WARP ↓</span>
      </div>
      <div className="atlas-footer"><span>YOU ARE HERE <b>↗ MAHDIA, TN</b></span><span>8 SIGNALS FOUND</span></div>
    </section>
  );
}
