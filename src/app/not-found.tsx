import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found">
      <p className="not-found-coordinate">WORLD ATLAS / LOST SIGNAL</p>
      <div className="not-found-stamp" aria-hidden="true">404</div>
      <div className="not-found-copy">
        <p className="chapter-label"><span>ROUTE INTERRUPTED</span><span>COORDINATES UNKNOWN</span></p>
        <h1>Wrong<br /><i>turn.</i></h1>
        <p>This page isn&apos;t on the map. The world is still out there, though.</p>
        <div className="not-found-actions">
          <Link href="/">Back to the entrance <span>↗</span></Link>
          <Link href="/#map">Open the world map <span>↗</span></Link>
        </div>
      </div>
      <p className="not-found-foot">MOHAMED ALI JEMMALI <span>MAHDIA / TUNISIA</span></p>
    </main>
  );
}
