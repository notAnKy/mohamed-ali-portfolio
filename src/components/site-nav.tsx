"use client";

import Link from "next/link";
import { useState } from "react";
import { profile } from "@/data/profile";

const navItems = [
  { href: "#map", label: "Projects" },
  { href: "#journey", label: "Experience" },
  { href: "#lab", label: "More work" },
  { href: "#contact", label: "Contact" },
];

export function SiteNav() {
  const [open, setOpen] = useState(false);

  return <header className="atlas-nav">
    <Link className="nav-seal" href="#home" aria-label="Mohamed Ali Jemmali, back to the top" onClick={() => setOpen(false)}><span>MJ</span><i>SOFTWARE<br />ENGINEER</i></Link>
    <button className="nav-toggle" aria-expanded={open} aria-controls="atlas-navigation" onClick={() => setOpen((value) => !value)} type="button"><span>{open ? "CLOSE" : "MENU"}</span><b aria-hidden="true">{open ? "×" : "＋"}</b></button>
    <nav id="atlas-navigation" className={`atlas-links${open ? " is-open" : ""}`} aria-label="Main navigation">
      {navItems.map((item, index) => <Link key={item.href} href={item.href} onClick={() => setOpen(false)}><span>0{index + 1}</span>{item.label}</Link>)}
    </nav>
    <a className="nav-signal" href={`mailto:${profile.email}`}><i /> OPEN CHANNEL</a>
  </header>;
}
