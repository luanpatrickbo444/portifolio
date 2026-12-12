import { notFound } from "next/navigation";
import { Inner } from "../../site";
export default async function Page({ params }) {
  const { slug, lang } = await params;
  if (!["contact", "privacy", "terms"].includes(slug)) notFound();
  return <Inner lang={lang} slug={slug} />;
}
