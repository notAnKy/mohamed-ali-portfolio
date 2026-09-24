"use client";

import { useState } from "react";
import { labProjects } from "@/data/projects";
import { LabArt } from "@/components/project-art";

export function LabExplorer() {
  const [activeId, setActiveId] = useState(labProjects[0].id);
  const active = labProjects.find((project) => project.id === activeId) ?? labProjects[0];

  return <div className="lab-explorer">
    <ol className="lab-index" aria-label="Choose a side project">
      {labProjects.map((project, index) => <li key={project.id}>
        <button className={activeId === project.id ? "is-current" : ""} type="button" onMouseEnter={() => setActiveId(project.id)} onFocus={() => setActiveId(project.id)} onClick={() => setActiveId(project.id)} aria-pressed={activeId === project.id}>
          <span>{String(index + 1).padStart(2, "0")}</span><b>{project.shortName}</b><i aria-hidden="true">↗</i>
        </button>
      </li>)}
    </ol>
    <article className="lab-specimen" aria-live="polite" aria-atomic="true">
      <div className="lab-specimen-art"><LabArt project={active} /><span className="specimen-stamp">SPECIMEN / {String(labProjects.indexOf(active) + 1).padStart(2, "0")}</span></div>
      <div className="lab-specimen-copy">
        <p className="lab-kind">{active.kind}</p>
        <h3>{active.name}</h3>
        <p className="lab-summary">{active.summary}</p>
        <p className="lab-detail">{active.detail}</p>
        <p className="lab-stack">{active.stack.join(" / ")}</p>
        <div className="lab-links">{active.links.map((link) => <a key={link.href} className={`action action-${link.kind}`} href={link.href} target="_blank" rel="noreferrer">{link.kind === "live" ? "LIVE / " : link.kind === "play" ? "PLAY / " : "SOURCE / "}{link.label}<span aria-hidden="true">↗</span></a>)}</div>
      </div>
    </article>
    <p className="lab-footnote">A small archive of experiments, class work and tools that escaped the idea stage.</p>
  </div>;
}
