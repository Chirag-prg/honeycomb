"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

type Slide = {
  name: string;
  tagline: string;
  image: string;
};

const slides: Slide[] = [
  { name: "Paris", tagline: "Museums • Cafés • Day trips", image: "/hero/1.jpg" },
  { name: "Dubai", tagline: "Luxury • Shopping • Desert", image: "/hero/2.jpg" },
  { name: "Tokyo", tagline: "Food • Culture • Neon nights", image: "/hero/3.jpg" },
  { name: "Istanbul", tagline: "History • Bazaars • Views", image: "/hero/4.jpg" },
  { name: "Toronto", tagline: "City life • Food • Lakeside", image: "/hero/5.jpg" },
];

export default function Home() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const total = slides.length;
  const activeSlide = useMemo(() => slides[active], [active]);

  const intervalRef = useRef<number | null>(null);
  const resumeTimeoutRef = useRef<number | null>(null);

  // autoplay
  useEffect(() => {
    if (paused) return;

    intervalRef.current = window.setInterval(() => {
      setActive((p) => (p + 1) % total);
    }, 3500);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [paused, total]);

  // resume autoplay after 40s
  function pauseWithAutoResume() {
    setPaused(true);

    if (resumeTimeoutRef.current) {
      clearTimeout(resumeTimeoutRef.current);
    }

    resumeTimeoutRef.current = window.setTimeout(() => {
      setPaused(false);
    }, 40000);
  }

  function goTo(i: number) {
    setActive(i);
    pauseWithAutoResume();
  }

  return (
    <main className="min-h-screen text-white relative overflow-hidden">
      {/* Background slideshow */}
      <div className="absolute inset-0">
        {slides.map((s, i) => (
          <div
            key={s.image}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              i === active ? "opacity-100" : "opacity-0"
            }`}
            style={{
              backgroundImage: `url(${s.image})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />
        ))}

        {/* Dark overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-black/90" />

        {/* Glow */}
        <div className="absolute inset-0 bg-[radial-gradient(1000px_circle_at_20%_10%,rgba(56,189,248,0.18),transparent_55%),radial-gradient(900px_circle_at_80%_20%,rgba(167,139,250,0.18),transparent_55%)]" />
      </div>

      {/* Content */}
      <section className="relative mx-auto max-w-6xl px-6 pt-14 pb-12">
        <div className="grid gap-10 md:grid-cols-2 md:items-center">
          {/* LEFT */}
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs backdrop-blur">
              ✨ Build-your-package travel planner
            </p>

            <h1 className="mt-4 text-4xl md:text-5xl font-bold leading-tight">
              Plan your trip, compare{" "}
              <span className="text-cyan-300">realistic packages</span>, and pick
              what fits you.
            </h1>

            <p className="mt-4 text-white/70 text-lg">
              Hotels, activities, weather and places — all in one modern demo.
            </p>

            <div className="mt-6">
              <Link
                href="/plan"
                className="rounded-2xl bg-white text-slate-950 px-6 py-3 text-sm font-semibold hover:bg-white/90 transition"
              >
                Start Planning
              </Link>
            </div>

            {/* Slide info + dots */}
            <div className="mt-8 rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur">
              <div className="text-xs text-white/60">Featured destination</div>
              <div className="mt-1 text-xl font-semibold">{activeSlide.name}</div>
              <div className="mt-1 text-sm text-white/70">
                {activeSlide.tagline}
              </div>

              <div className="mt-4 flex items-center gap-2">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goTo(i)}
                    className={`h-2.5 w-2.5 rounded-full transition ${
                      i === active
                        ? "bg-white"
                        : "bg-white/40 hover:bg-white/70"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div className="rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur">
            <div className="text-sm font-semibold">Quick demo preview</div>
            <p className="mt-2 text-sm text-white/70">
              Enter destination + dates and get a full package instantly.
            </p>

            <div className="mt-6">
              <Link
                href="/plan"
                className="block text-center rounded-2xl bg-cyan-300 text-slate-950 px-4 py-3 text-sm font-semibold hover:bg-cyan-200 transition"
              >
                Plan a Trip →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
