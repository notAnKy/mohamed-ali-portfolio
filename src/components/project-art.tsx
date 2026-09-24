import Image from "next/image";
import type { Project } from "@/data/projects";

export function ProjectArt({ project }: { project: Project }) {
  if (project.id === "riftbound") {
    return <div className="art art-rift" aria-label="Riftbound game scene and wave readout">
      <Image src={project.image!} alt={project.imageAlt!} fill sizes="(max-width: 760px) 100vw, 72vw" quality={90} priority className="art-image" />
      <span className="rift-crosshair" aria-hidden="true">✳</span>
      <div className="rift-stats"><span><b>20</b><i>WAVES</i></span><span><b>11</b><i>WEAPONS</i></span><span><b>25</b><i>ITEMS</i></span><span><b>02</b><i>LOCAL CO-OP</i></span></div>
      <svg className="rift-sunline" viewBox="0 0 340 110" aria-hidden="true"><path d="M6 80 C75 4 195 4 334 80" /><path d="M34 85 C110 37 222 37 308 85" /><circle cx="168" cy="65" r="3" /></svg>
    </div>;
  }

  if (project.id === "hardwareprobe") {
    return <div className="art art-probe">
      <Image src={project.image!} alt={project.imageAlt!} fill sizes="(max-width: 760px) 100vw, 66vw" quality={90} className="art-image" />
      <div className="probe-wave" aria-label="Decorative waveform illustration">
        <svg viewBox="0 0 480 112" role="img" aria-label="Illustrative live signal waveform"><path d="M0 56h58l14-27 17 56 20-82 23 106 19-58h49l18-20 19 41 20-71 18 94 17-39h52l18-24 17 50 17-26h84" /><path className="wave-baseline" d="M0 56h480" /></svg>
        <span>LIVE SIGNAL / 1000 Hz</span>
      </div>
      <span className="probe-stamp">BROWSER / DIAGNOSTICS</span>
    </div>;
  }

  if (project.id === "clip") {
    return <div className="art art-clip">
      <Image src={project.image!} alt={project.imageAlt!} fill sizes="(max-width: 760px) 100vw, 70vw" quality={90} className="art-image" />
      <div className="clip-timeline" aria-label="Decorative video editing timeline">
        <span className="timeline-ruler">00:00 <i>00:10</i><i>00:20</i><i>00:30</i></span>
        <span className="timeline-playhead" />
        <span className="film-track"><i /><i /><i /><i /><i /></span>
        <span className="audio-track"><i /></span>
        <b>✂ TRIM / FRAME / EXPORT</b>
      </div>
    </div>;
  }

  if (project.id === "fnhub" || project.id === "game-library") {
    return <div className={`art art-product art-${project.id}`}>
      <Image src={project.image!} alt={project.imageAlt!} fill sizes="(max-width: 760px) 100vw, 60vw" quality={90} className="art-image" />
      <span className="product-stamp">{project.id === "fnhub" ? "LIVE WEB APP" : "FULL-STACK PRODUCT"}</span>
    </div>;
  }

  return <div className="art art-vision">
    <Image src={project.image!} alt={project.imageAlt!} fill sizes="(max-width: 760px) 100vw, 66vw" quality={90} className="art-image" />
    <span className="vision-caption"><b>93.3%</b><span>EXACT PLATE MATCH<br />HELD-OUT TEST SET</span></span>
  </div>;
}

export function LabArt({ project }: { project: Project }) {
  return project.image
    ? <div className={`lab-art lab-art-${project.id}`}><Image src={project.image} alt={project.imageAlt ?? `${project.name} screenshot`} fill sizes="(max-width: 740px) 90vw, 33vw" quality={90} className="art-image" /></div>
    : <div className={`lab-art lab-art-${project.id}`} aria-hidden="true"><span className="lab-glyph">{project.id === "secureops" ? "⌘" : project.id === "cam2drive" ? "◉" : project.id === "agent-select" ? "∴" : project.id === "marsa" ? "M" : project.id === "tijara" ? "T" : project.id === "attendance" ? "◷" : "⌗"}</span><span className="lab-graphic-caption">{project.kind}</span></div>;
}
