"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { posts } from "../../data/posts";
import { ComposableMap, Geographies, Geography, Marker, ZoomableGroup } from "react-simple-maps";

const countryPosts = posts.reduce((acc, post) => {
  if (!acc[post.countryCode]) {
    acc[post.countryCode] = { name: post.country, code: post.countryCode, posts: [] };
  }
  acc[post.countryCode].posts.push(post);
  return acc;
}, {} as Record<string, { name: string; code: string; posts: typeof posts }>);

const visitedCodes = Object.keys(countryPosts);

const GEO_URL = "/world-110m.json";

const countryCodeToNumeric: Record<string, string> = {
  IN: "356", TH: "764", VN: "704", UZ: "860", TJ: "762",
  TR: "792", TW: "158", KH: "116", MY: "458", JP: "392",
  HR: "191", BA: "070", KR: "410", ME: "499", AL: "008", MK: "807",
};

const numericToCode: Record<string, string> = Object.fromEntries(
  Object.entries(countryCodeToNumeric).map(([k, v]) => [v, k])
);

type CountryCenter = {
  center: [number, number];
  zoom: number;
};

const countryCenters: Record<string, CountryCenter> = {
  IN: { center: [78, 22], zoom: 4 },
  TH: { center: [101, 15], zoom: 6 },
  VN: { center: [106, 16], zoom: 5 },
  UZ: { center: [63, 41], zoom: 6 },
  TJ: { center: [71, 39], zoom: 8 },
  TR: { center: [35, 39], zoom: 5 },
  TW: { center: [121, 24], zoom: 10 },
  KH: { center: [105, 12], zoom: 8 },
  MY: { center: [110, 4], zoom: 6 },
  JP: { center: [136, 36], zoom: 5 },
  HR: { center: [16, 45], zoom: 8 },
  BA: { center: [17.8, 44], zoom: 10 },
  KR: { center: [127.8, 36.3], zoom: 8 },
  ME: { center: [19.3, 42.8], zoom: 16 },
  AL: { center: [20, 41], zoom: 12 },
  MK: { center: [21.7, 41.6], zoom: 14 },
  XK: { center: [20.9, 42.6], zoom: 18 },
};

const continentOf: Record<string, string> = {
  IN: "Asia", TH: "Asia", VN: "Asia", UZ: "Asia", TJ: "Asia", TR: "Asia",
  TW: "Asia", KH: "Asia", MY: "Asia", JP: "Asia", KR: "Asia",
  HR: "Europe", BA: "Europe", ME: "Europe", AL: "Europe", MK: "Europe", XK: "Europe",
};
const continentOrder = ["Asia", "Europe", "Other"];

const continents = continentOrder
  .map((name) => ({
    name,
    countries: Object.entries(countryPosts)
      .filter(([code]) => (continentOf[code] ?? "Other") === name)
      .sort(([, a], [, b]) => a.name.localeCompare(b.name))
      .map(([, data]) => data),
  }))
  .filter((c) => c.countries.length > 0);

