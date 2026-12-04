import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { LenisProvider } from "@/components/motion/LenisProvider";
import { Nav } from "@/components/ui/Nav";
import { PullTab } from "@/components/about/PullTab";
import { Cursor } from "@/components/ui/Cursor";
import "./globals.css";

// Self-hosted variable fonts (OFL, see app/fonts) — D-006
const archivo = localFont({
  src: "./fonts/Archivo-Variable.woff2",
  variable: "--font-archivo",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

const caveat = localFont({
  src: "./fonts/Caveat-Variable.woff2",
  variable: "--font-caveat",
  weight: "400 700",
});

const jetbrains = localFont({
  src: "./fonts/JetBrainsMono-Variable.woff2",
  variable: "--font-jetbrains",
  weight: "100 800",
});

export const metadata: Metadata = {
  title: {
    default: "TECHITHON'27 — Atharva University",
    template: "%s · TECHITHON'27",
  },
  description:
    "TECHITHON'27, the technical fest of Atharva University, Mumbai. Events, games, registration and The Archive.",
};

export const viewport: Viewport = {
  themeColor: "#fffbf2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} ${jetbrains.variable} ${caveat.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-paper text-ink">
        <LenisProvider />
        <Nav />
        <PullTab />
        <Cursor />
        {children}
      </body>
    </html>
  );
}
