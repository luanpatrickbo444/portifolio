import { notFound } from "next/navigation";
import { Frame } from "../site";
export default async function Layout({ params, children }) {
  const { lang } = await params;
  if (!["pt", "en"].includes(lang)) notFound();
  return <Frame lang={lang}>{children}</Frame>;
}
