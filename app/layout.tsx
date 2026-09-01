import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Luan Patrick | Sites, Sistemas e Automações",
  description: "Desenvolvimento de sites, sistemas e automações sob medida para advocacias, consultórios, laboratórios e empresas.",
  keywords: ["desenvolvedor", "criação de sites", "sistemas sob medida", "automação", "Next.js", "Mato Grosso"],
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="pt-BR"><body>{children}</body></html>;
}
