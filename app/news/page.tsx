import type { Metadata } from "next";
import NewsPage from "@/components/news/NewsPage";

export const metadata: Metadata = {
  description: "The latest space exploration news, updated throughout the day.",
};

export default function Page() {
  return <NewsPage />;
}
