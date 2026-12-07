"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export type TodayPick = {
  image: string;
  slug: string;
  title: string;
  country: string;
  coords?: { lat: number; lng: number };
  count: number;
};

type Key = "today" | "movie" | "notes" | "music" | "book";

const COLORS: Record<Key, string> = {
  today: "#7090a0",
  movie: "#c07840",
  notes: "#c9a0a0",
  music: "#8f8fb0",
  book: "#6a9a7a",
};
const LABELS: Record<Key, string> = {
  today: "Today",
  movie: "Movie",
  notes: "Notes",
  music: "Music",
  book: "Book",
};
const HREFS: Record<Exclude<Key, "today">, string> = {
  movie: "/movie",
  notes: "/notes",
  music: "/music",
  book: "/book",
};

const G = "#a3a3a3";
const L = "#d4d4d4";
const XL = "#ececec";

// 部屋の座標（等角図）。u: 左の壁に沿う向き、v: 右の壁に沿う向き、h: 高さ
type Pt = [number, number];
const fp = (u: number, v: number, h = 0): Pt => [170 + 330 * u + 330 * v, 720 - 190 * u + 190 * v - h];
const lw = (s: number, h: number): Pt => fp(s, 0, h); // 左の奥の壁
const rw = (s: number, h: number): Pt => fp(1, s, h); // 右の奥の壁
const P = (...pts: Pt[]) => pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");

// 本棚の本（毎回同じ並びになるよう、固定の乱数）
function makeBooks() {
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const SU0 = 0.86;
  const SV0 = 0.6;
  const SV1 = 0.97;
  const rows = [12, 92, 172];
  const out: { pts: string; cap: [Pt, Pt] }[] = [];
  for (const hb of rows) {
    let v = SV0 + 0.012 + 0.004;
    while (v < SV1 - 0.012 - 0.04) {
      const w = [0.016, 0.02, 0.024][Math.floor(rnd() * 3)];
      const hh = [44, 52, 58, 66][Math.floor(rnd() * 4)];
      if (v + w > SV1 - 0.012) break;
      if (rnd() < 0.08) {
        v += 0.05;
        continue;
      }
      out.push({
        pts: P(fp(SU0, v, hb + 1), fp(SU0, v + w, hb + 1), fp(SU0, v + w, hb + hh), fp(SU0, v, hb + hh)),
        cap: [fp(SU0, v, hb + hh - 8), fp(SU0, v + w, hb + hh - 8)],
      });
      v += w + 0.003;
    }
  }
  return out;
}
const BOOKS = makeBooks();

// ズーム時の中心と倍率
const TARGET: Record<Key, { c: Pt; z: number }> = {
  today: { c: lw(0.43, 355), z: 2.2 },
  movie: { c: rw(0.2, 345), z: 2.6 },
  notes: { c: fp(0.34, 0.21, 96), z: 2.6 },
  music: { c: fp(0.69, 0.22, 112), z: 2.6 },
  book: { c: fp(0.86, 0.785, 130), z: 2.3 },
};
const VB = { x: 150, y: -40, w: 700, h: 970 };

