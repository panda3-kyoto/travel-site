"use client";

import Link from "next/link";
import { posts } from "../data/posts";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// イントロ用：国をひと巡りずつ回して1枚ずつ選ぶ（固定・毎回同じ・同じ国が偏らない）
const byCountry: Record<string, typeof posts> = {};
const countryOrder: string[] = [];
for (const post of posts) {
  if (!byCountry[post.country]) {
    byCountry[post.country] = [];
    countryOrder.push(post.country);
  }
  byCountry[post.country].push(post);
}
const covers: string[] = [];
for (let round = 0; covers.length < posts.length; round++) {
  for (const country of countryOrder) {
    const post = byCountry[country][round];
    if (post) covers.push(post.cover);
  }
}

// 紙飛行機の中に入れる写真（固定・国が偏らない）
const planeCovers = covers.slice(0, 6);

export default function Home() {
  const [isMobile, setIsMobile] = useState(false);
  const [phase, setPhase] = useState<"text" | "fading" | "done">("text");
  const [planeIdx, setPlaneIdx] = useState(0);
  const [hoverKey, setHover] = useState<"daily" | "travel" | null>(null);
  const [armed, setArmed] = useState<"daily" | "travel" | null>(null);
  const [isTouch, setIsTouch] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const mobile = window.innerWidth < 768;
    setIsMobile(mobile);
    if (sessionStorage.getItem("visited")) {
      setPhase("done");
      return;
    }
    sessionStorage.setItem("visited", "true");

    const t1 = setTimeout(() => setPhase("fading"), 4000);
    const t2 = setTimeout(() => setPhase("done"), 5400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [router]);

  useEffect(() => {
    setIsTouch(window.matchMedia("(hover: none)").matches);
  }, []);

  // スマホ：1回目のタップで「触れた状態」にし、同じ所をもう1回タップで移動
  const go = (k: "daily" | "travel") => {
    const href = k === "travel" ? "/travel" : "/daily";
    if (!isTouch || armed === k) return router.push(href);
    setArmed(k);
  };
  const hover = armed ?? hoverKey;

  // 紙飛行機の中の写真をゆっくり切り替える
  useEffect(() => {
    if (planeCovers.length < 2) return;
    const t = setInterval(() => setPlaneIdx((i) => (i + 1) % planeCovers.length), 3800);
    return () => clearInterval(t);
  }, []);

  // スマホは2列×4行=8枚、PCは4列×3行=12枚（画面いっぱいに敷き詰める）
  const bgCovers = isMobile ? covers.slice(0, 8) : covers.slice(0, 12);

  return (
    <>
      {phase !== "done" && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white"
          style={{
            opacity: phase === "fading" ? 0 : 1,
            transition: phase === "fading" ? "opacity 1.4s ease-in-out" : "none",
          }}
        >
          {/* 背景グリッド：画面の高さに合わせて行を伸ばし、すき間を作らない */}
          <div className="absolute inset-0 grid grid-cols-2 grid-rows-4 md:grid-cols-4 md:grid-rows-3 overflow-hidden bg-white">
            {bgCovers.map((src, i) => (
              <div key={i} className="relative overflow-hidden bg-white">
                <img
                  src={src}
                  alt=""
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>
            ))}
          </div>

          <div className="absolute inset-0 bg-black/50" />

          <div className="relative z-10 flex flex-col items-center">
            <p
              style={{
                color: "rgba(255,255,255,0.7)",
                fontFamily: "var(--font-serif)",
                letterSpacing: "0.5em",
                fontSize: "11px",
                textTransform: "uppercase",
              }}
            >
              Welcome to
            </p>
            <h1
              style={{
                marginTop: "16px",
                color: "rgba(255,255,255,0.85)",
                fontFamily: "var(--font-serif)",
                letterSpacing: "0.3em",
                fontSize: "18px",
                fontWeight: 300,
                textTransform: "uppercase",
              }}
            >
              My Museum
            </h1>
          </div>
        </div>
      )}

      <main className="flex min-h-[calc(100vh-5rem)] flex-col items-center justify-center bg-white px-4 py-6">
        <style>{`
          @keyframes planeFloat {
            0%, 100% { transform: translate(0, 0) rotate(0deg); }
            50% { transform: translate(6px, -9px) rotate(1.5deg); }
          }
        `}</style>

        <svg
          viewBox="0 0 600 660"
          className="h-auto w-full max-w-[34rem] md:max-h-[80vh]"
          aria-label="home"
          onClick={() => isTouch && setArmed(null)}
        >
          <defs>
            <clipPath id="planeClip">
              <path d="M0 24 L84 0 L46 62 L34 34 Z" />
            </clipPath>
          </defs>

          {/* 紙飛行機 → Travel（大きく・写真入り） */}
          <g
            onClick={(e) => {
              e.stopPropagation();
              go("travel");
            }}
            onMouseEnter={() => !isTouch && setHover("travel")}
            onMouseLeave={() => !isTouch && setHover(null)}
            style={{
              cursor: "pointer",
              opacity: hover === "daily" ? 0.45 : 1,
              transition: "opacity 0.6s ease",
            }}
            role="link"
            aria-label="Travel"
          >
            <rect x="285" y="70" width="290" height="250" fill="transparent" />
            <g transform="translate(300 100)">
              <g style={{ animation: "planeFloat 8s ease-in-out infinite" }}>
                <g
                  style={{
                    transform: hover === "travel" ? "scale(1.05)" : "scale(1)",
                    transformOrigin: "126px 93px",
                    transition: "transform 0.8s ease",
                  }}
                >
                  <g transform="scale(3)">
                    <g clipPath="url(#planeClip)">
                      {planeCovers.map((src, i) => (
                        <image
                          key={src}
                          href={src}
                          x="0"
                          y="0"
                          width="84"
                          height="62"
                          preserveAspectRatio="xMidYMid slice"
                          style={{
                            opacity: i === planeIdx ? 1 : 0,
                            transition: "opacity 1.6s ease-in-out",
                          }}
                        />
                      ))}
                      {/* 折り目の陰影 */}
                      <path d="M84 0 L46 62 L34 34 Z" fill="rgba(0,0,0,0.12)" />
                      <path d="M0 24 L84 0 L34 34 Z" fill={hover === "travel" ? "rgba(255,255,255,0)" : "rgba(255,255,255,0.08)"} style={{ transition: "fill 0.8s ease" }} />
                    </g>
                    <path
                      d="M0 24 L84 0 L46 62 L34 34 Z"
                      fill="none"
                      stroke={hover === "travel" ? "#7090a0" : "#8a8a8a"}
                      strokeWidth="0.35"
                      strokeLinejoin="round"
                    />
                    <path d="M34 34 L84 0" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="0.3" />
                    <path d="M34 34 L40 52" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="0.25" />
                  </g>
                </g>
              </g>
            </g>
            <text
              x="426" y="318" textAnchor="middle"
              style={{
                fontFamily: "var(--font-serif)", fontSize: 14, letterSpacing: "0.4em",
                fill: hover === "travel" ? "#7090a0" : "#8a8a8a", transition: "fill 0.6s ease",
              }}
            >
              Travel
            </text>
          </g>

          {/* 椅子に座って飛行機を眺める人 → Daily */}
          <g
            transform="translate(40 180) scale(1.5)"
            onClick={(e) => {
              e.stopPropagation();
              go("daily");
            }}
            onMouseEnter={() => !isTouch && setHover("daily")}
            onMouseLeave={() => !isTouch && setHover(null)}
            style={{
              cursor: "pointer",
              opacity: hover === "travel" ? 0.4 : 1,
              transition: "opacity 0.6s ease",
            }}
            role="link"
            aria-label="Daily"
          >
            <rect x="0" y="50" width="170" height="260" fill="transparent" />
            <g
              stroke={hover === "daily" ? "#171717" : "#b5b5b5"}
              strokeWidth="1.3"
              strokeLinejoin="round"
              strokeLinecap="round"
              fill={hover === "daily" ? "rgba(23,23,23,0.04)" : "none"}
              style={{ transition: "all 0.6s ease" }}
            >
              {/* 椅子 */}
              <path d="M18 112 L18 292" fill="none" />
              <path d="M18 204 L112 204" fill="none" />
              <path d="M112 204 L112 292" fill="none" />
              <path d="M14 112 L26 112" fill="none" />
              {/* 体 */}
              <path d="M38 198 L42 128 Q55 118 68 128 L66 198 Z" />
              <path d="M56 119 L58 106" fill="none" />
              <g transform="rotate(-18 58 106)">
                <circle cx="62" cy="80" r="25" />
                <circle cx="76" cy="76" r="1.6" fill={hover === "daily" ? "#171717" : "#b5b5b5"} stroke="none" />
                <path d="M85 80 L88 85 L84 86" fill="none" />
              </g>
              {/* 腕 */}
              <path d="M62 132 L72 172 L108 186" fill="none" />
              {/* 脚 */}
              <path d="M62 190 L124 190 Q133 190 133 198 Q133 206 124 206 L50 206 Z" />
              <path d="M122 206 L122 284 L136 284 L136 206" />
              <ellipse cx="142" cy="290" rx="17" ry="6" />
            </g>
          </g>
          <line x1="20" y1="622" x2="290" y2="622" stroke="#ececec" strokeWidth="1" />
          <text
            x="155" y="648" textAnchor="middle"
            style={{
              fontFamily: "var(--font-serif)", fontSize: 12, letterSpacing: "0.4em",
              fill: hover === "daily" ? "#171717" : "#b5b5b5", transition: "fill 0.6s ease",
            }}
          >
            Daily
          </text>
        </svg>

        {isTouch && (
          <p className="mt-2 h-5 text-center text-xs tracking-[0.2em] text-neutral-400">
            {armed ? `${armed === "travel" ? "Travel" : "Daily"} — tap again to open` : ""}
          </p>
        )}
      </main>
    </>
  );
}