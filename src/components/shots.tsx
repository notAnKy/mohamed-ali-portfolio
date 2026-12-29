"use client";

import { useRef, useState } from "react";
import type { Shot } from "@/data/projects";

/** Small screenshots that open full size. */
export function Shots({ name, shots }: { name: string; shots: Shot[] }) {
  const box = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState<number | null>(null);
  const shot = shots[at ?? 0];
  const move = (d: number) => setAt((n) => ((n ?? 0) + d + shots.length) % shots.length);

  return (
    <div className="shots">
      {shots.slice(0, 3).map((s, i) => (
        <button type="button" key={s.src} onClick={() => { setAt(i); box.current?.showModal(); }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- already resized and compressed */}
          <img src={`${s.src}-s.webp`} width={320} height={200} loading="lazy" alt={`Open picture: ${s.alt}`} />
        </button>
      ))}
      <dialog ref={box} className="viewer" aria-label={`Pictures of ${name}`} onClose={() => setAt(null)}
        onClick={(e) => { if (e.target === e.currentTarget) box.current?.close(); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}>
        {at !== null && (
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element -- already resized and compressed */}
            <img src={`${shot.src}.webp`} width={shot.w} height={shot.h} alt={shot.alt} />
            <figcaption>
              <p>{shot.alt}</p>
              <span>
                <button type="button" className="btn" onClick={() => move(-1)}>Previous</button>
                <button type="button" className="btn" onClick={() => move(1)}>Next</button>
                <button type="button" className="btn" onClick={() => box.current?.close()}>Close</button>
              </span>
            </figcaption>
          </figure>
        )}
      </dialog>
    </div>
  );
}
