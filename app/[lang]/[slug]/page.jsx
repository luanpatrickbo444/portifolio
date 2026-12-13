import { notFound } from "next/navigation";
import Contact from "../../information/contact";
import DocumentPage from "../../information/document";
import { pages } from "../../information/copy";

const validRoute = (lang, slug) =>
  ["pt", "en"].includes(lang) && ["contact", "privacy", "terms"].includes(slug);
export async function generateMetadata({ params }) {
  const { lang, slug } = await params;
  if (!validRoute(lang, slug)) return {};
  const title =
    slug === "contact"
      ? lang === "pt"
        ? "Atendimento privado"
        : "Private enquiries"
      : pages[lang][slug].title;
  return { title: title + " | LP Global Affairs" };
}
export default async function Page({ params, searchParams }) {
  const { lang, slug } = await params;
  if (!validRoute(lang, slug)) notFound();
  if (slug === "contact") {
    const { area, country } = await searchParams;
    return <Contact lang={lang} initialArea={area} initialCountry={country} />;
  }
  return <DocumentPage lang={lang} slug={slug} />;
}
