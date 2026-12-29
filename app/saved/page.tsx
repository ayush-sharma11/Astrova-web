import type { Metadata } from "next";
import SavedPage from "@/components/saved/SavedPage";

export const metadata: Metadata = {
  description: "Your bookmarked Astronomy Pictures of the Day.",
};

export default function Page() {
  return <SavedPage />;
}
