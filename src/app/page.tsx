import Link from "next/link";
import { SiteNav } from "@/components/site-nav";
import { HeroExperience } from "@/components/hero-experience";
import { WorldMap } from "@/components/world-map";
import { ProjectArt } from "@/components/project-art";
import { LabExplorer } from "@/components/lab-explorer";
import { FieldTerminal, KonamiEgg } from "@/components/field-terminal";
import { featuredProjects } from "@/data/projects";
import { experience } from "@/data/experience";
import { profile } from "@/data/profile";
import { skillLoadout } from "@/data/skills";

const featuredOrder = ["hardwareprobe", "plates", "fnhub", "game-library", "clip", "riftbound"];
const portfolioProjects = [...featuredProjects].sort((a, b) => featuredOrder.indexOf(a.id) - featuredOrder.indexOf(b.id));

export default function Home() {
  return <div className="atlas-site">
    <SiteNav />
    <main id="main-content">
      <HeroExperience />
      <WorldMap />

      <section className="missions" id="missions" aria-labelledby="missions-title">
        <header className="missions-intro">
          <p className="chapter-label"><span>SELECTED WORK</span><span>06 PROJECTS</span></p>
          <h2 id="missions-title">Things I&apos;ve<br /><i>made real.</i></h2>
          <p>Web apps, browser tools and computer-vision systems built for real use — plus one game I made from the ground up.</p>
        </header>
        <div className="mission-sequence">
          {portfolioProjects.map((project, index) => <article className={`mission mission-${project.id}`} id={project.id} key={project.id} aria-labelledby={`${project.id}-title`}>
            <div className="mission-meta"><span>PROJECT / 0{index + 1}</span><span>{project.kind}</span><span>↘</span></div>
            <div className="mission-art"><ProjectArt project={project} /></div>
            <div className="mission-copy">
              <span className="mission-index">0{index + 1}</span>
              <h3 id={`${project.id}-title`}>{project.id === "hardwareprobe" ? <>Hardware<wbr />Probe</> : project.name}</h3>
              <p className="mission-lead">{project.summary}</p>
              <p className="mission-detail">{project.detail}</p>
              {project.buildNote && <p className="mission-proof"><span>BUILD NOTE</span>{project.buildNote}</p>}
              <p className="mission-tech">{project.stack.join("  /  ")}</p>
              <div className="mission-actions">{project.links.map((link) => <a key={link.href} className={`action action-${link.kind}`} href={link.href} target="_blank" rel="noreferrer">{link.kind === "live" ? "VISIT / " : link.kind === "play" ? "PLAY / " : "SOURCE / "}{link.label}<span aria-hidden="true">↗</span></a>)}</div>
            </div>
            <span className="mission-coordinate" aria-hidden="true">{String(index + 1).padStart(2, "0")} / MAHDIA BUILD LOG</span>
          </article>)}
        </div>
      </section>

      <section className="journey" id="journey" aria-labelledby="journey-title">
        <header className="chapter-header">
          <p className="chapter-label"><span>EXPERIENCE / EDUCATION</span><span>IN PROGRESS</span></p>
          <h2 id="journey-title">A builder,<br />still <i>learning.</i></h2>
          <p>I&apos;m studying engineering and building useful software across apps, tools and AI. Game development is one of the things I make along the way.</p>
        </header>
        <div className="journey-layout">
          <div className="route-log">
            <svg className="route-thread" viewBox="0 0 90 520" preserveAspectRatio="none" aria-hidden="true"><path d="M40 0 C4 54 85 84 39 149 S72 239 37 302 S82 397 40 520" /></svg>
            <p className="route-caption">THE ROUTE SO FAR <span>2023 — NOW</span></p>
            <ol>
              {experience.map((entry, index) => <li key={entry.organization}>
                <span className="route-node">0{index + 1}</span>
                <div><time>{entry.period}</time><h3>{entry.role}</h3><p className="route-organization">{entry.organization} <i>· {entry.location}</i></p><p>{entry.summary}</p></div>
              </li>)}
            </ol>
            <div className="education-log">
              <p className="route-caption">STUDY QUESTS <span>ONGOING</span></p>
              {profile.education.map((school) => <div className="school-entry" key={school.school}><time>{school.years}</time><div><h3>{school.school}</h3><p>{school.detail}</p></div></div>)}
            </div>
          </div>
          <aside className="player-loadout" aria-label="Player profile and skill loadout">
            <p className="loadout-seal">PROFILE / SKILLS <span>MAHDIA / TN</span></p>
            <p className="loadout-name">MOHAMED<br /><i>ALI JEMMALI</i></p>
            <p className="loadout-role">SOFTWARE ENGINEER / FULL-STACK / AI & COMPUTER VISION</p>
            <div className="loadout-list">
              {Object.entries(skillLoadout).map(([category, skills], index) => <div key={category} className="loadout-item"><span>0{index + 1}</span><div><b>{category}</b><p>{skills.join(" · ")}</p></div></div>)}
            </div>
            <div className="player-interests"><span>OFF THE CLOCK</span><p>Games · anime & manga · game development · AI · oddly specific side projects</p></div>
            <p className="language-line">LANGUAGES / {profile.languages.join(" · ")}</p>
          </aside>
        </div>
      </section>

      <section className="lab" id="lab" aria-labelledby="lab-title">
        <div className="lab-heading">
          <p className="chapter-label"><span>CHAPTER 04 / SIDE QUESTS</span><span>PUBLIC REPO FIELD NOTES</span></p>
          <h2 id="lab-title">The <i>Lab.</i></h2>
          <p>Class projects, tools, experiments. Most started with &ldquo;I wonder if...&rdquo;</p>
        </div>
        <LabExplorer />
        <div className="lab-terminal-block">
          <div className="terminal-intro"><span>01 / LOCAL TERMINAL</span><p>A few commands, one very small easter egg.</p></div>
          <FieldTerminal />
        </div>
      </section>

      <footer className="next-quest" id="contact">
        <div className="next-quest-sigil" aria-hidden="true">✳</div>
        <p className="chapter-label"><span>CONTACT</span><span>OPEN TO OPPORTUNITIES</span></p>
        <h2>Let&apos;s build<br /><i>useful tools.</i></h2>
        <p className="quest-note">I&apos;m interested in software engineering roles, useful products and good problems to solve with a team.</p>
        <div className="quest-actions"><a className="quest-email" href={`mailto:${profile.email}`}>Send a message <span>↗</span></a><a href={profile.github} target="_blank" rel="noreferrer">GITHUB <span>↗</span></a><a href="/resume.pdf" target="_blank" rel="noreferrer">RESUME <span>↗</span></a></div>
        <div className="next-quest-foot"><span>© MOHAMED ALI JEMMALI</span><span>MAHDIA, TUNISIA</span><Link href="#home">BACK TO ENTRANCE ↑</Link></div>
        <KonamiEgg />
      </footer>
    </main>
  </div>;
}
