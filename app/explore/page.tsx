import type { Metadata } from "next";
import ExplorePage from "@/components/explore/ExplorePage";

export const metadata: Metadata = {
  description: "An interactive 3D atlas of spaceflight sites and natural landmarks, with a live ISS overlay.",
};

export default function Page() {
  return <ExplorePage />;
}
