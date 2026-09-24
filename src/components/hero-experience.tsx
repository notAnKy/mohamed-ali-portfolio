"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { profile } from "@/data/profile";

const WorldScene = dynamic(() => import("@/components/world-scene"), {
  ssr: false,
  loading: () => null,
});

export function HeroExperience() {
  const reduceMotion = useReducedMotion() ?? false;

  return <section className="opening" id="home" aria-labelledby="hero-title">
    <div className="opening-scene" aria-hidden="true"><WorldScene reduceMotion={reduceMotion} /></div>
    <div className="opening-grain" aria-hidden="true" />
    <div className="opening-coordinate coordinate-top"><span>MAHDIA / TUNISIA</span><span>35° 30′ N — 11° 04′ E</span></div>
    <div className="world-markers" aria-hidden="true"><span className="marker marker-one">AI / VISION</span><span className="marker marker-two">GAME / DEV</span><span className="marker marker-three">SOFTWARE</span></div>
    <div className="opening-copy">
      <div className="opening-intro">
        <div className="opening-text">
          <p className="opening-eyebrow">SOFTWARE ENGINEERING <i>·</i> FULL-STACK <i>·</i> AI & VISION</p>
          <h1 id="hero-title"><span>Mohamed Ali</span><span>Jemmali<i>.</i></span></h1>
          <p className="opening-statement">{profile.statement}</p>
          <div className="opening-actions"><Link href="#missions" className="enter-world">See what I’ve built <span>↓</span></Link><a href="/resume.pdf" target="_blank" rel="noreferrer">Read my CV ↗</a><a href={profile.github} target="_blank" rel="noreferrer">GitHub ↗</a></div>
        </div>
        <a className="opening-feature" href="#fnhub" aria-label="Explore FNHub, a companion web app I built">
          <div className="opening-feature-image"><Image src="/projects/fnhub-map.png" alt="FNHub companion web app displaying its interactive Fortnite map" fill priority sizes="(max-width: 760px) 100vw, 48vw" quality={90} /></div>
          <div className="opening-feature-caption"><span><b>LIVE WEB APP</b><i>FNHUB / GAME COMPANION</i></span><span>FEATURED WORK ↗</span></div>
        </a>
      </div>
    </div>
    <div className="opening-hud"><span><i className="hud-dot" /> CURRENT FOCUS / SOFTWARE ENGINEERING</span><span>EXPLORE PROJECTS <b>↓</b></span></div>
    <span className="vertical-note" aria-hidden="true">PLAY / BUILD / REPEAT</span>
  </section>;
}
