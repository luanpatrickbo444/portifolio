
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import MobileNav from "./MobileNav";
import "./boutique.css";
import "./global-boutique.css";

export function generateStaticParams() {
  return [{ lang: "pt" }, { lang: "en" }];
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ lang: string }>
}): Promise<Metadata> {
  const { lang } = await params;

  return {
    title: {
      default: "LP Global Affairs | Independent Private Advisory",
      template: "%s | LP Global Affairs"
    },
    description: lang === "en"
      ? "Independent international strategic advisory."
      : "Boutique independente de consultoria estratégica internacional.",
    icons: {
      icon: "/lp-icon.svg"
    }
  };
}

export default async function Layout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params;

  if (!["pt", "en"].includes(lang)) notFound();

  const en = lang === "en";

  return (
    <div className="lp-site" lang={en ? "en" : "pt-BR"}>

      <div className="ab lp-global-header">
        <MobileNav lang={lang} />
      </div>

      {children}

      <footer className="lp-global-footer">
        <div className="lp-footer-main">

          <Link href={`/${lang}`} className="lp-footer-logo">
            LP
            <small>GLOBAL AFFAIRS</small>
          </Link>

          <div className="lp-footer-signature">
            INDEPENDENT PRIVATE ADVISORY
            <span>
              DISCRETION · INTELLIGENCE · GLOBAL PERSPECTIVE
            </span>
          </div>

          <Link
            className="lp-footer-contact"
            href={`/${lang}/contact`}
          >
            {en ? "Private enquiries" : "Contato privado"} ↗
          </Link>

        </div>

        <div className="lp-footer-bottom">

          <span>
            © {new Date().getFullYear()} LP Global Affairs
          </span>

          <div>
            <Link href={`/${lang}/privacy`}>
              {en ? "Privacy" : "Privacidade"}
            </Link>

            <span> · </span>

            <Link href={`/${lang}/terms`}>
              {en ? "Terms" : "Termos"}
            </Link>
          </div>

          <span>
            {en
              ? "Independent advisory. Subject to applicable law."
              : "Consultoria independente. Sujeita à legislação aplicável."}
          </span>

        </div>
      </footer>

    </div>
  );
}
