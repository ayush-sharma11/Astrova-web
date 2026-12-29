import { NextResponse } from "next/server";
import type { LaunchEvent } from "@/types";

interface LL2Launch {
  id: string;
  name: string;
  net: string;
  status?: { name?: string };
  launch_service_provider?: { name?: string };
  rocket?: { configuration?: { full_name?: string; name?: string } };
  pad?: { name?: string; location?: { name?: string } };
  mission?: { description?: string } | null;
  image?: { image_url?: string } | null;
}

export async function GET() {
  let res: Response;
  try {
    res = await fetch(
      "https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=8&mode=normal",
      { next: { revalidate: 900 } }
    );
  } catch {
    return NextResponse.json(
      { error: "Could not reach the launch schedule service." },
      { status: 502 }
    );
  }

  if (!res.ok) {
    return NextResponse.json(
      { error: "Launch schedule service is unavailable right now." },
      { status: res.status }
    );
  }

  const body = await res.json();
  const results: LL2Launch[] = body.results ?? [];
  const launches: LaunchEvent[] = results.map((l) => ({
    id: l.id,
    name: l.name,
    net: l.net,
    statusName: l.status?.name ?? "Unknown",
    provider: l.launch_service_provider?.name ?? "Unknown",
    rocketName: l.rocket?.configuration?.full_name ?? l.rocket?.configuration?.name ?? "Unknown rocket",
    padName: l.pad?.name ?? "Unknown pad",
    locationName: l.pad?.location?.name ?? "Unknown location",
    missionDescription: l.mission?.description ?? null,
    image: l.image?.image_url ?? null,
  }));

  return NextResponse.json(launches);
}
