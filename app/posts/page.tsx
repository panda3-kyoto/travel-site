"use client";

import Link from "next/link";
import { useRef, useState } from "react";

const seasons = [
  {
    slug: "spring",
    labelJa: "春",
    waka: "久方の 光のどけき 春の日に しづ心なく 花の散るらむ",
    wakaAuthor: "紀友則",
  },
  {
    slug: "summer",
    labelJa: "夏",
    waka: "夏の夜は まだ宵ながら 明けぬるを 雲のいづこに 月宿るらむ",
    wakaAuthor: "清原深養父",
  },
  {
    slug: "autumn",
    labelJa: "秋",
    waka: "ちはやぶる 神代もきかず 龍田川 からくれなゐに 水くくるとは",
    wakaAuthor: "在原業平",
  },
  {
    slug: "winter",
    labelJa: "冬",
    waka: "山里は 冬ぞさびしさ まさりける 人目も草も かれぬと思へば",
    wakaAuthor: "源宗于朝臣",
  },
];

export default function KyotoPage() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const season = seasons[currentIndex];

  const prev = () => setCurrentIndex((i) => Math.max(i - 1, 0));
  const next = () => setCurrentIndex((i) => Math.min(i + 1, seasons.length - 1));

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (dx > 50) prev();
    else if (dx < -50) next();
  };

  const arrowClass =
    "shrink-0 px-2 text-4xl font-light text-neutral-400 hover:text-neutral-900 transition disabled:opacity-0 disabled:pointer-events-none";

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-white px-6 py-10 md:px-24 md:py-16 flex flex-col items-center justify-center">
      <p className="mb-8 text-xs tracking-[0.2em] uppercase text-neutral-400">Kyoto</p>

      <div className="flex w-full max-w-4xl items-center gap-2 md:gap-8">
        <button onClick={prev} disabled={currentIndex === 0} className={arrowClass} aria-label="previous"
          style={{ fontFamily: "var(--font-serif)" }}>
          ‹
        </button>

        <Link
          href={`/posts/kyoto/${season.slug}`}
          className="relative block flex-1 aspect-[4/3] md:aspect-[3/2] overflow-hidden bg-neutral-100"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {seasons.map((s, i) => (
            <img
              key={s.slug}
              src={`/images/kyoto/${s.slug}.jpeg`}
              alt={s.labelJa}
              className="absolute inset-0 h-full w-full object-cover transition-opacity duration-1000"
              style={{ opacity: i === currentIndex ? 1 : 0 }}
            />
          ))}
        </Link>

        <button onClick={next} disabled={currentIndex === seasons.length - 1} className={arrowClass} aria-label="next"
          style={{ fontFamily: "var(--font-serif)" }}>
          ›
        </button>
      </div>

      <div className="mt-10 text-center" key={season.slug} style={{ fontFamily: "var(--font-serif)" }}>
        <Link href={`/posts/kyoto/${season.slug}`} className="inline-block">
          <p className="text-4xl md:text-5xl font-light tracking-[0.3em] pl-[0.3em] text-neutral-800">
            {season.labelJa}
          </p>
        </Link>
        <p className="mt-8 text-xs md:text-sm leading-7 tracking-[0.1em] text-neutral-500">
          {season.waka}
        </p>
        <p className="mt-2 text-xs md:text-sm tracking-[0.1em] text-neutral-400">
          — {season.wakaAuthor}
        </p>
      </div>

      <div className="mt-10 flex gap-2">
        {seasons.map((s, i) => (
          <button
            key={s.slug}
            onClick={() => setCurrentIndex(i)}
            aria-label={s.labelJa}
            className="h-1 w-1 rounded-full transition-all duration-500"
            style={{ background: i === currentIndex ? "#404040" : "#d4d4d4" }}
          />
        ))}
      </div>
    </main>
  );
}