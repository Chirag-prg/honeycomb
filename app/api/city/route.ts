import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const destination = searchParams.get("destination") || "";
  if (!destination.trim()) {
    return NextResponse.json({ error: "Missing destination" }, { status: 400 });
  }

  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(destination)}`;
  const res = await fetch(url, { cache: "no-store" });

  if (!res.ok) {
    return NextResponse.json({ error: "City summary fetch failed" }, { status: 502 });
  }

  const data = await res.json();
  return NextResponse.json({
    title: data.title,
    extract: data.extract,
    thumbnail: data.thumbnail?.source ?? null,
  });
}
