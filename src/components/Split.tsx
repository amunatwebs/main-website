import type { JSX } from "react";

// Server Component: renders headings as word masks (<span class="mask"><span class="w">)
// so CSS can slide each word up when the heading gets `.is-in` (added by <Effects/>).

type Segment = string | "br" | { em: string } | { hl: string };

type Props = {
  as?: keyof JSX.IntrinsicElements;
  className?: string;
  /** Plain text, or segments for line breaks / highlighted words. */
  children?: string;
  segments?: Segment[];
};

export function SplitHeading({ as: Tag = "h2", className, children, segments }: Props) {
  const segs: Segment[] = segments ?? [children ?? ""];
  let i = 0;
  const words = (text: string) =>
    text
      .split(/\s+/)
      .filter(Boolean)
      .flatMap((w, k, arr) => [
        <span className="mask" key={`w${i}`}>
          <span className="w" style={{ "--i": i++ } as React.CSSProperties}>
            {w}
          </span>
        </span>,
        k < arr.length - 1 ? " " : null,
      ]);

  return (
    <Tag className={className} data-split="">
      {segs.map((s, k) => {
        if (s === "br") return <br key={k} />;
        // a space between two inline segments, e.g. "build something" + {hl:"extraordinary."}
        const gap = k < segs.length - 1 && segs[k + 1] !== "br" ? " " : null;
        if (typeof s === "string") return <span key={k}>{words(s)}{gap}</span>;
        if ("em" in s) return <span key={k}><em>{words(s.em)}</em>{gap}</span>;
        return (
          <span key={k}>
            <span className="hl">{words(s.hl)}</span>
            {gap}
          </span>
        );
      })}
    </Tag>
  );
}

/** Footer wordmark: one span per letter. */
export function Letters({ text, className }: { text: string; className?: string }) {
  return (
    <div className={className} data-letters="" aria-label={text} data-speed="-0.1">
      {Array.from(text).map((c, i) => (
        <span className="ch" aria-hidden="true" key={i} style={{ "--i": i } as React.CSSProperties}>
          {c === " " ? " " : c}
        </span>
      ))}
    </div>
  );
}
