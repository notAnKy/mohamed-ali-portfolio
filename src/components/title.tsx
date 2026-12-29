import { Fragment, type CSSProperties } from "react";

/** Splits a title so its letters can drop in one by one. Screen readers get the whole text. */
export function Title({ as: Tag = "h2", id, text, className = "" }: { as?: "h1" | "h2"; id?: string; text: string; className?: string }) {
  let i = 0;
  return (
    <Tag id={id} className={`title ${className}`}>
      <span className="sr">{text}</span>
      <span aria-hidden="true">
        {text.split(" ").map((word, w) => (
          <Fragment key={w}>
            {w > 0 && " "}
            <span className="word">{[...word].map((ch, k) => <span className="ch" key={k} style={{ "--i": i++ } as CSSProperties}>{ch}</span>)}</span>
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}
