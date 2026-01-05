import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const destination = searchParams.get("destination") || "";

  if (!destination.trim()) {
    return NextResponse.json({ error: "Missing destination" }, { status: 400 });
  }

  // Nominatim usage policy: include a User-Agent header
  const url =
    `https://nominatim.openstreetmap.org/search?` +
    new URLSearchParams({
      q: destination,
      format: "json",
      limit: "1",
    }).toString();

  const res = await fetch(url, {
    headers: {
      "User-Agent": "HoneycombVacationsDemo/1.0 (demo project)",
      "Accept-Language": "en",
    },
    cache: "no-store",
  });

  if (!res.ok) {
    return NextResponse.json({ error: "Geocode failed" }, { status: 502 });
  }

  const data = await res.json();
  const first = Array.isArray(data) ? data[0] : null;

  if (!first?.lat || !first?.lon) {
    return NextResponse.json({ error: "Destination not found" }, { status: 404 });
  }

  return NextResponse.json({
    destination,
    lat: Number(first.lat),
    lon: Number(first.lon),
    display_name: first.display_name,
  });
}
