"use client";
import { useState, useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { places, services } from "./data";
import { Clock, Guide } from "./guide";
import Gallery from "./gallery";
const Network = dynamic(() => import("./network"), { ssr: false });
const Globe = dynamic(() => import("./globe"), { ssr: false });
const translate = (lang) => (pt, en) => (lang === "pt" ? pt : en);
function Arrow({ angle = 0 }) {
  return (
    <svg
      style={{ transform: "rotate(" + angle + "deg)" }}
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      aria-hidden
    >
      <path d="M3 12h18m-8-8 8 8-8 8" />
    </svg>
  );
}
function Brand({ lang }) {
  return (
    <a className="brand" href={"/" + lang} aria-label="LP Global Affairs">
      <span>LP</span>Global
      <br />
      Affairs
    </a>
  );
}
export function Frame({ lang, children }) {
  const t = translate(lang),
    base = "/" + lang,
    path = usePathname(),
    [open, show] = useState(false),
    [solid, set] = useState(false);
  useEffect(() => {
    const scroll = () => set(window.scrollY > 32),
      escape = (e) => {
        if (e.key === "Escape") show(false);
      };
    scroll();
    addEventListener("scroll", scroll);
    addEventListener("keydown", escape);
    return () => {
      removeEventListener("scroll", scroll);
      removeEventListener("keydown", escape);
    };
  }, []);
  const contact = (
    <a className="pill" href={base + "/contact"}>
      {t("Contato privado", "Private enquiry")} <Arrow angle={-45} />
    </a>
  );
  return (
    <>
      <header className={open || solid ? "solid" : ""}>
        <Brand lang={lang} />
        <nav className={open ? "open" : ""} onClick={() => show(false)}>
          {[
            t("A firma", "The firm"),
            "Expertise",
            t("Jurisdições", "Jurisdictions"),
            "Insights",
          ].map((s, i) => (
            <a
              key={s}
              href={
                base +
                "#" +
                ["firm", "expertise", "jurisdictions", "insights"][i]
              }
            >
              {s}
            </a>
          ))}
          {contact}
        </nav>
        <div className="tools">
          <div className="langs">
            {["pt", "en"].map((l) => (
              <a
                key={l}
                aria-current={l === lang ? "page" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  location.assign(
                    "/" + l + path.slice(3) + location.search + location.hash,
                  );
                }}
                href={"/" + l + path.slice(3)}
              >
                {l}
              </a>
            ))}
          </div>
          {contact}
          <button
            className="menu"
            aria-expanded={open}
            aria-label="Menu"
            onClick={() => show(!open)}
          >
            {open ? (
              "×"
            ) : (
              <svg width="30" height="22" stroke="currentColor">
                <path d="M0 7h30M0 15h30" />
              </svg>
            )}
          </button>
        </div>
      </header>
      {children}
      <footer>
        <Brand lang={lang} />
        <small>© 2026 LP Global Affairs</small>
        <a href={base + "/privacy"}>{t("Privacidade", "Privacy")}</a>
        <a href={base + "/terms"}>{t("Termos", "Terms")}</a>
        <a href="#top" aria-label={t("Topo", "Top")} className="round">
          <Arrow angle={-90} />
        </a>
      </footer>
    </>
  );
}
function Hero({ lang }) {
  const t = translate(lang),
    [i, set] = useState(0),
    touch = useRef();
  const slides = [
    [
      "orbit",
      t("Estratégia", "Strategy"),
      t("sem fronteiras.", "beyond borders."),
      t(
        "Assessoria independente em mobilidade global, estruturação empresarial e estratégia patrimonial.",
        "Independent advisory on global mobility, business structuring and wealth strategy.",
      ),
      t("Iniciar meu projeto", "Start my project"),
      "#reach",
    ],
    [
      "stone",
      t("Negócios em", "Business on a"),
      t("escala global.", "global scale."),
      t(
        "Planejamos a expansão internacional da sua empresa, da escolha do mercado à coordenação local.",
        "We plan international expansion from market selection to coordination with local specialists.",
      ),
      t("Nossa expertise", "Our expertise"),
      "#expertise",
    ],
    [
      "sea",
      t("Liberdade", "Freedom"),
      t("de escolha.", "to choose."),
      t(
        "Comparamos destinos de residência e cidadania para você e sua família.",
        "We compare residency and citizenship destinations for you and your family.",
      ),
      t("Ver jurisdições", "Explore jurisdictions"),
      "#jurisdictions",
    ],
  ];
  const [, title, end, desc, label, url] = slides[i];
  return (
    <div className="story">
      <section
        className={"hero scene-" + i}
        onTouchStart={(e) => (touch.current = e.touches[0])}
        onTouchEnd={(e) => {
          const a = touch.current,
            b = e.changedTouches[0];
          if (
            a &&
            Math.abs(b.clientX - a.clientX) >
              Math.max(55, Math.abs(b.clientY - a.clientY))
          )
            set((i + (b.clientX > a.clientX ? 2 : 1)) % 3);
        }}
      >
        <div className="scenes">
          {slides.map(([name], n) => (
            <img
              alt=""
              key={name}
              className={n === i ? "active" : ""}
              fetchPriority={n === 0 ? "high" : "low"}
              src={"/" + name + ".webp"}
            />
          ))}
        </div>
        <Network />
        <div className="arrival">
          <div className="kicker">
            {t("Alcance internacional", "International reach")}
          </div>
          <p>{t("países", "countries")}</p>
          <a className="line" href="#reach">
            {t("Ver destinos", "View destinations")} <Arrow angle={90} />
          </a>
        </div>
        <div className="copy" aria-live="polite">
          <a className="reach-link" href="#reach">
            <span className="spark" />
            {t("Atuação em mais de 160 países", "Reach across 160+ countries")}
            <Arrow angle={45} />
          </a>
          <div key={i} className="intro">
            <h1>
              {title}
              <br />
              <em>{end}</em>
            </h1>
            <p>{desc}</p>
            {i === 0 ? (
              <Guide lang={lang}>
                {label}
                <Arrow angle={-45} />
              </Guide>
            ) : (
              <a className="pill filled" href={url}>
                {label}
                <Arrow angle={45} />
              </a>
            )}
          </div>
        </div>
        <div className="controls">
          <a className="scroll" href="#reach">
            <Arrow angle={90} />
            {t("Role para explorar", "Scroll to explore")}
          </a>
          <div className="clocks">
            <Clock city="São Paulo" zone="America/Sao_Paulo" />
            <Clock city={t("Londres", "London")} zone="Europe/London" />
            <Clock city="Dubai" zone="Asia/Dubai" />
          </div>
          <div className="meter">
            0{i + 1}
            <span>
              <i style={{ transform: "translateX(" + i * 100 + "%)" }} />
            </span>
            03
          </div>
          {[2, 1].map((n) => (
            <button
              key={n}
              className="round"
              aria-label={
                n === 2 ? t("Anterior", "Previous") : t("Próximo", "Next")
              }
              onClick={() => set((i + n) % 3)}
            >
              <Arrow angle={n === 2 ? 180 : 0} />
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
export function Home({ lang }) {
  const t = translate(lang),
    l = Number(lang === "en"),
    [country, select] = useState(0),
    contact = "/" + lang + "/contact";
  useEffect(() => {
    const observer = new IntersectionObserver((entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          observer.unobserve(entry.target);
        }
      }),
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  return (
    <main id="top">
      <Hero lang={lang} />
      <Gallery lang={lang} select={select} />
      <section id="firm" className="split paper">
        <div className="photo">
          <img loading="lazy" src="/stone.webp" alt="" />
        </div>
        <div className="reveal">
          <div className="kicker">{t("A firma", "The firm")}</div>
          <h2>
            {t("Cada cliente.", "Each client.")}
            <br />
            <em>{t("Uma estratégia.", "One strategy.")}</em>
          </h2>
          <p>
            {t(
              "A LP Global Affairs é uma boutique de assessoria independente. Ajudamos famílias e empresários a decidir onde viver, como expandir seus negócios e como organizar o patrimônio entre países.",
              "LP Global Affairs is an independent advisory boutique. We help families and business owners decide where to live, how to expand and how to organise assets across borders.",
            )}
          </p>
          <p>
            {t(
              "Luan Patrick Boraschi Santos, fundador",
              "Luan Patrick Boraschi Santos, founder",
            )}
          </p>
          <a className="line" href="#process">
            {t("Nossa metodologia", "Our approach")}
            <Arrow angle={45} />
          </a>
        </div>
      </section>
      <section id="expertise" className="paper">
        <div className="kicker">{t("Áreas de atuação", "Practice areas")}</div>
        <h2 className="reveal">
          {t("Nossa", "Our")} <em>expertise.</em>
        </h2>
        {services.map((s, n) => (
          <details key={s[0]} name="area">
            <summary>
              <small>0{n + 1}</small>
              {s[0]}
              <span>{s[1 + l]}</span>
              <i />
            </summary>
            <div>
              <p>{s[3 + l]}</p>
              <a className="line" href={contact + "?area=" + n}>
                {t("Conversar sobre o tema", "Discuss this topic")}
                <Arrow angle={-45} />
              </a>
            </div>
          </details>
        ))}
      </section>
      <section id="jurisdictions" className="split">
        <div>
          <div className="kicker">{t("Jurisdições", "Jurisdictions")}</div>
          <h2>
            {t("Destinos em", "Featured")}{" "}
            <em>{t("destaque.", "destinations.")}</em>
          </h2>
          {places.map((s, n) => (
            <button
              key={n}
              aria-pressed={n === country}
              onClick={() => select(n)}
              className="place"
            >
              <small>0{n + 1}</small>
              {s[l]}
              <Arrow angle={-45} />
            </button>
          ))}
        </div>
        <div className="atlas">
          <Globe coords={places[country][2]} />
          <a className="line" href={contact + "?country=" + country}>
            {t("Consultar", "Enquire about")} {places[country][l]}{" "}
            <Arrow angle={-45} />
          </a>
        </div>
        <a className="other line" href={contact + "?country=8"}>
          {t("Meu destino não está na lista", "My destination isn’t listed")}{" "}
          <Arrow angle={-45} />
        </a>
      </section>
      <section id="process" className="paper">
        <div className="kicker">{t("Metodologia", "Our approach")}</div>
        <h2 className="reveal">
          {t("Da visão à", "From vision to")}{" "}
          <em>{t("estratégia.", "strategy.")}</em>
        </h2>
        <div className="steps">
          {t(
            [
              [
                "Diagnóstico",
                "Identificamos objetivos, restrições e prazos do projeto.",
              ],
              [
                "Planejamento",
                "Comparamos alternativas e definimos a sequência das decisões.",
              ],
              [
                "Implementação",
                "Coordenamos a execução com os profissionais habilitados em cada país.",
              ],
              [
                "Acompanhamento",
                "Revisamos o andamento do projeto conforme o escopo contratado.",
              ],
            ],
            [
              [
                "Discovery",
                "We identify objectives, constraints and timelines.",
              ],
              [
                "Planning",
                "We compare alternatives and set the order of decisions.",
              ],
              [
                "Implementation",
                "We coordinate delivery with qualified local professionals.",
              ],
              ["Follow-up", "We review progress under the agreed scope."],
            ],
          ).map(([h, p], n) => (
            <article key={h}>
              <small>0{n + 1}</small>
              <h3>{h}</h3>
              <p>{p}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="insights">
        <div className="kicker">Insights</div>
        <h2 className="reveal">
          {t("Onde começa sua", "Where does your")}
          <br />
          <em>{t("expansão internacional?", "expansion begin?")}</em>
        </h2>
        <p>
          {t(
            "O país em que você pretende morar pode ser diferente daquele onde sua empresa vai operar. Antes de escolher uma jurisdição, mapeie três pontos. Onde estarão os clientes? Quem tomará as decisões? Em quais moedas a empresa vai receber e pagar?",
            "Your home and business may be in different countries. Before choosing a jurisdiction, ask three questions. Where will your clients be? Who will make decisions? Which currencies will you receive and pay in?",
          )}
        </p>
        <a className="pill filled" href={contact}>
          {t("Iniciar uma conversa privada", "Start a private conversation")}
          <Arrow angle={-45} />
        </a>
      </section>
    </main>
  );
}
export function Inner({ lang, slug }) {
  const t = translate(lang),
    l = Number(lang === "en"),
    privacy = slug === "privacy",
    form = useRef(),
    [other, setOther] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    setOther(q.get("country") === "8");
    for (const key of ["country", "area"]) {
      const field = form.current?.elements[key];
      if (
        field &&
        q.has(key) &&
        /^\d{1,2}$/.test(q.get(key)) &&
        Number(q.get(key)) < field.options.length - 1
      )
        field.selectedIndex = Number(q.get(key)) + 1;
    }
  }, []);
  function send(e) {
    e.preventDefault();
    const lines = Array.from(e.currentTarget.elements)
      .filter((el) => el.name && el.value)
      .map(
        (el) => el.labels[0].firstChild.textContent + " — " + el.value.trim(),
      );
    location.assign(
      "https://wa.me/5565999221436?text=" +
        encodeURIComponent(["LP Global Affairs", ...lines].join("\n")),
    );
  }
  return (
    <main id="top" className="inner">
      <div className="kicker">LP Global Affairs</div>
      {slug === "contact" ? (
        <>
          <h1>
            {t("Atendimento", "Private")} <em>{t("privado.", "enquiries.")}</em>
          </h1>
          <form ref={form} onSubmit={send}>
            {[
              [t("Nome completo", "Full name"), "text"],
              ["E-mail", "email"],
              ["WhatsApp", "tel"],
            ].map(([n, type]) => (
              <label key={type}>
                {n}
                <input
                  name={type}
                  type={type}
                  required
                  pattern={type === "text" ? ".*\\S.*" : undefined}
                  maxLength={100}
                />
              </label>
            ))}
            {[
              [
                t("Perfil", "Profile"),
                "profile",
                t(
                  [
                    "Empresário",
                    "Investidor",
                    "Pessoa física",
                    "Família",
                    "Empresa ou instituição",
                  ],
                  [
                    "Business owner",
                    "Investor",
                    "Individual",
                    "Family",
                    "Company or institution",
                  ],
                ),
              ],
              [
                t("Área de interesse", "Practice area"),
                "area",
                [
                  ...services.map((s) => s[0]),
                  t("Consultoria personalizada", "Custom advisory"),
                ],
              ],
              [
                t("Jurisdição", "Jurisdiction"),
                "country",
                [
                  ...places.map((s) => s[l]),
                  t("Outro país", "Another country"),
                  t("Múltiplas jurisdições", "Multiple jurisdictions"),
                  t("A definir", "Undecided"),
                ],
              ],
            ].map(([name, key, items]) => (
              <label key={key}>
                {name}
                <select
                  onChange={(e) => {
                    if (key === "country")
                      setOther(e.currentTarget.selectedIndex === 9);
                  }}
                  name={key}
                  required
                  defaultValue=""
                >
                  <option value="" disabled>
                    {t("Selecione", "Select")}
                  </option>
                  {items.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            ))}
            {other && (
              <label className="wide">
                {t(
                  "Qual país você tem em mente?",
                  "Which country do you have in mind?",
                )}
                <input
                  name="destination"
                  required
                  maxLength={90}
                  pattern=".*\S.*"
                />
              </label>
            )}
            <label className="wide">
              {t("Seus objetivos", "Your goals")}
              <textarea name="message" required maxLength={800} />
            </label>
            <label className="wide">
              <input type="checkbox" required />
              {t("Li a ", "I have read the ")}
              <a href={"/" + lang + "/privacy"} target="_blank">
                {t("política de privacidade", "privacy policy")}
              </a>
              {t(
                " e autorizo o encaminhamento pelo WhatsApp.",
                " and consent to sharing my details via WhatsApp.",
              )}
            </label>
            <small className="wide">
              {t(
                "Confirme o envio no WhatsApp. Não inclua documentos, senhas ou dados bancários.",
                "Confirm sending in WhatsApp. Do not include documents, passwords or banking details.",
              )}
            </small>
            <button className="pill filled">
              {t("Continuar no WhatsApp", "Continue to WhatsApp")}{" "}
              <Arrow angle={-45} />
            </button>
          </form>
        </>
      ) : (
        <>
          <h1>
            {privacy
              ? t("Privacidade", "Privacy")
              : t("Termos de uso", "Terms of use")}
          </h1>
          <p>
            {privacy
              ? t(
                  "O formulário prepara uma mensagem no seu dispositivo e não envia dados automaticamente. Ao confirmar o envio pelo WhatsApp, os dados serão tratados para fins de atendimento pela LP Global Affairs e pelo provedor do aplicativo. Não inclua documentos ou informações financeiras sensíveis. Esta política preliminar deve ser revisada antes da publicação.",
                  "The form prepares a message on your device. Sending requires confirmation in WhatsApp. LP Global Affairs and the app provider process the information for your enquiry. Do not include documents or sensitive financial information. This preliminary policy requires review before publication.",
                )
              : t(
                  "O conteúdo é informativo e não constitui aconselhamento jurídico, tributário ou financeiro regulado. Serviços dependem de contrato, elegibilidade e legislação aplicável. Termos preliminares sujeitos a revisão jurídica.",
                  "Content is informational and does not constitute regulated legal, tax or financial advice. Services depend on contract, eligibility and applicable law. Preliminary terms subject to legal review.",
                )}
          </p>
          <a href={"/" + lang} className="line">
            {t("Início", "Home")}
            <Arrow angle={-45} />
          </a>
        </>
      )}
    </main>
  );
}
