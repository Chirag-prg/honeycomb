"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

type FormState = {
  destination: string;
  startDate: string;
  endDate: string;
  travelers: number;
  budget: number;
  hotelStars: "3" | "4" | "5";
  vibe: "family" | "adventure" | "luxury" | "kids" | "ladies";
};

function PlanInner() {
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
    <main className="min-h-screen bg-[radial-gradient(1200px_circle_at_20%_10%,rgba(56,189,248,0.18),transparent_55%),radial-gradient(900px_circle_at_80%_20%,rgba(167,139,250,0.18),transparent_55%),linear-gradient(to_bottom,rgba(2,6,23,0.92),rgba(2,6,23,0.98))] text-white">
      <header className="mx-auto max-w-3xl px-6 py-8">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm text-white/60">Honeycomb Vacations</div>
            <h1 className="mt-2 text-3xl font-bold">Plan your trip</h1>
            <p className="mt-2 text-white/70">
              Fill this form and we’ll generate package options (demo).
            </p>
          </div>

          <div className="flex gap-2">
            <Link
              href="/"
              className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm font-semibold hover:bg-white/10 transition"
            >
              Home
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-6 pb-16">
        <div className="rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm text-white/80">Destination</label>
              <input
                value={form.destination}
                onChange={(e) => update("destination", e.target.value)}
                placeholder="e.g., Paris"
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-cyan-300/60"
              />
            </div>

            <div>
              <label className="text-sm text-white/80">Trip type</label>
              <select
                value={form.vibe}
                onChange={(e) => update("vibe", e.target.value as FormState["vibe"])}
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-cyan-300/60"
              >
                <option value="family">Family</option>
                <option value="kids">Kids</option>
                <option value="ladies">Ladies</option>
                <option value="adventure">Adventure</option>
                <option value="luxury">Luxury</option>
              </select>
            </div>

            <div>
              <label className="text-sm text-white/80">Start date</label>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => update("startDate", e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-cyan-300/60"
              />
            </div>

            <div>
              <label className="text-sm text-white/80">End date</label>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => update("endDate", e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-cyan-300/60"
              />
            </div>

            <div>
              <label className="text-sm text-white/80">Travelers</label>
              <input
                type="number"
                min={1}
                value={form.travelers}
                onChange={(e) => update("travelers", Number(e.target.value))}
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-cyan-300/60"
              />
            </div>

            <div>
              <label className="text-sm text-white/80">Budget (CAD)</label>
              <input
                type="number"
                min={200}
                step={50}
                value={form.budget}
                onChange={(e) => update("budget", Number(e.target.value))}
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-cyan-300/60"
              />
              <div className="mt-1 text-xs text-white/50">
                Demo budget used to sort packages.
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="text-sm text-white/80">Hotel comfort</label>
              <div className="mt-2 grid grid-cols-3 gap-3">
                {(["3", "4", "5"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => update("hotelStars", s)}
                    className={[
                      "rounded-xl border px-4 py-3 text-sm font-semibold transition",
                      form.hotelStars === s
                        ? "border-cyan-300/60 bg-cyan-300 text-slate-950"
                        : "border-white/10 bg-black/30 text-white hover:bg-white/10",
                    ].join(" ")}
                  >
                    {s}★
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            disabled={!isValid}
            onClick={onSubmit}
            className={[
              "mt-6 w-full rounded-xl px-5 py-3 text-sm font-semibold transition",
              isValid
                ? "bg-white text-slate-950 hover:bg-white/90"
                : "bg-white/20 text-white/50 cursor-not-allowed",
            ].join(" ")}
          >
            Show packages →
          </button>

          {!isValid && (
            <div className="mt-3 text-xs text-white/60">
              Enter destination + valid dates (end date must be after start date).
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

export default function PlanPage() {
  // ✅ Fix for Vercel/Next build: useSearchParams must be inside Suspense
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-950 text-white grid place-items-center">
          <div className="text-sm text-white/70">Loading planner…</div>
        </main>
      }
    >
      <PlanInner />
    </Suspense>
  );
}