// 地図の下に出す、都市のカルーセル（写真つき・下にドット）
function CityCarousel({
  posts: list,
  onHover,
}: {
  posts: typeof posts;
  onHover: (slug: string | null) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);

  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    const mid = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    Array.from(el.children).forEach((c, i) => {
      const h = c as HTMLElement;
      const d = Math.abs(h.offsetLeft + h.offsetWidth / 2 - mid);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    setIdx(best);
  };

  const goTo = (i: number) => {
    const el = ref.current;
    const target = el?.children[Math.max(0, Math.min(list.length - 1, i))] as HTMLElement | undefined;
    target?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  };

  const many = list.length > 1;

  return (
    <div className="relative mt-5">
      <div
        ref={ref}
        onScroll={onScroll}
        className="relative flex snap-x snap-mandatory gap-3 overflow-x-auto px-[calc(50%-31vw)] pb-1 md:px-[calc(50%-8rem)]"
        style={{ scrollbarWidth: "none" }}
      >
        {list.map((post) => (
          <Link
            key={post.slug}
            href={`/posts/${post.slug}`}
            onMouseEnter={() => onHover(post.slug)}
            onMouseLeave={() => onHover(null)}
            className="group relative block aspect-[3/2] w-[62vw] flex-none snap-center overflow-hidden md:w-64"
          >
            <img
              src={post.cover}
              alt={post.title}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-white/50 transition-all duration-500 group-hover:bg-white/20" />
            <div className="absolute inset-0 flex items-center justify-center">
              <p className="text-xs tracking-[0.12em] text-neutral-700 transition-all duration-300 group-hover:font-semibold">
                {post.title}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {many && (
        <>
          {/* PC：左右の矢印 */}
          <button
            onClick={() => goTo(idx - 1)}
            aria-label="previous"
            className={`absolute left-0 top-[42%] hidden -translate-y-1/2 px-1 text-xl font-light text-neutral-400 transition hover:text-neutral-900 md:block ${
              idx === 0 ? "pointer-events-none opacity-0" : ""
            }`}
          >
            ‹
          </button>
          <button
            onClick={() => goTo(idx + 1)}
            aria-label="next"
            className={`absolute right-0 top-[42%] hidden -translate-y-1/2 px-1 text-xl font-light text-neutral-400 transition hover:text-neutral-900 md:block ${
              idx === list.length - 1 ? "pointer-events-none opacity-0" : ""
            }`}
          >
            ›
          </button>

          {/* 都市の数だけドット */}
          <div className="mt-4 flex justify-center gap-2.5">
            {list.map((post, i) => (
              <button
                key={post.slug}
                onClick={() => goTo(i)}
                aria-label={post.title}
                className={`h-1.5 w-1.5 rounded-full transition-all duration-500 ${
                  i === idx ? "bg-neutral-800" : "bg-neutral-300"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

const defaultView: CountryCenter = { center: [30, 20], zoom: 1 };

export default function TravelPage() {
  const [selected, setSelected] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<CountryCenter>(defaultView);
  const [hoveredCity, setHoveredCity] = useState<string | null>(null);
  const [openContinent, setOpenContinent] = useState<string | null>(null);
  const animRef = useRef<number | undefined>(undefined);
  const router = useRouter();
  const selectedData = selected ? countryPosts[selected] : null;

  useEffect(() => {
    if (selected) setOpenContinent(continentOf[selected] ?? "Other");
  }, [selected]);

  useEffect(() => {
    const target = selected
      ? countryCenters[selected] ?? defaultView
      : defaultView;
    const fromCenter: [number, number] = [...currentView.center] as [number, number];
    const fromZoom = currentView.zoom;
    let start: number | null = null;
    const duration = 1600;

    if (animRef.current) cancelAnimationFrame(animRef.current);

    const animate = (timestamp: number) => {
      if (!start) start = timestamp;
      const progress = Math.min((timestamp - start) / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3);

      setCurrentView({
        center: [
          fromCenter[0] + (target.center[0] - fromCenter[0]) * ease,
          fromCenter[1] + (target.center[1] - fromCenter[1]) * ease,
        ] as [number, number],
        zoom: fromZoom + (target.zoom - fromZoom) * ease,
      });

      if (progress < 1) {
        animRef.current = requestAnimationFrame(animate);
      }
    };

    animRef.current = requestAnimationFrame(animate);
    return () => {
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [selected]);

  return (
    <main
      className="min-h-screen bg-white text-neutral-900 px-8 py-8 md:px-12 md:py-10"
      onClick={() => {
        if (selected) setSelected(null);
      }}
    >
      <section className="mb-6 w-full flex items-center justify-between">
        <h1 className="text-sm tracking-[0.12em] uppercase">Travel</h1>
        <div className="flex items-center gap-6">
          {selected && (
            <button
              onClick={() => setSelected(null)}
              className="text-xs text-neutral-400 tracking-[0.12em] uppercase hover:text-neutral-600 transition"
            >
              ← Back
            </button>
          )}
          <Link href="/" className="text-sm text-neutral-500 transition-all duration-300 hover:font-semibold">Home</Link>
        </div>
      </section>

      {/* Travel のホームから、All / Random / Explore へ */}
      <nav className="mb-6 flex justify-center gap-8 text-xs uppercase tracking-[0.16em]">
        {[
          { href: "/all", label: "All" },
          { href: "/random", label: "Random" },
          { href: "/explore", label: "Explore" },
        ].map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="text-neutral-500 transition-all duration-300 hover:font-semibold hover:text-neutral-900"
          >
            {l.label}
          </Link>
        ))}
      </nav>

      <div
        className="relative mx-auto w-full md:max-w-xl"
        onClick={() => {
          if (selected) setSelected(null);
        }}
      >
        <ComposableMap
          projectionConfig={{ scale: 147 }}
          style={{ width: "100%", height: "auto" }}
          height={400}
        >
          <ZoomableGroup
            center={currentView.center}
            zoom={currentView.zoom}
            onMoveEnd={() => {}}
            filterZoomEvent={() => false}
          >
            <Geographies geography={GEO_URL}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  // コソボは数字IDが無いので名前で判定
                  const code =
                    numericToCode[geo.id] ??
                    (geo.properties.name === "Kosovo" ? "XK" : undefined);
                  const isVisited = code && visitedCodes.includes(code);
                  const isSelected = code && selected === code;

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isVisited) setSelected(isSelected ? null : code!);
                      }}
                      style={{
                        default: {
                          fill: isSelected ? "#cccccc" : isVisited ? "#aaaaaa" : "#eeeeee",
                          stroke: "#ffffff",
                          strokeWidth: 0.5,
                          outline: "none",
                          cursor: isVisited ? "pointer" : "default",
                        },
                        hover: {
                          fill: isVisited ? "#555555" : "#eeeeee",
                          stroke: "#ffffff",
                          strokeWidth: 0.5,
                          outline: "none",
                        },
                        pressed: { outline: "none" },
                      }}
                    />
                  );
                })
              }
            </Geographies>

            {selected && selectedData?.posts.map((post) => {
              if (!post.coordinates) return null;
              const isHovered = hoveredCity === post.slug;
              return (
                <Marker
                  key={post.slug}
                  coordinates={[post.coordinates.lng, post.coordinates.lat]}
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(`/posts/${post.slug}`);
                  }}
                  onMouseEnter={() => setHoveredCity(post.slug)}
                  onMouseLeave={() => setHoveredCity(null)}
                >
                  <circle
                    r={2 / currentView.zoom}
                    fill="#171717"
                    style={{ cursor: "pointer" }}
                  />
                  {isHovered && (
                    <text
                      textAnchor="middle"
                      y={-6 / currentView.zoom}
                      style={{
                        fontSize: `${7 / currentView.zoom}px`,
                        fill: "#171717",
                        opacity: 0.7,
                        cursor: "pointer",
                        letterSpacing: "0.05em",
                        pointerEvents: "none",
                      }}
                    >
                      {post.title}
                    </text>
                  )}
                </Marker>
              );
            })}
          </ZoomableGroup>
        </ComposableMap>

        <style>{`@keyframes travelfade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`}</style>

        {/* 地図で国を選んだら、地図のすぐ下に国名と、都市のカルーセルを表示 */}
        {selectedData && (
          <div
            key={selectedData.code}
            className="mt-6 text-center"
            style={{ animation: "travelfade 0.7s ease both" }}
            onClick={(e) => e.stopPropagation()}
          >
            <Link
              href={`/country/${selectedData.code.toLowerCase()}`}
              className="inline-block text-lg tracking-[0.12em] uppercase text-neutral-800 transition-all duration-300 hover:font-semibold"
            >
              {selectedData.name}
            </Link>
            <CityCarousel posts={selectedData.posts} onHover={setHoveredCity} />
          </div>
        )}

        {/* 大陸 → 国 のアコーディオン */}
        <div className="mt-12 max-w-xl" onClick={(e) => e.stopPropagation()}>
          {continents.map((continent) => {
            const isOpen = openContinent === continent.name;
            return (
              <div key={continent.name} className="border-t border-neutral-200 last:border-b">
                <button
                  onClick={() => setOpenContinent(isOpen ? null : continent.name)}
                  className="flex w-full items-center justify-between py-4 text-sm tracking-[0.12em] uppercase text-neutral-800"
                >
                  <span>{continent.name}</span>
                  <span className="text-neutral-400 font-light">{isOpen ? "−" : "+"}</span>
                </button>

                {isOpen && (
                  <div className="pb-4 pl-4">
                    {continent.countries.map((country) => (
                      <div key={country.code}>
                        <button
                          onClick={() => {
                            setSelected(selected === country.code ? null : country.code);
                            window.scrollTo({ top: 0, behavior: "smooth" });
                          }}
                          className={`block w-full py-2 text-left text-sm transition ${
                            selected === country.code
                              ? "text-neutral-900"
                              : "text-neutral-500 hover:text-neutral-900"
                          }`}
                        >
                          {country.name}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}