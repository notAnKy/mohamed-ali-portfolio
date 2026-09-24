"use client";

import { FormEvent, useEffect, useState } from "react";
import { featuredProjects } from "@/data/projects";

const help = "Commands: whoami · projects · main · sudo hire-me · rm -rf / · clear";

function answer(command: string): string {
  switch (command.trim().toLowerCase()) {
    case "whoami": return "Mohamed Ali Jemmali — engineering student / software / AI / game dev — Mahdia, Tunisia.";
    case "projects": return featuredProjects.map((project) => project.name).join("  /  ");
    case "main": return "VALORANT / Sage. Hold the angle; keep the team alive.";
    case "sudo hire-me": return "Permission granted. Next quest: scroll below and send a message.";
    case "rm -rf /": return "nice try.";
    case "help": return help;
    default: return command ? `Command not found: ${command}. Try “help”.` : help;
  }
}

export function FieldTerminal() {
  const [command, setCommand] = useState("");
  const [history, setHistory] = useState<string[]>(["WORLD TERMINAL / local only", help]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const current = command.trim();
    if (current.toLowerCase() === "clear") {
      setHistory(["WORLD TERMINAL / local only"]);
      setCommand("");
      return;
    }
    setHistory((lines) => [...lines, `> ${current}`, answer(current)]);
    setCommand("");
  }

  return <div className="field-terminal">
    <p className="terminal-title"><span>FIELD TERMINAL</span><span>LOCAL / NO NETWORK</span></p>
    <div className="terminal-output" role="log" aria-live="polite" aria-label="Terminal output">
      {history.map((line, index) => <p key={`${index}-${line}`} className={line.startsWith(">") ? "terminal-command" : ""}>{line}</p>)}
    </div>
    <form className="terminal-form" onSubmit={submit}>
      <label htmlFor="terminal-input"><span aria-hidden="true">›</span><span className="visually-hidden">Enter a terminal command</span></label>
      <input id="terminal-input" value={command} onChange={(event) => setCommand(event.target.value)} autoComplete="off" spellCheck={false} placeholder="try: whoami" />
      <button type="submit">RUN ↵</button>
    </form>
  </div>;
}

export function KonamiEgg() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    // The classic sequence toggles a small alternate ink palette; it never changes navigation.
    const sequence = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    let progress = 0;
    const handleKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && (event.target.isContentEditable || ["INPUT", "TEXTAREA"].includes(event.target.tagName))) return;
      progress = event.key.toLowerCase() === sequence[progress].toLowerCase() ? progress + 1 : 0;
      if (progress === sequence.length) {
        document.documentElement.classList.toggle("secret-ink");
        setMessage(document.documentElement.classList.contains("secret-ink") ? "SECRET ROUTE FOUND · INK MODE" : "INK MODE OFF · BACK TO THE MAP");
        progress = 0;
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return <span className="easter-toast" aria-live="polite">{message}</span>;
}
