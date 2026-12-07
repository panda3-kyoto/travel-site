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
  const trackRef = useRef<HTMLDivElement>(null);
  const season = seasons[currentIndex];

  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const target = Math.max(0, Math.min(i, seasons.length - 1));
    el.scrollTo({ left: target * el.clientWidth, behavior: "smooth" });
  };

  const onScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== currentIndex) setCurrentIndex(i);
  };

  const arrowClass =
    "shrink-0 px-2 text-4xl font-light text-neutral-400 hover:text-neutral-900 transition disabled:opacity-0 disabled:pointer-events-none";

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-white px-4 py-10 md:px-24 md:py-12 flex flex-col items-center justify-center">
      <p className="mb-8 text-xs tracking-[0.2em] uppercase text-neutral-400 md:mb-6">Kyoto</p>

      <div className="flex w-full max-w-4xl items-center gap-1 md:max-w-[41rem] md:gap-6">
        <button
          onClick={() => goTo(currentIndex - 1)}
          disabled={currentIndex === 0}
          className={arrowClass}
          aria-label="previous"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          ‹
        </button>

        {/* 横スクロール（スワイプ）＋矢印の両対応 */}
        <div
          ref={trackRef}
          onScroll={onScroll}
          className="flex min-w-0 flex-1 snap-x snap-mandatory overflow-x-auto"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {seasons.map((s) => (
            <Link
              key={s.slug}
              href={`/posts/kyoto/${s.slug}`}
              className="group relative block aspect-[4/3] md:aspect-[3/2] w-full shrink-0 snap-center overflow-hidden bg-neutral-100"
            >
              <img
                src={`/images/kyoto/${s.slug}.jpeg`}
                alt={s.labelJa}
                draggable={false}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-black/0 transition-colors duration-700 group-hover:bg-black/40" />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="h-px w-8 bg-white/0 transition-all duration-700 group-hover:w-16 group-hover:bg-white/70" />
                <p className="mt-3 text-xs tracking-[0.3em] uppercase text-white/0 transition-colors duration-700 group-hover:text-white/80">
                  View
                </p>
              </div>
            </Link>
          ))}
        </div>

        <button
          onClick={() => goTo(currentIndex + 1)}
          disabled={currentIndex === seasons.length - 1}
          className={arrowClass}
          aria-label="next"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          ›
        </button>
      </div>

      <div className="mt-10 text-center md:mt-8" key={season.slug} style={{ fontFamily: "var(--font-serif)" }}>
        <Link href={`/posts/kyoto/${season.slug}`} className="inline-block">
          <p className="text-3xl md:text-4xl font-light tracking-[0.3em] pl-[0.3em] text-neutral-800">
            {season.labelJa}
          </p>
        </Link>
        <p className="mt-6 px-4 text-xs md:mt-4 md:text-sm leading-7 tracking-[0.1em] text-neutral-500">
          {season.waka}
        </p>
        <p className="mt-2 text-xs md:text-sm tracking-[0.1em] text-neutral-400">
          — {season.wakaAuthor}
        </p>
      </div>

      <div className="mt-10 flex gap-2 md:mt-6">
        {seasons.map((s, i) => (
          <button
            key={s.slug}
            onClick={() => goTo(i)}
            aria-label={s.labelJa}
            className="h-1 w-1 rounded-full transition-all duration-500"
            style={{ background: i === currentIndex ? "#404040" : "#d4d4d4" }}
          />
        ))}
      </div>
    </main>
  );
}