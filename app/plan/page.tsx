"use client";

import { useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";

type FormState = {
  destination: string;
  startDate: string;
  endDate: string;
  travelers: number;
  budget: number;
  hotelStars: "3" | "4" | "5";
  vibe: "family" | "adventure" | "luxury" | "kids" | "ladies";
};

export default function PlanPage() {
  const sp = useSearchParams();
  const router = useRouter();

  const initialDestination = sp.get("destination") ?? "";

  const [form, setForm] = useState<FormState>({
    destination: initialDestination,
    startDate: "",
    endDate: "",
    travelers: 2,
    budget: 1500,
    hotelStars: "4",
    vibe: "family",
  });

  const isValid = useMemo(() => {
    if (!form.destination.trim()) return false;
    if (!form.startDate || !form.endDate) return false;
    if (new Date(form.endDate) <= new Date(form.startDate)) return false;
    if (form.travelers < 1) return false;
    if (form.budget < 200) return false;
    return true;
  }, [form]);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((p) => ({ ...p, [key]: value }));
  }

  function onSubmit() {
    const q = new URLSearchParams({
      destination: form.destination,
      startDate: form.startDate,
      endDate: form.endDate,
      travelers: String(form.travelers),
      budget: String(form.budget),
      hotelStars: form.hotelStars,
      vibe: form.vibe,
    });
    router.push(`/results?${q.toString()}`);
  }

  return (
    <main className="plan-bg min-h-screen text-white">
      {/* TopNav is global in layout.tsx now */}

      <header className="mx-auto max-w-3xl px-6 pt-12 pb-6">
        <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs text-white/80 backdrop-blur">
          🧭 Trip Planner
        </p>

        <h1 className="mt-4 text-3xl md:text-4xl font-bold">Plan your trip</h1>
        <p className="mt-2 text-white/70">
          Fill this form and we’ll generate package options + live destination info on the results page.
        </p>

        <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-white/70 backdrop-blur">
          Tip: Try <span className="text-white font-semibold">Paris</span>,{" "}
          <span className="text-white font-semibold">Dubai</span>,{" "}
          <span className="text-white font-semibold">Tokyo</span>,{" "}
          <span className="text-white font-semibold">Toronto</span>.
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-6 pb-16">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 md:p-8 shadow-2xl backdrop-blur">
          <div className="grid gap-5 md:grid-cols-2">
            {/* Destination */}
            <div>
              <label className="text-sm text-white/80">Destination</label>
              <input
                value={form.destination}
                onChange={(e) => update("destination", e.target.value)}
                placeholder="e.g., Paris"
                className="mt-2 w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm outline-none focus:border-cyan-300/60"
              />
              <div className="mt-1 text-xs text-white/50">
                City name works best for live info.
              </div>
            </div>

            {/* Trip type */}
            <div>
              <label className="text-sm text-white/80">Trip type</label>
              <select
                value={form.vibe}
                onChange={(e) => update("vibe", e.target.value as FormState["vibe"])}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm outline-none focus:border-cyan-300/60"
              >
                <option value="family">Family</option>
                <option value="kids">Kids</option>
                <option value="ladies">Ladies</option>
                <option value="adventure">Adventure</option>
                <option value="luxury">Luxury</option>
              </select>
              <div className="mt-1 text-xs text-white/50">
                Helps customize the feel of activities.
              </div>
            </div>

            {/* Dates */}
            <div>
              <label className="text-sm text-white/80">Start date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => update("startDate", e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm outline-none focus:border-cyan-300/60"
              />
            </div>

            <div>
              <label className="text-sm text-white/80">End date</label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => update("endDate", e.target.value)}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm outline-none focus:border-cyan-300/60"
              />
            </div>

            {/* Travelers */}
            <div>
              <label className="text-sm text-white/80">Travelers</label>
              <input
                type="number"
                min={1}
                value={form.travelers}
                onChange={(e) => update("travelers", Number(e.target.value))}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm outline-none focus:border-cyan-300/60"
              />
              <div className="mt-1 text-xs text-white/50">
                Used for package estimate.
              </div>
            </div>

            {/* Budget */}
            <div>
              <label className="text-sm text-white/80">Budget (CAD)</label>
              <input
                type="number"
                min={200}
                step={50}
                value={form.budget}
                onChange={(e) => update("budget", Number(e.target.value))}
                className="mt-2 w-full rounded-2xl border border-white/10 bg-black/40 px-4 py-3 text-sm outline-none focus:border-cyan-300/60"
              />
              <div className="mt-1 text-xs text-white/50">
                We’ll show if packages fit your budget.
              </div>
            </div>

            {/* Hotel comfort */}
            <div className="md:col-span-2">
              <label className="text-sm text-white/80">Hotel comfort</label>
              <div className="mt-2 grid grid-cols-3 gap-3">
                {(["3", "4", "5"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => update("hotelStars", s)}
                    className={[
                      "rounded-2xl border px-4 py-3 text-sm font-semibold transition backdrop-blur",
                      form.hotelStars === s
                        ? "border-cyan-300/60 bg-cyan-300 text-slate-950"
                        : "border-white/10 bg-white/5 text-white hover:bg-white/10",
                    ].join(" ")}
                  >
                    {s}★
                    <div className="mt-1 text-[11px] font-medium opacity-80">
                      {s === "3" ? "Budget" : s === "4" ? "Comfort" : "Premium"}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Trust bar */}
          <div className="mt-6 grid gap-3 md:grid-cols-3 text-xs text-white/70">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur">
              ✅ No hidden fees (demo)
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur">
              ✅ Verified partner-ready look
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur">
              ✅ Add bookings later
            </div>
          </div>

          <button
            disabled={!isValid}
            onClick={onSubmit}
            className={[
              "mt-6 w-full rounded-2xl px-5 py-3 text-sm font-semibold transition",
              isValid
                ? "bg-white text-slate-950 hover:bg-white/90"
                : "bg-white/20 text-white/50 cursor-not-allowed",
            ].join(" ")}
          >
            Generate packages →
          </button>

          {!isValid && (
            <div className="mt-3 text-xs text-white/70">
              Fill destination + valid dates (end date must be after start date). Budget must be ≥ 200.
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
