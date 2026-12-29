import type { Metadata } from "next";
import SolarPage from "@/components/solar/SolarPage";

export const metadata: Metadata = {
  description: "Browse the 8 planets, compare their sizes, and explore an orbit map of the solar system.",
};

export default function Page() {
  return <SolarPage />;
}
