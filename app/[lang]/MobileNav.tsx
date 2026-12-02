
"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

export default function MobileNav({ lang }: { lang: string }) {
  const [open, setOpen] = useState(false);
  const en = lang === "en";

  const links = [
    [en ? "The firm" : "A firma", `/${lang}#firm`],
    ["Expertise", `/${lang}#expertise`],
    [en ? "Jurisdictions" : "Jurisdições", `/${lang}#jurisdictions`],
    ["Insights", `/${lang}#insights`],
    [en ? "Contact" : "Contato", `/${lang}/contact`]
  ];

  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  return (
    <header className="ab-nav lp-responsive-nav">

      <Link href={`/${lang}`} className="ab-logo"
        onClick={() => setOpen(false)}>
        LP
        <small>GLOBAL AFFAIRS</small>
      </Link>

      <nav className="lp-desktop-links"
        aria-label={en ? "Main navigation" : "Navegação principal"}>
        {links.map(([name, href]) => (
          <Link key={href} href={href}>{name}</Link>
        ))}
      </nav>

      <div className="lp-nav-actions">
        <div className="ab-lang">
          <Link href="/pt" onClick={() => setOpen(false)}>PT</Link>
          <span> / </span>
          <Link href="/en" onClick={() => setOpen(false)}>EN</Link>
        </div>

        <button
          type="button"
          className={`lp-menu-toggle ${open ? "is-open" : ""}`}
          aria-label={open
            ? (en ? "Close menu" : "Fechar menu")
            : (en ? "Open menu" : "Abrir menu")}
          aria-expanded={open}
          aria-controls="lp-mobile-menu"
          onClick={() => setOpen(!open)}
        >
          <span />
          <span />
        </button>
      </div>

      <nav
        id="lp-mobile-menu"
        className="lp-mobile-panel"
        hidden={!open}
        aria-label={en ? "Mobile navigation" : "Navegação mobile"}
      >
        <div className="lp-mobile-kicker">
          INDEPENDENT PRIVATE ADVISORY
        </div>

        {links.map(([name, href], i) => (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className="lp-mobile-link"
          >
            <span className="lp-menu-number">0{i + 1}</span>
            <span>{name}</span>
            <span className="lp-menu-arrow">↗</span>
          </Link>
        ))}

        <Link
          href={`/${lang}/contact`}
          className="lp-private-button"
          onClick={() => setOpen(false)}
        >
          {en ? "Private enquiries" : "Atendimento privado"} ↗
        </Link>

        <div className="lp-mobile-signature">
          DISCRETION · INTELLIGENCE<br />
          GLOBAL PERSPECTIVE
        </div>
      </nav>
    </header>
  );
}
