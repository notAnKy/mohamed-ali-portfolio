"use client";

import { useEffect, useRef } from "react";
import type { Engine, World } from "@/scene/engine";

type Stop = { el: HTMLElement; world: World; ink: string; stacked: boolean; start: number; end: number };

/** Connects the page to the 3D scene: scrolling picks the stop, the scene does the rest. */
export function Stage() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stops: Stop[] = [...document.querySelectorAll<HTMLElement>("[data-model]")].map((el) => ({
      el, stacked: el.classList.contains("stop"), ink: el.dataset.ink!, start: 0, end: 0,
      world: { model: el.dataset.model as World["model"], bg: el.dataset.bg! },
    }));
    const ticks = [...document.querySelectorAll<HTMLAnchorElement>(".rail a")];
    const theme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    let engine: Engine | undefined, current = -1, gone = false;

    const layout = () => {
      const h = innerHeight;
      stops.forEach((s) => { s.start = s.el.getBoundingClientRect().top + scrollY - (s.stacked ? 2 : h * 0.5); });
      stops[0].start = -Infinity;
      stops.forEach((s, i) => { s.end = stops[i + 1]?.start ?? root.scrollHeight - h; });
    };

    const update = () => {
      let i = stops.length - 1;
      while (i > 0 && scrollY < stops[i].start) i--;
      const s = stops[i], from = Math.max(0, s.start);
      if (engine) engine.travel = Math.min(1, Math.max(0, (scrollY - from) / Math.max(1, s.end - from)));
      if (i === current) return;
      current = i;
      stops.forEach((o, j) => o.el.classList.toggle("on", j === i));
      ticks.forEach((t) => { if (t.hash === `#${s.el.dataset.anchor}`) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current"); });
      root.style.setProperty("--bg", s.world.bg);
      root.style.setProperty("--ink", s.ink);
      root.classList.toggle("reading", !s.stacked);
      theme?.setAttribute("content", s.world.bg);
      engine?.go(i, s.el.querySelector<HTMLElement>(".slot"));
    };

    // Far jumps go straight there instead of flying through every project.
    const jump = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
      const to = a && document.getElementById(a.hash.slice(1));
      if (!a || !to || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      const y = a.hash === "#home" ? 0 : to.getBoundingClientRect().top + scrollY;
      scrollTo({ top: y, behavior: calm || Math.abs(y - scrollY) > innerHeight * 1.6 ? "instant" : "smooth" });
      history.replaceState(null, "", a.hash);
    };

    // Up and down keys move one project at a time.
    const keys = (e: KeyboardEvent) => {
      const step = e.key === "ArrowDown" || e.key === "PageDown" ? 1 : e.key === "ArrowUp" || e.key === "PageUp" ? -1 : 0;
      if (!step || e.altKey || e.ctrlKey || e.metaKey || document.querySelector("dialog[open]")) return;
      const a = stops[current], b = stops[current + step];
      if (!a?.stacked || !b) return;
      e.preventDefault();
      const id = b.el.dataset.anchor!, to = id === "home" ? 0 : document.getElementById(id)!.getBoundingClientRect().top + scrollY;
      scrollTo({ top: to, behavior: calm ? "instant" : "smooth" });
    };

    // "boot" hides the other projects at once, so their text never flashes over the first page.
    root.classList.add("js", "boot");
    layout();
    if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
    update();
    const booted = setTimeout(() => root.classList.remove("boot"), 100);

    import("@/scene/engine").then(({ Engine }) => {
      if (gone || !canvas.current) return;
      try {
        engine = new Engine(canvas.current, stops.map((s) => s.world), calm);
      } catch {
        root.classList.add("no-3d");
        return;
      }
      if (process.env.NODE_ENV !== "production") (window as unknown as { engine: Engine }).engine = engine;
      root.classList.add("has-3d");
      engine.go(current, stops[current].el.querySelector<HTMLElement>(".slot"));
      engine.start();
    }).catch(() => root.classList.add("no-3d"));

    const resized = () => { layout(); update(); };
    const watch = new ResizeObserver(resized);
    watch.observe(document.body);
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", resized);
    addEventListener("keydown", keys);
    document.addEventListener("click", jump);
    return () => {
      gone = true;
      clearTimeout(booted);
      watch.disconnect();
      removeEventListener("scroll", update);
      removeEventListener("resize", resized);
      removeEventListener("keydown", keys);
      document.removeEventListener("click", jump);
      engine?.dispose();
      root.classList.remove("js", "boot", "has-3d", "reading");
    };
  }, []);

  return <canvas ref={canvas} className="scene" aria-hidden="true" />;
}
