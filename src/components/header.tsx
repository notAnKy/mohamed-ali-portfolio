"use client";

import { useRef } from "react";
import { groups, projects } from "@/data/projects";
import { profile } from "@/data/profile";

export function Header() {
  const box = useRef<HTMLDialogElement>(null);
  const close = () => box.current?.close();

  return (
    <header className="top">
      <a className="me" href="#home">{profile.name}</a>
      <nav aria-label="Main">
        <a className="wide" href="#about">About</a>
        <a className="wide" href="#contact">Contact</a>
        <a className="wide" href="/resume.pdf" target="_blank" rel="noreferrer">CV</a>
        <button type="button" className="btn" onClick={() => box.current?.showModal()}><span className="wide">All projects</span><span className="slim">Menu</span></button>
      </nav>
      <dialog ref={box} className="index" aria-label="All projects">
        <div className="index-in">
          <button type="button" className="btn index-close" onClick={close}>Close</button>
          {groups.map((g) => (
            <section key={g}>
              <h2>{g}</h2>
              <ul>
                {projects.filter((p) => p.group === g).map((p) => (
                  <li key={p.id}><a href={`#${p.id}`} onClick={close}><i style={{ background: p.bg }} />{p.name}</a></li>
                ))}
              </ul>
            </section>
          ))}
          <p className="index-foot">
            <a href="#more" onClick={close}>More projects</a>
            <a href="#about" onClick={close}>About</a>
            <a href="#contact" onClick={close}>Contact</a>
            <a href="/resume.pdf" target="_blank" rel="noreferrer">CV</a>
          </p>
        </div>
      </dialog>
    </header>
  );
}
