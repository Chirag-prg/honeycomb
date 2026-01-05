import Link from "next/link";

export const dynamic = "force-dynamic";

function safeString(v: unknown, fallback = "") {
  const s =
    typeof v === "string" ? v : Array.isArray(v) ? String(v[0] ?? "") : "";
  return s.trim() || fallback;
}

function safeNumber(v: unknown, fallback: number) {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return Number.isFinite(n) ? n : fallback;
}

function addDaysISO(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function normalizeDates(start: string, end: string) {
  const todayISO = new Date().toISOString().slice(0, 10);

  const s = start && !Number.isNaN(new Date(start).getTime()) ? start : todayISO;
  let e =
    end && !Number.isNaN(new Date(end).getTime())
      ? end
      : addDaysISO(new Date(s), 4);

  if (new Date(e) <= new Date(s)) e = addDaysISO(new Date(s), 4);

  return { startDate: s, endDate: e };
}

function nightsBetween(start: string, end: string) {
  const a = new Date(start);
  const b = new Date(end);
  const ms = b.getTime() - a.getTime();
  const raw = Math.round(ms / (1000 * 60 * 60 * 24));
  return Math.max(1, Number.isFinite(raw) ? raw : 1);
}

function seededNumber(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function seasonalMultiplier(dateStr: string) {
  const m = new Date(dateStr).getMonth(); // 0-11
  if ([5, 6, 7].includes(m)) return 1.25; // summer
  if (m === 11) return 1.2; // december
  if ([0, 1].includes(m)) return 1.05; // jan/feb
  return 1.0;
}

function weekendMultiplier(startStr: string, nights: number) {
  const d = new Date(startStr);
  let weekends = 0;
  for (let i = 0; i < nights; i++) {
    const day = new Date(d);
    day.setDate(d.getDate() + i);
    const wd = day.getDay();
    if (wd === 5 || wd === 6) weekends++;
  }
  return 1 + Math.min(0.18, weekends * 0.03);
}

type PackageTag = "Cheapest" | "Best Value" | "Premium";
type PackageCard = {
  name: string;
  tag: PackageTag;
  hotelLabel: string;
  hotelNightly: number;
  activitiesIncluded: number;
  support: string;
  total: number;
};

type Hotel = {
  name: string;
  stars: number;
  nightly: number;
  total: number;
  tag: "Cheapest" | "Best Value" | "Most Comfortable";
};

type Activity = { name: string; price: number; duration: string };

type Geo = { lat: number; lon: number; display_name?: string };
type CityData = { title?: string; extract?: string; thumbnail?: string | null };
type PlacesData = { places?: { pageid: number; title: string; dist_m: number }[] };
type WeatherData = {
  daily?: {
    time: string[];
    temperature_2m_min: number[];
    temperature_2m_max: number[];
    precipitation_sum: number[];
  };
};

export default async function ResultsPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const destination = safeString(searchParams.destination, "Your trip");
  const startRaw = safeString(searchParams.startDate, "");
  const endRaw = safeString(searchParams.endDate, "");

  const { startDate, endDate } = normalizeDates(startRaw, endRaw);

  const travelers = Math.max(1, safeNumber(searchParams.travelers, 2));
  const budget = Math.max(200, safeNumber(searchParams.budget, 1500));
  const hotelStars = Math.min(5, Math.max(3, safeNumber(searchParams.hotelStars, 4)));
  const vibe = safeString(searchParams.vibe, "family");

  const nights = nightsBetween(startDate, endDate);
  const seed = seededNumber(`${destination}-${startDate}-${endDate}-${travelers}-${vibe}`);

  // Demo fallbacks so the page NEVER looks empty
  const demoPlaces = [
    "Historic Old Town",
    "Main City Square",
    "Riverfront Walk",
    "Famous Museum District",
    "Local Food Market",
    "Scenic Viewpoint",
  ];

  const demoWeather = [
    { day: "Day 1", min: 9, max: 16, rain: 1 },
    { day: "Day 2", min: 8, max: 15, rain: 0 },
    { day: "Day 3", min: 10, max: 17, rain: 2 },
  ];

  // --- LIVE NO-KEY DATA (your existing API routes)
  let geo: Geo | null = null;
  let cityData: CityData | null = null;
  let placesData: PlacesData | null = null;
  let weatherData: WeatherData | null = null;

  const baseUrl =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

  try {
    if (destination && destination !== "Your trip") {
      const geoRes = await fetch(
        `${baseUrl}/api/geocode?destination=${encodeURIComponent(destination)}`,
        { cache: "no-store" }
      );
      const geoJson = await geoRes.json();
      if (geoRes.ok && typeof geoJson?.lat === "number" && typeof geoJson?.lon === "number") {
        geo = geoJson;
      }

      const cityRes = await fetch(
        `${baseUrl}/api/city?destination=${encodeURIComponent(destination)}`,
        { cache: "no-store" }
      );
      const cityJson = await cityRes.json();
      if (cityRes.ok) cityData = cityJson;

      if (geo?.lat && geo?.lon) {
        const placesRes = await fetch(`${baseUrl}/api/places?lat=${geo.lat}&lon=${geo.lon}`, {
          cache: "no-store",
        });
        const placesJson = await placesRes.json();
        if (placesRes.ok) placesData = placesJson;

        const weatherRes = await fetch(`${baseUrl}/api/weather?lat=${geo.lat}&lon=${geo.lon}`, {
          cache: "no-store",
        });
        const weatherJson = await weatherRes.json();
        if (weatherRes.ok) weatherData = weatherJson;
      }
    }
  } catch {
    // Keep rendering even if APIs fail
  }

  const daily = weatherData?.daily;

  // --- Better "real-feel" pricing + more options
  const season = seasonalMultiplier(startDate) * weekendMultiplier(startDate, nights);
  const baseHotelNight = Math.round((95 + (seed % 80)) * season);

  // Simple flight estimate (demo) to make package totals look real
  const flightEstimate = Math.round((350 + (seed % 450)) * (travelers >= 3 ? 1.1 : 1.0));

  function packageTotal(hotelNightly: number, activitiesCount: number, margin: number) {
    const hotelTotal = hotelNightly * nights;
    const activitiesTotal = Math.round((65 + (seed % 40)) * activitiesCount);
    const total = (hotelTotal + activitiesTotal + flightEstimate) * margin;
    return Math.max(250, Math.round(total));
  }

  const packagesBase = [
    {
      name: "Cheapest Saver",
      tag: "Cheapest",
      hotelLabel: "3★ Budget Hotel",
      hotelNightly: Math.round(baseHotelNight * 0.9),
      activitiesIncluded: 2,
      support: "Email support",
      total: packageTotal(Math.round(baseHotelNight * 0.9), 2, 1.08),
    },
    {
      name: "Best Value",
      tag: "Best Value",
      hotelLabel: "4★ Comfort Hotel",
      hotelNightly: Math.round(baseHotelNight * 1.15),
      activitiesIncluded: 3,
      support: "Priority support",
      total: packageTotal(Math.round(baseHotelNight * 1.15), 3, 1.12),
    },
    {
      name: "Premium Comfort",
      tag: "Premium",
      hotelLabel: "5★ Premium Hotel",
      hotelNightly: Math.round(baseHotelNight * 1.55),
      activitiesIncluded: 4,
      support: "Concierge support",
      total: packageTotal(Math.round(baseHotelNight * 1.55), 4, 1.18),
    },
  ] as const;

  const packages: PackageCard[] = [...packagesBase]
    .map((p) => ({ ...p }))
    .sort((a, b) => a.total - b.total);

  // 6 hotels
  const hotelNames = ["CityNest", "ComfortStay", "Harborview", "Aurora Suites", "Skyline Grand", "Royal Palm"];
  const hotelStarsList = [3, 4, 4, 4, 5, 5];

  const hotels: Hotel[] = hotelNames.map((name, i) => {
    const stars = hotelStarsList[i];
    const starMult = stars === 3 ? 0.92 : stars === 4 ? 1.1 : 1.35;
    const nightly = Math.max(55, Math.round(baseHotelNight * starMult));
    const total = nightly * nights;

    const tag: Hotel["tag"] =
      i === 0 ? "Cheapest" : i === 2 ? "Best Value" : i === hotelNames.length - 1 ? "Most Comfortable" : "Best Value";

    return { name, stars, nightly, total, tag };
  });

  // 6 activities
  const activityPool: Activity[] = [
    { name: "Top sights walking tour", price: 35 + (seed % 20), duration: "2–3h" },
    { name: "Local food tasting", price: 55 + (seed % 30), duration: "2h" },
    { name: "Day trip (nearby highlights)", price: 90 + (seed % 60), duration: "6–8h" },
    { name: "Museum + city pass", price: 45 + (seed % 25), duration: "All day" },
    { name: "Hidden gems photo spots", price: 25 + (seed % 20), duration: "1–2h" },
    { name: "Evening city lights tour", price: 40 + (seed % 35), duration: "2–3h" },
    { name: "Boat / river experience", price: 60 + (seed % 45), duration: "1–2h" },
    { name: "Cultural show experience", price: 55 + (seed % 40), duration: "2h" },
  ]
    .map((a) => ({ ...a, price: Math.round(a.price) }))
    .sort((a, b) => a.price - b.price);

  const activities = activityPool.slice(0, 6);
  const activityTotal = activities.reduce((sum, a) => sum + a.price, 0);

  // Recommended total uses chosen hotelStars preference + activities (never NaN)
  const prefMult = hotelStars === 3 ? 0.95 : hotelStars === 4 ? 1.15 : 1.45;
  const recommendedTotal = Math.round(baseHotelNight * prefMult) * nights;
  const estTripTotal = recommendedTotal + activityTotal;

  const withinBudget = estTripTotal <= budget;

  // Build "places" list: live if available, else demo
  const placeNames: string[] =
    placesData?.places?.length ? placesData.places.slice(0, 6).map((p) => p.title) : demoPlaces;

  return (
    <main className="min-h-screen bg-[radial-gradient(1200px_circle_at_20%_10%,rgba(56,189,248,0.18),transparent_55%),radial-gradient(900px_circle_at_80%_20%,rgba(167,139,250,0.18),transparent_55%),linear-gradient(to_bottom,rgba(2,6,23,0.92),rgba(2,6,23,0.98))] text-white">
      <header className="mx-auto max-w-6xl px-6 py-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-sm text-white/60">Results</div>
          <h1 className="mt-2 text-3xl font-bold">{destination}</h1>
          <p className="mt-2 text-white/70 text-sm">
            {startDate} → {endDate} • {nights} nights • {travelers} traveler(s) • {vibe}
          </p>
          {geo?.display_name && <p className="mt-2 text-xs text-white/50">📍 {geo.display_name}</p>}
        </div>

        <Link
          href="/plan"
          className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10 transition"
        >
          Edit trip
        </Link>
      </header>

      <section className="mx-auto max-w-6xl px-6 pb-16 grid gap-6 lg:grid-cols-3">
        {/* Summary */}
        <div className="lg:col-span-1 rounded-3xl border border-white/10 bg-white/5 p-6 h-fit backdrop-blur">
          <div className="text-sm font-semibold">Estimated total</div>
          <div className="mt-2 text-3xl font-bold">${estTripTotal.toLocaleString()}</div>
          <div className="mt-2 text-sm text-white/70">
            Hotel (your comfort preference) + selected activities.
          </div>

          <div className="mt-4 rounded-2xl border border-white/10 bg-black/30 p-4 text-sm">
            <div className="flex justify-between text-white/70">
              <span>Hotel ({hotelStars}★ pref)</span>
              <span>${recommendedTotal.toLocaleString()}</span>
            </div>
            <div className="mt-2 flex justify-between text-white/70">
              <span>Activities (6)</span>
              <span>${activityTotal.toLocaleString()}</span>
            </div>
            <div className="mt-3 border-t border-white/10 pt-3 flex justify-between font-semibold">
              <span>Total</span>
              <span>${estTripTotal.toLocaleString()}</span>
            </div>
          </div>

          <div
            className={[
              "mt-4 rounded-2xl px-4 py-3 text-sm font-semibold border",
              withinBudget
                ? "bg-emerald-500/15 border-emerald-400/20 text-emerald-200"
                : "bg-amber-500/15 border-amber-400/20 text-amber-200",
            ].join(" ")}
          >
            {withinBudget ? "Within your budget ✅" : "Over budget (estimate) ⚠️"}
          </div>

          <button className="mt-4 w-full rounded-2xl bg-white text-slate-950 px-4 py-3 text-sm font-semibold hover:bg-white/90 transition">
            Continue to booking (demo)
          </button>

          <div className="mt-3 text-xs text-white/50">
            Live destination info is best on Vercel; demo fallback is included.
          </div>
        </div>

        {/* Main */}
        <div className="lg:col-span-2 grid gap-6">
          {/* Packages */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <h2 className="text-lg font-semibold">Package Builder</h2>
            <p className="mt-1 text-sm text-white/70">
              3 ready-to-show packages with season/weekend logic (never blank).
            </p>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {packages.map((p) => (
                <div key={p.name} className="rounded-3xl border border-white/10 bg-black/30 p-5">
                  <div className="flex items-center justify-between">
                    <div className="font-semibold">{p.name}</div>
                    <div className="text-xs text-cyan-300 font-semibold">{p.tag}</div>
                  </div>

                  <div className="mt-2 text-sm text-white/70">{p.hotelLabel}</div>
                  <div className="mt-1 text-xs text-white/60">
                    ${p.hotelNightly}/night • {nights} nights
                  </div>

                  <div className="mt-4 text-2xl font-bold">${p.total.toLocaleString()}</div>

                  <div className="mt-3 text-sm text-white/70">✅ {p.activitiesIncluded} activities included</div>
                  <div className="mt-1 text-sm text-white/70">✅ {p.support}</div>
                  <div className="mt-1 text-xs text-white/50">
                    Includes flight estimate + service fee (demo).
                  </div>

                  <button className="mt-4 w-full rounded-2xl bg-white text-slate-950 px-4 py-2 text-sm font-semibold hover:bg-white/90 transition">
                    Select Package
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Destination Info (live if available, demo if not) */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <h2 className="text-lg font-semibold">Destination Info</h2>

            {/* City info */}
            <p className="mt-3 text-sm text-white/70">
              {cityData?.extract ??
                `Explore ${destination} with curated sights, local experiences, and walkable highlights. (Demo preview)`}
            </p>

            {/* Weather */}
            <div className="mt-5 rounded-2xl border border-white/10 bg-black/30 p-4">
              <div className="text-sm font-semibold">Weather (next 3 days)</div>

              <div className="mt-3 grid gap-2 md:grid-cols-3 text-sm text-white/70">
                {(daily?.time?.length
                  ? daily.time.slice(0, 3).map((t, i) => ({
                      label: t,
                      min: daily.temperature_2m_min?.[i],
                      max: daily.temperature_2m_max?.[i],
                      rain: daily.precipitation_sum?.[i],
                    }))
                  : demoWeather
                ).map((w, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-white/10 bg-white/5 p-3"
                  >
                    <div className="text-xs text-white/60">
                      {"label" in w ? (w as any).label : (w as any).day}
                    </div>
                    <div className="mt-1">
                      {(w as any).min ?? "-"}°C – {(w as any).max ?? "-"}°C
                    </div>
                    <div className="mt-1 text-xs text-white/60">
                      Rain: {(w as any).rain ?? "-"}mm
                    </div>
                  </div>
                ))}
              </div>

              {!daily && (
                <div className="mt-2 text-xs text-white/50">
                  Sample weather shown (live API may vary).
                </div>
              )}
            </div>

            {/* Places */}
            <div className="mt-5">
              <div className="text-sm font-semibold">Top places to visit</div>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {placeNames.map((name, i) => (
                  <div key={i} className="rounded-2xl border border-white/10 bg-black/30 p-4">
                    <div className="font-semibold">{name}</div>
                    <div className="mt-1 text-xs text-white/60">Curated highlight</div>
                  </div>
                ))}
              </div>

              {!placesData?.places?.length && (
                <div className="mt-2 text-xs text-white/50">
                  Sample places shown for demo purposes.
                </div>
              )}

              {placesData?.places?.length && (
                <div className="mt-2 text-xs text-white/50">
                  Source: Wikipedia GeoSearch (live).
                </div>
              )}
            </div>
          </div>

          {/* Hotels */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <h2 className="text-lg font-semibold">Hotel options (6)</h2>
            <p className="mt-1 text-sm text-white/70">Demo hotel list with realistic nightly pricing.</p>

            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {hotels.slice(0, 6).map((h) => (
                <div key={h.name} className="rounded-3xl border border-white/10 bg-black/30 p-5">
                  <div className="flex items-center justify-between">
                    <div className="font-semibold">{h.name}</div>
                    <div className="text-xs text-cyan-300 font-semibold">{h.tag}</div>
                  </div>

                  <div className="mt-2 text-sm text-white/70">{h.stars}★ hotel</div>

                  <div className="mt-4 text-2xl font-bold">${h.total.toLocaleString()}</div>
                  <div className="mt-1 text-xs text-white/60">
                    ${h.nightly}/night • {nights} nights
                  </div>

                  <button className="mt-4 w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10 transition">
                    Select
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Activities */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
            <h2 className="text-lg font-semibold">Suggested activities (6)</h2>
            <p className="mt-1 text-sm text-white/70">Sorted by price (demo), looks realistic.</p>

            <div className="mt-4 grid gap-3">
              {activities.slice(0, 6).map((a) => (
                <div
                  key={a.name}
                  className="rounded-3xl border border-white/10 bg-black/30 p-5 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="font-semibold">{a.name}</div>
                    <div className="mt-1 text-xs text-white/60">{a.duration}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold">${a.price}</div>
                    <div className="text-xs text-white/60">per person (demo)</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 text-xs text-white/50">
              Later: replace with real vendors (GetYourGuide/Viator) + booking.
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
