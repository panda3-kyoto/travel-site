"use client";

import Link from "next/link";
import { useState } from "react";
import { posts } from "../data/posts";

const continentOf: Record<string, string> = {
  IN: "Asia", TH: "Asia", VN: "Asia", UZ: "Asia", TJ: "Asia", TR: "Asia",
  TW: "Asia", KH: "Asia", MY: "Asia", JP: "Asia", KR: "Asia",
  HR: "Europe", BA: "Europe", ME: "Europe", AL: "Europe", MK: "Europe", XK: "Europe",
};

const countries = Object.values(
  posts.reduce((acc, p) => {
    (acc[p.countryCode] ??= { code: p.countryCode, name: p.country, posts: [] as typeof posts }).posts.push(p);
    return acc;
  }, {} as Record<string, { code: string; name: string; posts: typeof posts }>)
);

const continents = ["Asia", "Europe", "Other"]
  .map((name) => ({
    name,
    countries: countries
      .filter((c) => (continentOf[c.code] ?? "Other") === name)
      .sort((a, b) => a.name.localeCompare(b.name)),
  }))
  .filter((c) => c.countries.length > 0);

const linkCls =
  "text-sm tracking-[0.12em] uppercase text-neutral-900 transition-all duration-300 hover:font-semibold";
const subLinkCls =
  "text-xs tracking-[0.12em] uppercase text-neutral-600 transition-all duration-300 hover:text-neutral-900 hover:font-semibold";

function Toggle({ open, onClick, label }: { open: boolean; onClick: () => void; label: string }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className="px-2 text-neutral-400 font-light hover:text-neutral-900 transition"
    >
      {open ? "−" : "+"}
    </button>
  );
}

export default function Sidebar() {
  const [open, setOpen] = useState(false);
  const [travelOpen, setTravelOpen] = useState(false);
  const [dailyOpen, setDailyOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [openContinent, setOpenContinent] = useState<string | null>(null);
  const [openCountry, setOpenCountry] = useState<string | null>(null);
  const close = () => setOpen(false);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 px-8 py-8 bg-white">
        <button onClick={() => setOpen(true)} className="flex flex-col gap-1.5 group">
          <span className="block w-5 h-px bg-neutral-900 transition group-hover:opacity-60" />
          <span className="block w-5 h-px bg-neutral-900 transition group-hover:opacity-60" />
          <span className="block w-5 h-px bg-neutral-900 transition group-hover:opacity-60" />
        </button>
      </header>

      {open && <div className="fixed inset-0 z-40 bg-black/20" onClick={close} />}

      <div
        className={`fixed top-0 left-0 h-full w-64 bg-white z-50 transform transition-transform duration-300 ease-in-out overflow-y-auto ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="px-8 py-8">
          <button onClick={close} className="flex flex-col gap-1.5 group mb-12">
            <span className="block w-5 h-px bg-neutral-900 transition group-hover:opacity-60" />
            <span className="block w-5 h-px bg-neutral-900 transition group-hover:opacity-60" />
            <span className="block w-5 h-px bg-neutral-900 transition group-hover:opacity-60" />
          </button>

          <nav className="space-y-8">
            {/* TRAVEL */}
            <div>
              <div className="flex items-center justify-between">
                <button onClick={() => setTravelOpen(!travelOpen)} className={linkCls}>
                  Travel
                </button>
                <Toggle open={travelOpen} onClick={() => setTravelOpen(!travelOpen)} label="toggle travel" />
              </div>

              {travelOpen && (
                <div className="mt-5 ml-3 space-y-4">
                  <div>
                    <Link href="/" onClick={close} className={subLinkCls}>Home</Link>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <Link href="/world-map" onClick={close} className={subLinkCls}>
                        World Map
                      </Link>
                      <Toggle open={mapOpen} onClick={() => setMapOpen(!mapOpen)} label="toggle countries" />
                    </div>

                    {mapOpen && (
                      <div className="mt-4 ml-3 space-y-3">
                        {continents.map((continent) => (
                          <div key={continent.name}>
                            <button
                              onClick={() =>
                                setOpenContinent(openContinent === continent.name ? null : continent.name)
                              }
                              className="flex w-full items-center justify-between text-xs tracking-[0.12em] uppercase text-neutral-400 hover:text-neutral-900 transition"
                            >
                              <span>{continent.name}</span>
                              <span>{openContinent === continent.name ? "−" : "+"}</span>
                            </button>

                            {openContinent === continent.name && (
                              <div className="mt-2 ml-3 space-y-2">
                                {continent.countries.map((country) => (
                                  <div key={country.code}>
                                    <div className="flex items-center justify-between">
                                      <Link
                                        href={`/country/${country.code.toLowerCase()}`}
                                        onClick={close}
                                        className="text-sm text-neutral-700 transition-all duration-300 hover:text-neutral-900 hover:font-semibold"
                                      >
                                        {country.name}
                                      </Link>
                                      <Toggle
                                        open={openCountry === country.code}
                                        onClick={() =>
                                          setOpenCountry(openCountry === country.code ? null : country.code)
                                        }
                                        label="toggle cities"
                                      />
                                    </div>
                                    {openCountry === country.code && (
                                      <div className="mt-2 ml-3 space-y-2">
                                        {country.posts.map((post) => (
                                          <Link
                                            key={post.slug}
                                            href={`/posts/${post.slug}`}
                                            onClick={close}
                                            className="block text-xs text-neutral-500 transition-all duration-300 hover:text-neutral-900 hover:font-semibold"
                                          >
                                            {post.title}
                                          </Link>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <Link href="/random" onClick={close} className={subLinkCls}>Random</Link>
                  </div>
                  <div>
                    <Link href="/explore" onClick={close} className={subLinkCls}>Explore</Link>
                  </div>
                </div>
              )}
            </div>

            {/* DAILY */}
            <div>
              <div className="flex items-center justify-between">
                <button onClick={() => setDailyOpen(!dailyOpen)} className={linkCls}>
                  Daily
                </button>
                <Toggle open={dailyOpen} onClick={() => setDailyOpen(!dailyOpen)} label="toggle daily" />
              </div>

              {dailyOpen && (
                <div className="mt-5 ml-3 space-y-4">
                  <div><Link href="/notes" onClick={close} className={subLinkCls}>Notes</Link></div>
                  <div><Link href="/movie" onClick={close} className={subLinkCls}>Movie</Link></div>
                  <div><Link href="/music" onClick={close} className={subLinkCls}>Music</Link></div>
                  <div><Link href="/book" onClick={close} className={subLinkCls}>Book</Link></div>
                </div>
              )}
            </div>

            {/* ABOUT */}
            <div>
              <Link href="/about" onClick={close} className={linkCls}>About</Link>
            </div>
          </nav>
        </div>
      </div>
    </>
  );
}