"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { posts } from "../../data/posts";
import MobileRoom, { type TodayPick } from "./MobileRoom";

type Key = "movie" | "notes" | "music" | "book" | "today";

const ITEMS: Record<Key, { label: string; href: string; color: string }> = {
  movie: { label: "Movie", href: "/movie", color: "#c07840" },
  notes: { label: "Notes", href: "/notes", color: "#c9a0a0" },
  music: { label: "Music", href: "/music", color: "#8f8fb0" },
  book: { label: "Book", href: "/book", color: "#6a9a7a" },
  today: { label: "Today", href: "/travel", color: "#7090a0" },
};

// 全部の写真から、日付で1枚選ぶ（同じ日は同じ写真）
type Pick = TodayPick;
const ALL_PHOTOS: Pick[] = posts.flatMap((p) => {
  const photos = [...p.photos, ...(p.seasons?.flatMap((s) => s.photos) ?? [])];
  return photos.map((ph) => ({
    image: ph.image,
    slug: p.slug,
    title: p.title,
    country: p.country,
    coords: p.coordinates,
    count: photos.length,
  }));
});

// ズーム時に画面中央へ持ってくる各物の中心座標
const CENTERS: Record<Key, [number, number]> = {
  movie: [160, 165],
  notes: [245, 360],
  music: [490, 345],
  book: [680, 340],
  today: [635, 155],
};
const ZOOM = 2.4;


