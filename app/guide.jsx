"use client";
import { useState, useRef, useEffect } from "react";
import { places, services } from "./data";
export function Clock({ zone, city }) {
  const [time, set] = useState("");
  useEffect(() => {
    const clock = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: zone,
    });
    const run = () => set(clock.format(new Date()));
    run();
    const id = setInterval(run, 10000);
    return () => clearInterval(id);
  }, [zone]);
  return (
    <span>
      {city} <time>{time}</time>
    </span>
  );
}
export function Guide({ lang, children }) {
  const dialog = useRef(),
    pt = lang === "pt",
    [area, set] = useState(null);
  const other = pt
    ? ["Outro país", "Múltiplas jurisdições", "Ainda não decidi"]
    : ["Another country", "Multiple countries", "Undecided"];
  return (
    <>
      <button
        className="pill filled start"
        onClick={() => {
          set(null);
          dialog.current.showModal();
        }}
      >
        {children}
      </button>
      <dialog
        className="guide"
        ref={dialog}
        aria-labelledby="question"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="sheet">
          <button
            className="round close"
            aria-label={pt ? "Fechar" : "Close"}
            onClick={() => dialog.current.close()}
          >
            ×
          </button>
          <div className="kicker">0{area === null ? 1 : 2} / 02</div>
          {area === null ? (
            <>
              <h2 id="question">
                {pt ? "O que você quer " : "What would you like to "}
                <em>{pt ? "fazer?" : "do?"}</em>
              </h2>
              <div className="options">
                {(pt
                  ? [
                      "Morar em outro país",
                      "Expandir minha empresa",
                      "Organizar contas internacionais",
                      "Planejar o patrimônio familiar",
                      "Comparar mercados",
                      "Rever a governança",
                    ]
                  : [
                      "Live abroad",
                      "Expand my business",
                      "Organise international accounts",
                      "Plan family wealth",
                      "Compare markets",
                      "Review governance",
                    ]
                ).map((s, i) => (
                  <button key={s} onClick={() => set(i)}>
                    {s}
                    <b>→</b>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <h2 id="question">
                {pt ? "Qual é o " : "Which "}
                <em>{pt ? "destino?" : "destination?"}</em>
              </h2>
              <button className="back" onClick={() => set(null)}>
                ← {services[area][0]}
              </button>
              <div className="options">
                {[...places.map((p) => p[pt ? 0 : 1]), ...other].map((s, n) => (
                  <a
                    key={s}
                    href={
                      "/" + lang + "/contact?area=" + area + "&country=" + n
                    }
                  >
                    {s}
                    <b>→</b>
                  </a>
                ))}
              </div>
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
