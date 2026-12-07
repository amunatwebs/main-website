"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/site";
import { lockScroll } from "@/lib/motion";
import { Logo } from "../Logo";
import { SocialLinks } from "../Icons";
import { ContactButton } from "../contact/ContactButton";

export function Header() {
  const [solid, setSolid] = useState(false);
  const [active, setActive] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Solid background once the page scrolls.
  useEffect(() => {
    const onScroll = () => setSolid(scrollY > 40);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);

  // Underline the nav link of the section in the middle of the screen.
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive("#" + e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    document.querySelectorAll("main > section[id]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  // Mobile menu: lock scroll, focus the close button, Esc / wide screen closes it.
  useEffect(() => {
    if (!menuOpen) return;
    lockScroll(true);
    const t = setTimeout(() => closeRef.current?.focus({ preventScroll: true }), 300);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeMenu();
    const onResize = () => innerWidth > 1080 && setMenuOpen(false);
    addEventListener("keydown", onKey);
    addEventListener("resize", onResize);
    return () => {
      lockScroll(false);
      clearTimeout(t);
      removeEventListener("keydown", onKey);
      removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  function closeMenu(refocus = true) {
    setMenuOpen(false);
    if (refocus) burgerRef.current?.focus();
  }

  return (
    <>
      <header className={`nav${solid ? " solid" : ""}`} id="nav">
        <div className="wrap nav-in">
          <Logo />
          <nav className="nav-links" aria-label="Primary">
            {site.nav.map((l) => (
              <a key={l.href} href={l.href} className={active === l.href ? "active" : undefined}>
                {l.label}
              </a>
            ))}
          </nav>
          <ContactButton className="btn btn--accent nav-cta magnetic">Let’s Talk</ContactButton>
          <button
            ref={burgerRef}
            className={`burger${menuOpen ? " open" : ""}`}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <div className={`menu${menuOpen ? " open" : ""}`} id="menu" aria-hidden={!menuOpen} inert={!menuOpen}>
        <div className="menu-top">
          <Logo onClick={() => closeMenu(false)} />
          <button ref={closeRef} className="menu-close" aria-label="Close menu" onClick={() => closeMenu()}>
            ×
          </button>
        </div>
        <nav className="menu-links" aria-label="Mobile">
          {site.nav.map((l, i) => (
            <a key={l.href} href={l.href} style={{ "--i": i } as React.CSSProperties} onClick={() => closeMenu(false)}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="menu-foot">
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <p>{site.phone}</p>
          <div className="menu-social">
            <SocialLinks />
          </div>
          <ContactButton className="btn btn--accent" style={{ justifySelf: "start" }} before={() => closeMenu(false)}>
            Start your project
          </ContactButton>
        </div>
      </div>
    </>
  );
}