export default function MobileRoom({ today }: { today: TodayPick | null }) {
  const router = useRouter();
  const [zoom, setZoom] = useState<Key | null>(null);
  const [hoverKey, setHover] = useState<Key | null>(null);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    setIsTouch(window.matchMedia("(hover: none)").matches);
  }, []);

  const hrefOf = (k: Key) => (k === "today" ? (today ? `/posts/${today.slug}` : "/travel") : HREFS[k]);
  const tap = (k: Key) => {
    if (!isTouch) return router.push(hrefOf(k));
    if (zoom === k) return router.push(hrefOf(k));
    setZoom(k);
  };
  const active = zoom ?? hoverKey;
  const on = (k: Key) => active === k;
  const dim = (k: Key) => (zoom && zoom !== k ? 0.18 : 1);

  const area = (k: Key) => ({
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      tap(k);
    },
    onMouseEnter: () => !isTouch && setHover(k),
    onMouseLeave: () => !isTouch && setHover(null),
    role: "link" as const,
    "aria-label": LABELS[k],
    style: {
      cursor: "pointer",
      opacity: dim(k),
      transition: "opacity 0.6s ease",
    } as React.CSSProperties,
  });
  const tone = (k: Key): React.CSSProperties => ({
    opacity: on(k) ? 1 : 0.72,
    transition: "opacity 0.6s ease",
  });
  const label = (k: Key, p: Pt, extra?: React.CSSProperties) => (
    <text
      x={p[0]}
      y={p[1]}
      textAnchor="middle"
      style={{
        fontFamily: "var(--font-serif)",
        fontSize: 24 / (zoom ? TARGET[zoom].z : 1),
        letterSpacing: "0.25em",
        fill: COLORS[k],
        opacity: on(k) ? 1 : 0.8,
        transition: "opacity 0.6s ease",
        ...extra,
      }}
    >
      {LABELS[k]}
    </text>
  );

  const t = zoom ? TARGET[zoom] : null;
  const cx = VB.x + VB.w / 2;
  const cy = VB.y + VB.h / 2 - 90;
  const sceneTransform = t
    ? `translate(${(cx - t.c[0] * t.z).toFixed(1)}px, ${(cy - t.c[1] * t.z).toFixed(1)}px) scale(${t.z})`
    : "translate(0px, 0px) scale(1)";

  // 窓：写真を壁の角度に合わせて貼る
  const wx0 = lw(0.23, 460);
  const wx1 = lw(0.63, 460);
  const PW = 400;
  const PH = 635;
  const matrix = `matrix(${((wx1[0] - wx0[0]) / PW).toFixed(5)} ${((wx1[1] - wx0[1]) / PW).toFixed(5)} 0 ${(210 / PH).toFixed(5)} ${wx0[0].toFixed(1)} ${wx0[1].toFixed(1)})`;

  // レコードプレーヤー
  const top = 112;
  const platter = fp(0.66, 0.22, top);
  const piv = fp(0.8, 0.12, top);
  const ph: Pt = [piv[0], piv[1] - 12];
  const tip = fp(0.7, 0.25, top + 8);
  const ang = (Math.atan2(tip[1] - ph[1], tip[0] - ph[0]) * 180) / Math.PI;

  return (
    <main
      className="min-h-screen bg-white px-6 py-8 text-neutral-900"
      onClick={() => zoom && setZoom(null)}
    >
      <header className="mb-4 flex items-center justify-between">
        <h1 className="text-sm uppercase tracking-[0.12em]">Daily</h1>
        {zoom ? (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setZoom(null);
            }}
            className="text-sm text-neutral-500"
          >
            Back
          </button>
        ) : (
          <Link href="/" className="text-sm text-neutral-500">
            Home
          </Link>
        )}
      </header>

      <svg
        viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}
        className="mx-auto block h-auto w-full max-w-md overflow-hidden"
        aria-label="daily room"
      >
        <defs>
          <clipPath id="m-window-clip">
            <rect x="0" y="0" width={PW} height={PH} />
          </clipPath>
          <clipPath id="m-front-clip">
            <rect x="410" y="150" width="180" height="286" />
          </clipPath>
        </defs>

        <g
          style={{
            transformOrigin: "0 0",
            transform: sceneTransform,
            transition: "transform 0.9s cubic-bezier(0.22, 0.61, 0.36, 1), opacity 0.6s ease 0.4s",
            opacity: zoom === "today" ? 0 : 1,
          }}
          fill="none"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          {/* 部屋 */}
          <polygon points={P([170, 720], [500, 910], [830, 720], [500, 530])} stroke={G} />
          {[[500, 530], [170, 720], [830, 720]].map((p, i) => (
            <line key={i} x1={p[0]} y1={p[1]} x2={p[0]} y2={p[1] - 560} stroke={G} />
          ))}
          <polyline points={P([170, 160], [500, -30], [830, 160])} stroke={G} />
          {Array.from({ length: 9 }).map((_, i) => {
            const s = (i + 1) / 10;
            return (
              <g key={i} stroke={XL}>
                <line x1={fp(s, 0)[0]} y1={fp(s, 0)[1]} x2={fp(s, 1)[0]} y2={fp(s, 1)[1]} />
                <line x1={fp(0, s)[0]} y1={fp(0, s)[1]} x2={fp(1, s)[0]} y2={fp(1, s)[1]} />
              </g>
            );
          })}
          <line x1={lw(0, 14)[0]} y1={lw(0, 14)[1]} x2={lw(1, 14)[0]} y2={lw(1, 14)[1]} stroke={L} />
          <line x1={rw(0, 14)[0]} y1={rw(0, 14)[1]} x2={rw(1, 14)[0]} y2={rw(1, 14)[1]} stroke={L} />
          <polygon points={P(fp(0.22, 0.3), fp(0.8, 0.3), fp(0.8, 0.95), fp(0.22, 0.95))} stroke={L} />

          {/* 窓（Today） */}
          <g {...area("today")}>
            <polygon points={P(lw(0.14, 500), lw(0.72, 500), lw(0.72, 225), lw(0.14, 225))} fill="transparent" />
            <g style={tone("today")}>
              <polygon points={P(lw(0.2, 240), lw(0.66, 240), lw(0.66, 470), lw(0.2, 470))} stroke={L} />
              {today && (
                <>
                  <g transform={matrix}>
                    <image
                      href={today.image}
                      width={PW}
                      height={PH}
                      preserveAspectRatio="xMidYMid slice"
                      clipPath="url(#m-window-clip)"
                    />
                  </g>
                  <polygon
                    points={P(lw(0.23, 460), lw(0.63, 460), lw(0.63, 250), lw(0.23, 250))}
                    fill="#fff"
                    stroke="none"
                    style={{ opacity: on("today") ? 0 : 0.45, transition: "opacity 0.8s ease" }}
                  />
                </>
              )}
              <polygon
                points={P(lw(0.23, 250), lw(0.63, 250), lw(0.63, 460), lw(0.23, 460))}
                stroke={COLORS.today}
                fill={today ? "none" : "#e9eef3"}
              />
              <line x1={lw(0.16, 486)[0]} y1={lw(0.16, 486)[1]} x2={lw(0.7, 486)[0]} y2={lw(0.7, 486)[1]} stroke={G} />
              <line x1={lw(0.16, 234)[0]} y1={lw(0.16, 234)[1]} x2={lw(0.7, 234)[0]} y2={lw(0.7, 234)[1]} stroke={G} />
            </g>
            {label("today", lw(0.43, 505))}
          </g>

          {/* 映画の額（Movie） */}
          <g {...area("movie")}>
            <polygon points={P(rw(0.0, 410), rw(0.4, 410), rw(0.4, 280), rw(0.0, 280))} fill="transparent" />
            <g style={tone("movie")} stroke={COLORS.movie}>
              <polygon points={P(rw(0.04, 290), rw(0.36, 290), rw(0.36, 400), rw(0.04, 400))} />
              <polygon points={P(rw(0.065, 301), rw(0.335, 301), rw(0.335, 389), rw(0.065, 389))} stroke={L} />
              {Array.from({ length: 8 }).map((_, k) => {
                const s = 0.04 + 0.036 + (k * (0.32 - 0.09)) / 7;
                return (
                  <g key={k} stroke={L}>
                    <polygon points={P(rw(s, 305), rw(s + 0.016, 305), rw(s + 0.016, 314), rw(s, 314))} />
                    <polygon points={P(rw(s, 376), rw(s + 0.016, 376), rw(s + 0.016, 385), rw(s, 385))} />
                  </g>
                );
              })}
              <polygon points={P(rw(0.17, 367), rw(0.17, 323), rw(0.24, 345))} />
            </g>
            {label("movie", rw(0.2, 420))}
          </g>

          {/* 机（飾り） */}
          <g stroke={G}>
            <polygon points={P(fp(0.14, 0.04, 0), fp(0.14, 0.4, 0), fp(0.14, 0.4, 96), fp(0.14, 0.04, 96))} fill="#fff" />
            <polygon points={P(fp(0.14, 0.4, 0), fp(0.9, 0.4, 0), fp(0.9, 0.4, 96), fp(0.14, 0.4, 96))} fill="#fff" />
            <polygon points={P(fp(0.14, 0.04, 96), fp(0.9, 0.04, 96), fp(0.9, 0.4, 96), fp(0.14, 0.4, 96))} fill="#fff" />
            {[1, 2].map((k) => (
              <line key={k} x1={fp(0.18, 0.4, k * 28)[0]} y1={fp(0.18, 0.4, k * 28)[1]} x2={fp(0.38, 0.4, k * 28)[0]} y2={fp(0.38, 0.4, k * 28)[1]} stroke={L} />
            ))}
            <line x1={fp(0.18, 0.4, 0)[0]} y1={fp(0.18, 0.4, 0)[1]} x2={fp(0.18, 0.4, 88)[0]} y2={fp(0.18, 0.4, 88)[1]} stroke={L} />
            <line x1={fp(0.38, 0.4, 0)[0]} y1={fp(0.38, 0.4, 0)[1]} x2={fp(0.38, 0.4, 88)[0]} y2={fp(0.38, 0.4, 88)[1]} stroke={L} />
          </g>

          {/* ノート（Notes） */}
          <g {...area("notes")}>
            <polygon points={P(fp(0.2, 0.08, 96), fp(0.48, 0.08, 96), fp(0.48, 0.34, 96), fp(0.2, 0.34, 96))} fill="transparent" />
            <g style={tone("notes")} stroke={COLORS.notes}>
              <polygon
                points={P(fp(0.2, 0.08, 96), fp(0.48, 0.08, 96), fp(0.48, 0.34, 96), fp(0.2, 0.34, 96))}
                fill={on("notes") ? "#f8e8e8" : "#fcf6f6"}
                style={{ transition: "fill 0.6s ease" }}
              />
              <line x1={fp(0.34, 0.08, 96)[0]} y1={fp(0.34, 0.08, 96)[1]} x2={fp(0.34, 0.34, 96)[0]} y2={fp(0.34, 0.34, 96)[1]} />
              {Array.from({ length: 5 }).map((_, k) => (
                <g key={k} stroke="#e8d3d3">
                  <line x1={fp(0.215, 0.12 + k * 0.04, 96)[0]} y1={fp(0.215, 0.12 + k * 0.04, 96)[1]} x2={fp(0.325, 0.12 + k * 0.04, 96)[0]} y2={fp(0.325, 0.12 + k * 0.04, 96)[1]} />
                  <line x1={fp(0.355, 0.12 + k * 0.04, 96)[0]} y1={fp(0.355, 0.12 + k * 0.04, 96)[1]} x2={fp(0.465, 0.12 + k * 0.04, 96)[0]} y2={fp(0.465, 0.12 + k * 0.04, 96)[1]} />
                </g>
              ))}
            </g>
            <line x1={334} y1={678} x2={386} y2={630} stroke={COLORS.notes} style={{ opacity: on("notes") ? 1 : 0.6 }} />
            {label("notes", [310, 692])}
          </g>

          {/* レコードプレーヤー（Music） */}
          <g {...area("music")}>
            <polygon points={P(fp(0.54, 0.07, 96), fp(0.84, 0.07, 96), fp(0.84, 0.37, 96), fp(0.54, 0.37, 96))} fill="transparent" />
            <g style={tone("music")} stroke={COLORS.music}>
              <g fill={on("music") ? "#eeeef6" : "#f6f6fa"} style={{ transition: "fill 0.6s ease" }}>
                <polygon points={P(fp(0.54, 0.07, 96), fp(0.54, 0.37, 96), fp(0.54, 0.37, 112), fp(0.54, 0.07, 112))} />
                <polygon points={P(fp(0.54, 0.37, 96), fp(0.84, 0.37, 96), fp(0.84, 0.37, 112), fp(0.54, 0.37, 112))} />
                <polygon points={P(fp(0.54, 0.07, 112), fp(0.84, 0.07, 112), fp(0.84, 0.37, 112), fp(0.54, 0.37, 112))} />
              </g>
              <ellipse cx={platter[0]} cy={platter[1] - 5} rx={50} ry={29} />
              <line x1={platter[0] - 50} y1={platter[1]} x2={platter[0] - 50} y2={platter[1] - 5} />
              <line x1={platter[0] + 50} y1={platter[1]} x2={platter[0] + 50} y2={platter[1] - 5} />
              <ellipse cx={platter[0]} cy={platter[1]} rx={50} ry={29} />
              <ellipse cx={platter[0]} cy={platter[1] - 5} rx={46} ry={26.5} stroke={L} />
              {[38, 30, 22].map((r) => (
                <ellipse key={r} cx={platter[0]} cy={platter[1] - 5} rx={r} ry={r * 0.58} stroke={XL} />
              ))}
              <ellipse cx={platter[0]} cy={platter[1] - 5} rx={14} ry={8} />
              <circle cx={platter[0]} cy={platter[1] - 5} r={1.6} fill={COLORS.music} stroke="none" />
              <ellipse cx={piv[0]} cy={piv[1]} rx={9} ry={5} />
              <line x1={piv[0]} y1={piv[1]} x2={ph[0]} y2={ph[1]} />
              <line x1={ph[0]} y1={ph[1]} x2={tip[0]} y2={tip[1]} />
              <rect
                x={tip[0] - 5}
                y={tip[1] - 2.5}
                width={10}
                height={5}
                fill="#fff"
                transform={`rotate(${ang.toFixed(1)} ${tip[0].toFixed(1)} ${tip[1].toFixed(1)})`}
              />
              {[0.33, 0.29].map((v) => (
                <circle key={v} cx={fp(0.54, v, 104)[0]} cy={fp(0.54, v, 104)[1]} r={2.4} />
              ))}
            </g>
            {label("music", [fp(0.69, 0.22, 112)[0] - 6, fp(0.69, 0.22, 112)[1] - 70])}
          </g>

          {/* 本棚（Book） */}
          <g {...area("book")}>
            <polygon points={P(fp(0.86, 0.6, 0), fp(0.86, 0.97, 0), fp(0.86, 0.97, 265), fp(0.86, 0.6, 265))} fill="transparent" />
            <g style={tone("book")} stroke={COLORS.book}>
              <g fill={on("book") ? "#eaf3ec" : "#f5f9f6"} style={{ transition: "fill 0.6s ease" }}>
                <polygon points={P(fp(0.86, 0.6, 265), fp(1, 0.6, 265), fp(1, 0.97, 265), fp(0.86, 0.97, 265))} />
                <polygon points={P(fp(0.86, 0.6, 0), fp(0.86, 0.97, 0), fp(0.86, 0.97, 265), fp(0.86, 0.6, 265))} />
                <polygon points={P(fp(0.86, 0.97, 0), fp(1, 0.97, 0), fp(1, 0.97, 265), fp(0.86, 0.97, 265))} />
              </g>
              {[12, 92, 172].map((hb) => (
                <line key={hb} x1={fp(0.86, 0.6, hb)[0]} y1={fp(0.86, 0.6, hb)[1]} x2={fp(0.86, 0.97, hb)[0]} y2={fp(0.86, 0.97, hb)[1]} />
              ))}
              {BOOKS.map((b, i) => (
                <g key={i}>
                  <polygon points={b.pts} />
                  <line x1={b.cap[0][0]} y1={b.cap[0][1]} x2={b.cap[1][0]} y2={b.cap[1][1]} stroke={L} />
                </g>
              ))}
            </g>
            {label("book", [790, 450])}
          </g>
        </g>

        {/* ズーム時：窓を正面から見せる */}
        <g
          style={{
            opacity: zoom === "today" ? 1 : 0,
            transition: "opacity 0.6s ease 0.5s",
            pointerEvents: zoom === "today" ? "auto" : "none",
            cursor: "pointer",
          }}
          onClick={(e) => {
            e.stopPropagation();
            tap("today");
          }}
          fill="none"
        >
          <rect x="396" y="136" width="208" height="314" stroke={L} />
          <rect x="403" y="143" width="194" height="300" stroke={COLORS.today} />
          {today && (
            <image
              href={today.image}
              x="410"
              y="150"
              width="180"
              height="286"
              preserveAspectRatio="xMidYMid slice"
              clipPath="url(#m-front-clip)"
            />
          )}
          <line x1="386" y1="462" x2="614" y2="462" stroke={G} />
        </g>
      </svg>

      <div className="mx-auto mt-2 min-h-[7.5rem] max-w-md text-center" style={{ fontFamily: "var(--font-serif)" }}>
        {zoom === "today" && today ? (
          <div key={today.slug}>
            <p className="text-3xl font-light tracking-[0.12em] text-neutral-800">{today.title}</p>
            <p className="mt-2 text-xs tracking-[0.2em] text-neutral-400">{today.country}</p>
            <p className="mt-5 text-xs tracking-[0.2em]" style={{ color: COLORS.today }}>
              Today — tap again to open
            </p>
          </div>
        ) : zoom ? (
          <p className="mt-6 text-xs tracking-[0.2em]" style={{ color: COLORS[zoom] }}>
            {LABELS[zoom]} — tap again to open
          </p>
        ) : (
          <p className="mt-6 text-xs tracking-[0.2em] text-neutral-400">Tap an object to open</p>
        )}
      </div>
    </main>
  );
}