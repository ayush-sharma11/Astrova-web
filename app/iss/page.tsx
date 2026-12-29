import type { Metadata } from "next";
import IssPage from "@/components/iss/IssPage";

export const metadata: Metadata = {
  description: "Live-track the International Space Station on a dark, minimal map.",
};

export default function Page() {
  return <IssPage />;
}
