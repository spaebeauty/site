import type { Metadata } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { getContent } from "@/lib/content";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-jost",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  const title = `${c.brand.name} | Clínica de Estética em Piraquara`;
  const description =
    "Estética facial e corporal em Piraquara, Vila Juliana. Limpeza de pele, peeling, massagem modeladora, drenagem linfática pós-operatório e mais. Agende no WhatsApp!";
  return {
    title: {
      default: title,
      template: `%s | ${c.brand.name}`,
    },
    description,
    keywords: [
      "clínica de estética Piraquara",
      "limpeza de pele Piraquara",
      "drenagem linfática pós-operatório Piraquara",
      "massagem modeladora Piraquara",
      "estética Vila Juliana",
    ],
    openGraph: {
      title,
      description,
      type: "website",
      locale: "pt_BR",
    },
    robots: { index: true, follow: true },
    icons: {
      icon: "/favicon.png",
      apple: "/favicon.png",
    },
  };
}

export default function RootLayout({
  children,
  modal,
}: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${cormorant.variable} ${jost.variable}`}>
      <body>
        {children}
        {modal}
      </body>
    </html>
  );
}