function PcRoom({ today }: { today: Pick | null }) {
  const router = useRouter();
  const [hoverKey, setHover] = useState<Key | null>(null);
  const [zoom, setZoom] = useState<Key | null>(null);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    setIsTouch(window.matchMedia("(hover: none)").matches);
  }, []);
  const hrefOf = (k: Key) => (k === "today" ? (today ? `/posts/${today.slug}` : "/travel") : ITEMS[k].href);
  // スマホ：1回目のタップでズーム、同じ物をもう1回タップで開く
  const tap = (k: Key) => {
    if (!isTouch) return router.push(hrefOf(k));
    if (zoom === k) return router.push(hrefOf(k));
    setZoom(k);
  };
  const hover = zoom ?? hoverKey;

  // 物ごとの線の見た目（触れると色が付く）
  const look = (k: Key) => {
    const on = hover === k;
    return {
      stroke: on ? ITEMS[k].color : "#a3a3a3",
      fill: on ? ITEMS[k].color : "none",
      fillOpacity: on ? 0.14 : 0,
      strokeWidth: 1,
      strokeLinejoin: "round" as const,
      style: { transition: "all 0.6s ease" },
    };
  };
  const area = (k: Key) => ({
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      tap(k);
    },
    onMouseEnter: () => !isTouch && setHover(k),
    onMouseLeave: () => !isTouch && setHover(null),
    style: { cursor: "pointer" } as React.CSSProperties,
    role: "link",
    "aria-label": ITEMS[k].label,
  });
  const labelStyle = (k: Key): React.CSSProperties => ({
    fontFamily: "var(--font-serif)",
    fontSize: 13,
    letterSpacing: "0.3em",
    fill: hover === k ? ITEMS[k].color : "#b5b5b5",
    transition: "fill 0.6s ease",
  });

  return (
    <main
      className="min-h-screen bg-white text-neutral-900 px-6 py-8 md:px-12 md:py-10"
      onClick={() => isTouch && setZoom(null)}
    >
      <header className="mb-10 flex items-center justify-between">
        <h1 className="text-sm tracking-[0.12em] uppercase">Daily</h1>
        {zoom ? (
          <button
            onClick={(e) => { e.stopPropagation(); setZoom(null); }}
            className="text-sm text-neutral-500 transition-all duration-300 hover:font-semibold"
          >
            Back
          </button>
        ) : (
          <Link href="/" className="text-sm text-neutral-500 transition-all duration-300 hover:font-semibold">
            Home
          </Link>
        )}
      </header>

      <div className="mx-auto max-w-4xl">
        <svg
          viewBox="0 0 800 500"
          className="h-auto w-full overflow-hidden"
          aria-label="daily room"
          onClick={() => isTouch && setZoom(null)}
        >
          <g
            style={{
              transformOrigin: "0 0",
              transform: zoom
                ? `translate(${400 - CENTERS[zoom][0] * ZOOM}px, ${250 - CENTERS[zoom][1] * ZOOM}px) scale(${ZOOM})`
                : "translate(0px, 0px) scale(1)",
              transition: "transform 0.9s cubic-bezier(0.22, 0.61, 0.36, 1)",
            }}
          >
                    {/* 部屋（飾り）：窓・机・床 */}
          <g stroke="#e5e5e5" strokeWidth="1" fill="none">
            <line x1="20" y1="470" x2="780" y2="470" />
          </g>
          {/* 窓：今日の一枚。触れると色が付き、その都市のページへ */}
          <g {...area("today")}>
            <rect x="560" y="70" width="150" height="205" fill="transparent" />
            <g transform="translate(570 80)" fill="none" strokeLinejoin="round" strokeWidth="1">
              <clipPath id="today-clip">
                <rect x="7" y="7" width="116" height="136" />
              </clipPath>
              {today && (
                <>
                  <image
                    href={today.image}
                    x="7"
                    y="7"
                    width="116"
                    height="136"
                    preserveAspectRatio="xMidYMid slice"
                    clipPath="url(#today-clip)"
                  />
                  <rect
                    x="7"
                    y="7"
                    width="116"
                    height="136"
                    fill="#fff"
                    stroke="none"
                    style={{ opacity: hover === "today" ? 0 : 0.4, transition: "opacity 0.8s ease" }}
                  />
                </>
              )}
              <rect x="0" y="0" width="130" height="150" stroke={hover === "today" ? ITEMS.today.color : "#e5e5e5"} style={{ transition: "stroke 0.6s ease" }} />
              <rect x="7" y="7" width="116" height="136" stroke={hover === "today" ? ITEMS.today.color : "#d4d4d4"} style={{ transition: "stroke 0.6s ease" }} />
              <line x1="-6" y1="154" x2="136" y2="154" stroke="#d4d4d4" />
            </g>
            <text x="635" y="262" textAnchor="middle" style={labelStyle("today")}>Today</text>
            {today && (
              <text
                x="635"
                y="278"
                textAnchor="middle"
                style={{
                  fontFamily: "var(--font-serif)",
                  fontSize: 10,
                  letterSpacing: "0.2em",
                  fill: hover === "today" ? ITEMS.today.color : "#c9c9c9",
                  transition: "fill 0.6s ease",
                }}
              >
                {today.title}
              </text>
            )}
          </g>
          <g stroke="#a3a3a3" strokeWidth="1" fill="none">
            <line x1="60" y1="380" x2="740" y2="380" />
            <rect x="60" y="380" width="680" height="10" />
            <line x1="100" y1="390" x2="100" y2="470" />
            <line x1="700" y1="390" x2="700" y2="470" />
          </g>

          {/* 額（Movie） */}
          <g {...area("movie")}>
            <rect x="80" y="90" width="160" height="150" fill="transparent" />
            <line x1="160" y1="90" x2="160" y2="66" stroke="#d4d4d4" />
            <g {...look("movie")} style={{ transition: "all 0.6s ease" }}>
              <rect x="95" y="100" width="130" height="110" />
              <rect x="105" y="110" width="110" height="90" />
              {/* フィルムの穴 */}
              <rect x="110" y="114" width="6" height="8" />
              <rect x="110" y="132" width="6" height="8" />
              <rect x="110" y="150" width="6" height="8" />
              <rect x="110" y="168" width="6" height="8" />
              <rect x="110" y="186" width="6" height="8" />
              <rect x="204" y="114" width="6" height="8" />
              <rect x="204" y="132" width="6" height="8" />
              <rect x="204" y="150" width="6" height="8" />
              <rect x="204" y="168" width="6" height="8" />
              <rect x="204" y="186" width="6" height="8" />
              <path d="M148 140 L148 170 L174 155 Z" />
            </g>
          <text x="160" y="262" textAnchor="middle" style={labelStyle("movie")}>Movie</text>
          </g>

          {/* ノートとペン（Notes） */}
          <g {...area("notes")}>
            <rect x="110" y="330" width="260" height="55" fill="transparent" />
            <g {...look("notes")} style={{ transition: "all 0.6s ease" }}>
              {/* 開いたノート（見開き） */}
              <path d="M120 380 L145 350 L205 350 L205 380 Z" />
              <path d="M205 380 L205 350 L265 350 L290 380 Z" />
              <path d="M205 350 L205 380" strokeWidth="1.5" />
              {/* 罫線 */}
              <path d="M138 361 L193 361" strokeOpacity="0.45" />
              <path d="M133 369 L193 369" strokeOpacity="0.45" />
              <path d="M217 361 L258 361" strokeOpacity="0.45" />
              <path d="M217 369 L268 369" strokeOpacity="0.45" />
              {/* ページの上に置いたペン */}
              <g transform="translate(222 372) rotate(-16)">
                <rect x="0" y="-3" width="64" height="6" rx="1" />
                <path d="M64 -3 L77 0 L64 3 Z" />
                <path d="M9 -3 L9 3" />
                <path d="M14 -1 L14 1" />
              </g>
            </g>
          <text x="245" y="494" textAnchor="middle" style={labelStyle("notes")}>Notes</text>
          </g>

          {/* レコードプレーヤー（Music） */}
          <g {...area("music")}>
            <rect x="390" y="300" width="200" height="85" fill="transparent" />
            <g {...look("music")} style={{ transition: "all 0.6s ease" }}>
              <path d="M400 380 L400 350 L580 350 L580 380" />
              <path d="M400 350 L420 332 L560 332 L580 350" />
              <ellipse cx="480" cy="342" rx="52" ry="9" />
              <ellipse cx="480" cy="342" rx="17" ry="3" />
              <ellipse cx="480" cy="342" rx="3" ry="0.8" />
              <path d="M556 336 L506 341" />
              <circle cx="556" cy="336" r="2" />
            </g>
          <text x="490" y="494" textAnchor="middle" style={labelStyle("music")}>Music</text>
          </g>

          {/* 本の山（Book） */}
          <g {...area("book")}>
            <rect x="615" y="290" width="130" height="95" fill="transparent" />
            <g {...look("book")} style={{ transition: "all 0.6s ease" }}>
              <rect x="625" y="360" width="110" height="20" />
              <line x1="632" y1="366" x2="632" y2="374" />
              <rect x="633" y="340" width="95" height="20" />
              <line x1="640" y1="346" x2="640" y2="354" />
              <rect x="628" y="320" width="100" height="20" />
              <line x1="635" y1="326" x2="635" y2="334" />
              <rect x="640" y="302" width="80" height="18" />
            </g>
          <text x="680" y="494" textAnchor="middle" style={labelStyle("book")}>Book</text>
          </g>
          </g>
        </svg>

        {isTouch && (
          <p className="mt-4 h-5 text-center text-xs tracking-[0.2em] text-neutral-400">
            {zoom ? `${ITEMS[zoom].label} — tap again to open` : "Tap to explore"}
          </p>
        )}

      </div>
    </main>
  );
}

// スマホ（幅768px未満）は縦長の部屋、PC・タブレットは横長の部屋
export default function DailyPage() {
  const [today, setToday] = useState<Pick | null>(null);

  useEffect(() => {
    if (ALL_PHOTOS.length > 0) {
      const now = new Date();
      const day = Math.floor((now.getTime() - now.getTimezoneOffset() * 60000) / 86400000);
      setToday(ALL_PHOTOS[(day * 7919) % ALL_PHOTOS.length]);
    }
  }, []);

  return (
    <>
      <div className="hidden md:block">
        <PcRoom today={today} />
      </div>
      <div className="md:hidden">
        <MobileRoom today={today} />
      </div>
    </>
  );
}