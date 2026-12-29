import Link from "next/link";

export default function NotFound() {
  return (
    <main className="lost">
      <h1 className="title">This page fell apart</h1>
      <p className="line">There is nothing at this address.</p>
      <p className="links"><Link className="btn solid" href="/">Go to the home page</Link></p>
    </main>
  );
}
