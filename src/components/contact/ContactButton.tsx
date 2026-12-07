"use client";

import { useContact } from "./ContactProvider";

// Any "Let's talk" / "Start your project" button. Server Components can render this
// because it is its own small Client Component.
export function ContactButton({
  children,
  className = "btn btn--accent magnetic",
  style,
  before,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  before?: () => void;
}) {
  const { openContact } = useContact();
  return (
    <button
      type="button"
      className={className}
      style={style}
      onClick={() => {
        before?.();
        openContact();
      }}
    >
      {children} <span className="arr diag">↗</span>
    </button>
  );
}
