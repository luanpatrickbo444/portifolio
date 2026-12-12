"use client";
import { useEffect, useRef } from "react";
import { places } from "./data";
export default function Gallery({ lang, select }) {
  const track = useRef(),
    pt = lang === "pt";
  useEffect(() => {
    const el = track.current,
      reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let frame;
    function position() {
      frame = null;
      const box = el.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      const t = reduce.matches
        ? 1
        : Math.min(
            1,
            Math.max(0, (innerHeight * 0.84 - box.top) / (innerHeight * 0.82)),
          );
      el.style.setProperty("--open", 1 - (1 - t) ** 3);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(position);
    }
    position();
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule);
    reduce.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", schedule);
      removeEventListener("resize", schedule);
      reduce.removeEventListener("change", schedule);
    };
  }, []);
  return (
    <section ref={track} id="reach">
      <div className="kicker">
        {pt ? "Alcance internacional" : "Global reach"}
      </div>
      <h2>
        <strong>
          160<em>+</em>
        </strong>{" "}
        {pt ? "países" : "countries"}
      </h2>
      <p>
        {pt
          ? "Podemos estruturar projetos em mais de 160 países. Explore oito destinos em destaque ou consulte a equipe sobre outro país."
          : "We can structure projects in more than 160 countries. Explore eight featured destinations or ask our team about another country."}
      </p>
      <div className="deck">
        {places.map(([name, en], i) => (
          <a
            key={name}
            href="#jurisdictions"
            onClick={() => select(i)}
            style={{
              "--i": i - 3.5,
              "--x": ((i % 4) * 100) / 3 + "%",
              "--y": i < 4 ? "0%" : "100%",
            }}
          >
            <span>{pt ? name : en}</span>
          </a>
        ))}
      </div>
      <a className="line" href={"/" + lang + "/contact?country=8"}>
        {pt ? "Consultar outro país" : "Ask about another country"}{" "}
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          aria-hidden
        >
          <path d="M4 16L16 4M5 4H16V15" />
        </svg>
      </a>
    </section>
  );
}
