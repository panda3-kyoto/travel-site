"use client";

import Image from "next/image";
import Link from "next/link";
import ViewOverlay from "./components/ViewOverlay";
import { posts } from "../data/posts";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const countryOrder: string[] = [];
const groupedByCountry: Record<string, typeof posts> = {};

for (const post of posts) {
  if (!groupedByCountry[post.country]) {
    groupedByCountry[post.country] = [];
    countryOrder.push(post.country);
  }
  groupedByCountry[post.country].push(post);
}

// イントロ用：国をひと巡りずつ回して1枚ずつ選ぶ（固定・毎回同じ・同じ国が偏らない）
const covers: string[] = [];
for (let round = 0; covers.length < posts.length; round++) {
  for (const country of countryOrder) {
    const post = groupedByCountry[country][round];
    if (post) covers.push(post.cover);
  }
}

export default function Home() {
  const [isMobile, setIsMobile] = useState(false);
  const [phase, setPhase] = useState<"text" | "fading" | "done">("text");
  const router = useRouter();

  useEffect(() => {
    const mobile = window.innerWidth < 768;
    setIsMobile(mobile);
    if (sessionStorage.getItem("visited")) {
      setPhase("done");
      return;
    }
    sessionStorage.setItem("visited", "true");

    if (mobile) {
      // スマホ：イントロのあとホームを見せずに /random へ（オーバーレイを残したまま遷移）
      const t = setTimeout(() => router.replace("/random"), 4000);
      return () => clearTimeout(t);
    }

    const t1 = setTimeout(() => setPhase("fading"), 4000);
    const t2 = setTimeout(() => setPhase("done"), 5400);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [router]);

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

      <main className="min-h-screen bg-white text-neutral-900 px-6 py-6 md:px-8 md:py-8">
        <header className="mb-10 flex items-center justify-between">
          <h1 className="text-sm tracking-[0.12em] uppercase">Travel Notes</h1>
          <Link href="/world-map" className="text-sm text-neutral-500 transition-all duration-300 hover:font-semibold">World Map</Link>
        </header>

        {/* PC：グリッドレイアウト */}
        <section className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
          {posts.map((post, index) => (
            <Link key={post.slug} href={`/posts/${post.slug}`} className="group block">
              <div className="relative aspect-[3/2] overflow-hidden bg-neutral-100">
                <div
                  className="absolute inset-0 drift"
                  style={{
                    animationDuration: `${12 + index * 2}s`,
                    animationDelay: `${index * 0.4}s`,
                  }}
                >
                  <Image
                    src={post.cover}
                    alt={post.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 1200px) 50vw, 33vw"
                    priority={index === 0}
                  />
                </div>
                <div className="absolute inset-0 bg-black/10 transition-colors duration-700 group-hover:bg-black/40" />
                <ViewOverlay position="bottom" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <h2 className="text-white/80 text-lg tracking-[0.08em] font-light">{post.title}</h2>
                    <p className="mt-1 text-white/60 text-sm tracking-[0.06em]">{post.country}</p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </section>

        {/* スマホ：国別横スクロール */}
        <div className="md:hidden space-y-10">
          {countryOrder.map((country) => (
            <section key={country}>
              <p className="text-xs text-neutral-400 tracking-[0.12em] uppercase mb-4">
                {country}
              </p>
              <div
                className="flex gap-3 overflow-x-auto pb-2"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                {groupedByCountry[country].map((post, index) => (
                  <Link
                    key={post.slug}
                    href={`/posts/${post.slug}`}
                    className="group flex-shrink-0 block"
                    style={{ width: "60vw" }}
                  >
                    <div className="relative aspect-[3/2] overflow-hidden bg-neutral-100">
                      <div
                        className="absolute inset-0 drift"
                        style={{
                          animationDuration: `${12 + index * 2}s`,
                          animationDelay: `${index * 0.4}s`,
                        }}
                      >
                        <Image
                          src={post.cover}
                          alt={post.title}
                          fill
                          className="object-cover"
                          sizes="60vw"
                        />
                      </div>
                      <div className="absolute inset-0 bg-black/10 transition-colors duration-700 group-hover:bg-black/40" />
                <ViewOverlay position="bottom" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <h2 className="text-white/80 text-sm tracking-[0.08em] font-light">
                            {post.title}
                          </h2>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </>
  );
}