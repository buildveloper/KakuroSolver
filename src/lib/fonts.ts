import { Bricolage_Grotesque, IBM_Plex_Sans } from "next/font/google";

export const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-bricolage",
  display: "swap",
  preload: true,
});

export const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex",
  display: "swap",
  preload: true,
});

export const fontClassNames = `${bricolage.variable} ${plex.variable}`;
