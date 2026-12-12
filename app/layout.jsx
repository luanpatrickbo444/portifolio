import "@fontsource-variable/manrope/index.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./style.css";
import { headers } from "next/headers";
export const metadata = {
  title: "LP Global Affairs | Independent Private Advisory",
  description:
    "Assessoria independente em mobilidade global, estruturação empresarial e estratégia patrimonial.",
};
export default async function Root({ children }) {
  return (
    <html lang={(await headers()).get("x-language") === "en" ? "en" : "pt-BR"}>
      <body>{children}</body>
    </html>
  );
}
