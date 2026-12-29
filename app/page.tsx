import ApodPage from "@/components/apod/ApodPage";
import { clampApodDate, todayUTC } from "@/lib/dates";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ date?: string }>;
}) {
  const { date } = await searchParams;
  const initialDate = date ? clampApodDate(date) : todayUTC();
  return <ApodPage initialDate={initialDate} />;
}
