import type { CSSProperties, ReactNode } from "react";
import { Header } from "@/components/header";
import { Shots } from "@/components/shots";
import { Stage } from "@/components/stage";
import { Title } from "@/components/title";
import { education, experience, profile, skills } from "@/data/profile";
import { groups, moreProjects, projects } from "@/data/projects";

const DARK = "#1b1440";
const out = { target: "_blank", rel: "noreferrer" };

function Place({ id, model, bg, ink = DARK, long, children }: { id: string; model: string; bg: string; ink?: string; long?: boolean; children: ReactNode }) {
  return (
    <section className={long ? "long" : "stop"} data-model={model} data-bg={bg} data-ink={ink} data-anchor={id} aria-labelledby={`${id}-title`}
      style={{ "--here": bg, "--on": ink } as CSSProperties}>
      <span className="anchor" id={id} />
      <div className="panel">
        <div className="slot" aria-hidden="true" />
        <div className="copy">{children}</div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip" href="#about">Skip to about me</a>
      <Stage />
      <Header />
      <main>
        <Place id="home" model="desk" bg="#ffc21a">
          <Title as="h1" id="home-title" text={profile.name} className="huge" />
          <p className="line">I make Windows apps, security tools, games and websites. I&rsquo;m studying cybersecurity engineering in Tunisia.</p>
          <p className="links">
            <a className="btn solid" href={`#${projects[0].id}`}>See my projects</a>
            <a className="btn" href="/resume.pdf" {...out}>Read my CV</a>
          </p>
          <p className="hint">Everything here is built from cubes. Drag them, or click to break them.</p>
        </Place>

        {projects.map((p) => (
          <Place key={p.id} id={p.id} model={p.model} bg={p.bg} ink={p.ink}>
            <Title id={`${p.id}-title`} text={p.name} className={p.name.length > 14 ? "big" : ""} />
            <p className="line">{p.line}</p>
            <p className="fact">{p.fact}</p>
            <p className="links">
              {p.links.map((l, i) => <a key={l.href} className={`btn${i ? "" : " solid"}`} href={l.href} {...out}>{l.label}<span className="sr"> {p.name}</span></a>)}
            </p>
            <Shots name={p.name} shots={p.shots} />
            <p className="stack">Made with {p.stack}</p>
          </Place>
        ))}

        <Place id="more" model="crate" bg="#ffffff" long>
          <Title id="more-title" text="More projects" />
          <ul className="rows">
            {moreProjects.map((p) => (
              <li key={p.name}>
                <a className="row" href={p.href} {...out}><b>{p.name}</b><span>{p.line}</span></a>
                {p.code && <a className="code" href={p.code} {...out}>Code<span className="sr"> of {p.name}</span></a>}
              </li>
            ))}
          </ul>
          <p className="links"><a className="btn solid" href={`${profile.github}?tab=repositories`} {...out}>See everything on GitHub</a></p>
        </Place>

        <Place id="about" model="taxi" bg="#ffc2dd" long>
          <Title id="about-title" text="About me" />
          <p className="line">I&rsquo;m an engineering student at TEK-UP University. I like software that runs on your own machine, says what it does, and doesn&rsquo;t ask for an account.</p>
          <h3>Work</h3>
          <ol className="path">
            {experience.map((e) => <li key={e.place}><h4>{e.role}, {e.place}</h4><time>{e.when}</time><p>{e.text}</p></li>)}
          </ol>
          <h3>Studies</h3>
          <ol className="path">
            {education.map((e) => <li key={e.place}><h4>{e.role}, {e.place}</h4><time>{e.when}</time></li>)}
          </ol>
          <h3>What I work with</h3>
          <dl className="skills">
            {skills.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        </Place>

        <Place id="contact" model="mailbox" bg="#ffc21a" long>
          <Title id="contact-title" text="Write to me" />
          <p className="line">I&rsquo;m open to software and security engineering roles, and to good problems.</p>
          <p className="mail"><a href={`mailto:${profile.email}`}>{profile.email}</a></p>
          <p className="links">
            <a className="btn solid" href={`mailto:${profile.email}`}>Send an email</a>
            <a className="btn" href={profile.github} {...out}>GitHub</a>
            <a className="btn" href={profile.itch} {...out}>itch.io</a>
            <a className="btn" href="/resume.pdf" {...out}>CV</a>
          </p>
        </Place>
      </main>

      <nav className="rail" aria-label="Projects">
        {groups.map((g) => (
          <div key={g} style={{ flexGrow: projects.filter((p) => p.group === g).length }}>
            <span>{g}</span>
            <p>{projects.filter((p) => p.group === g).map((p) => <a key={p.id} href={`#${p.id}`} aria-label={p.name}><i>{p.name}</i></a>)}</p>
          </div>
        ))}
      </nav>
    </>
  );
}
