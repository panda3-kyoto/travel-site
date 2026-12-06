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

export default function Sidebar() {
  const [open, setOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [openContinent, setOpenContinent] = useState<string | null>(null);
  const [openCountry, setOpenCountry] = useState<string | null>(null);

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 px-8 py-8 bg-white">
        <button
          onClick={() => setOpen(true)}
          className="flex flex-col gap-1.5 group"
        >
          <span className="block w-5 h-px bg-neutral-900 transition group-hover:opacity-60" />
          <span className="block w-5 h-px bg-neutral-900 transition group-hover:opacity-60" />
          <span className="block w-5 h-px bg-neutral-900 transition group-hover:opacity-60" />
        </button>
      </header>

      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/20"
          onClick={() => setOpen(false)}
        />
      )}

      <div
        className={`fixed top-0 left-0 h-full w-64 bg-white z-50 transform transition-transform duration-300 ease-in-out overflow-y-auto ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="px-8 py-8">
          <button
            onClick={() => setOpen(false)}
            className="flex flex-col gap-1.5 group mb-12"
          >
            <span className="block w-5 h-px bg-neutral-900 transition group-hover:opacity-60" />
            <span className="block w-5 h-px bg-neutral-900 transition group-hover:opacity-60" />
            <span className="block w-5 h-px bg-neutral-900 transition group-hover:opacity-60" />
          </button>

          <nav className="space-y-8">
            <div>
              <Link
                href="/"
                onClick={() => setOpen(false)}
                className="text-sm tracking-[0.12em] uppercase text-neutral-900 transition-all duration-300 hover:font-semibold"
              >
                Home
              </Link>
            </div>
            <div>
  <Link
    href="/explore"
    onClick={() => setOpen(false)}
    className="text-sm tracking-[0.12em] uppercase text-neutral-900 transition-all duration-300 hover:font-semibold"
  >
    Explore
  </Link>
</div>
            <div>
              <div className="flex items-center justify-between">
                <Link
                  href="/world-map"
                  onClick={() => setOpen(false)}
                  className="text-sm tracking-[0.12em] uppercase text-neutral-900 transition-all duration-300 hover:font-semibold"
                >
                  World Map
                </Link>
                <button
                  onClick={() => setMapOpen(!mapOpen)}
                  aria-label="toggle countries"
                  className="px-2 text-neutral-400 font-light hover:text-neutral-900 transition"
                >
                  {mapOpen ? "−" : "+"}
                </button>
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
                                  onClick={() => setOpen(false)}
                                  className="text-sm text-neutral-700 transition-all duration-300 hover:text-neutral-900 hover:font-semibold"
                                >
                                  {country.name}
                                </Link>
                                <button
                                  onClick={() =>
                                    setOpenCountry(openCountry === country.code ? null : country.code)
                                  }
                                  aria-label="toggle cities"
                                  className="px-2 text-neutral-400 font-light hover:text-neutral-900 transition"
                                >
                                  {openCountry === country.code ? "−" : "+"}
                                </button>
                              </div>
                              {openCountry === country.code && (
                                <div className="mt-2 ml-3 space-y-2">
                                  {country.posts.map((post) => (
                                    <Link
                                      key={post.slug}
                                      href={`/posts/${post.slug}`}
                                      onClick={() => setOpen(false)}
                                      className="block text-xs text-neutral-500 hover:text-neutral-900 transition"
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
              <Link
                href="/random"
                onClick={() => setOpen(false)}
                className="text-sm tracking-[0.12em] uppercase text-neutral-900 transition-all duration-300 hover:font-semibold"
              >
                Random
              </Link>
            </div>


            <div>
              <Link
                href="/notes"
                onClick={() => setOpen(false)}
                className="text-sm tracking-[0.12em] uppercase text-neutral-900 transition-all duration-300 hover:font-semibold"
              >
                Notes
              </Link>
            </div>
            <div>
  <Link
    href="/movie"
    onClick={() => setOpen(false)}
    className="text-sm tracking-[0.12em] uppercase text-neutral-900 transition-all duration-300 hover:font-semibold"
  >
    Movie
  </Link>
</div>

<div>
  <Link
    href="/music"
    onClick={() => setOpen(false)}
    className="text-sm tracking-[0.12em] uppercase text-neutral-900 transition-all duration-300 hover:font-semibold"
  >
    Music
  </Link>
</div>

<div>
  <Link
    href="/book"
    onClick={() => setOpen(false)}
    className="text-sm tracking-[0.12em] uppercase text-neutral-900 transition-all duration-300 hover:font-semibold"
  >
    Book
  </Link>
</div>

            <div>
              <Link
                href="/about"
                onClick={() => setOpen(false)}
                className="text-sm tracking-[0.12em] uppercase text-neutral-900 transition-all duration-300 hover:font-semibold"
              >
                About
              </Link>
            </div>

          </nav>
        </div>
      </div>
    </>
  );
}