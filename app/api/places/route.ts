import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");

  if (!lat || !lon) {
    return NextResponse.json({ error: "Missing lat/lon" }, { status: 400 });
  }

  // Wikipedia GeoSearch: returns pages near coordinates (great for attractions)
  const gsUrl =
    `https://en.wikipedia.org/w/api.php?` +
    new URLSearchParams({
      action: "query",
      list: "geosearch",
      gscoord: `${lat}|${lon}`,
      gsradius: "10000", // 10km
      gslimit: "12",
      format: "json",
      origin: "*",
    }).toString();

  const res = await fetch(gsUrl, { cache: "no-store" });
  if (!res.ok) {
    return NextResponse.json({ error: "Wikipedia geosearch failed" }, { status: 502 });
  }

  const data = await res.json();
  const places = (data?.query?.geosearch ?? []).map((p: any) => ({
    pageid: p.pageid,
    title: p.title,
    dist_m: p.dist,
  }));

  return NextResponse.json({ places });
}
