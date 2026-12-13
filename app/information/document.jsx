import { pages } from "./copy";
export default function DocumentPage({ lang, slug }) {
  const pt = lang === "pt";
  const page = pages[lang][slug];
  return (
    <main id="top" className="inner info-page document-page">
      <a className="back-link" href={"/" + lang}>
        {pt ? "← Voltar à página inicial" : "← Back to home"}
      </a>
      <h1>{page.title}</h1>
      <p>{page.intro}</p>
      <small>
        {pt ? "Atualizado em " : "Updated "}
        <time dateTime="2026-12-13">
          {pt ? "13 de dezembro de 2026" : "13 December 2026"}
        </time>
      </small>
      <div className="document-body">
        <aside aria-label={pt ? "Índice" : "Contents"}>
          <strong>{pt ? "Nesta página" : "On this page"}</strong>
          <ol>
            {page.sections.map(([title], i) => (
              <li key={title}>
                <a href={"#item-" + (i + 1)}>{title}</a>
              </li>
            ))}
          </ol>
        </aside>
        <div>
          {page.sections.map(([title, body], i) => (
            <section key={title} id={"item-" + (i + 1)}>
              <h2>{title}</h2>
              <p>{body}</p>
            </section>
          ))}
        </div>
      </div>
      <p className="info-links">
        <a href={"/" + lang + "/contact"}>
          {pt ? "Falar com a equipe" : "Contact the team"}
        </a>
        <a href={"/" + lang + "/" + (slug === "terms" ? "privacy" : "terms")}>
          {pages[lang][slug === "terms" ? "privacy" : "terms"].title}
        </a>
      </p>
    </main>
  );
}
