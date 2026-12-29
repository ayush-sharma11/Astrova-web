import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import NavBar from "@/components/NavBar";
import StarField from "@/components/StarField";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://astrova.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // Deliberately a plain string, not a { default, template } object: every
  // route's metadata omits `title` entirely so the browser tab always just
  // reads "Astrova", never "Page Name · Astrova".
  title: "Astrova",
  description:
    "Track the ISS live in 2D and 3D, explore a textured globe of spaceflight sites and landmarks, browse NASA's Astronomy Picture of the Day, explore the solar system, and read the latest space news.",
  openGraph: {
    title: "Astrova — Space Exploration",
    description:
      "Track the ISS live, browse NASA's Astronomy Picture of the Day, explore the solar system, and read the latest space news.",
    siteName: "Astrova",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${plexSans.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-bg text-text">
        <StarField />
        <NavBar />
        <main className="relative flex-1 pt-16">{children}</main>
      </body>
    </html>
  );
}
