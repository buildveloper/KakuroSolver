import type { Metadata } from "next";
import { Bricolage_Grotesque, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-bricolage",
  display: "swap",
});

const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://kakurosolver.com",
  ),
  title: {
    default: "Kakuro Solver — solve any grid with step-by-step explanations",
    template: "%s | Kakuro Solver",
  },
  description:
    "Free Kakuro solver with step-by-step explanations, combination tables, photo import, and daily puzzles.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}

export const fontVariables = `${bricolage.variable} ${plex.variable}`;
export { bricolage, plex };
