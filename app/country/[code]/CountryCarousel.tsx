"use client";

import Link from "next/link";
import { useRef, useState } from "react";

type Item = { slug: string; title: string; cover: string; excerpt: string };

export default function CountryCarousel({ items, country }: { items: Item[]; country: string }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const current = items[currentIndex];

  const goTo = (i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const target = Math.max(0, Math.min(i, items.length - 1));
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
    <div className="flex flex-col items-center">
      <div className="flex w-full max-w-4xl items-center gap-1 md:max-w-[43rem] md:gap-6">
        <button
          onClick={() => goTo(currentIndex - 1)}
          disabled={currentIndex === 0}
          className={arrowClass}
          aria-label="previous"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          ‹
        </button>

        <div
          ref={trackRef}
          onScroll={onScroll}
          className="flex min-w-0 flex-1 snap-x snap-mandatory overflow-x-auto"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {items.map((post) => (
            <Link
              key={post.slug}
              href={`/posts/${post.slug}`}
              className="group relative block aspect-[4/3] md:aspect-[3/2] w-full shrink-0 snap-center overflow-hidden bg-neutral-100"
            >
              <img
                src={post.cover}
                alt={post.title}
                draggable={false}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-black/10 transition-colors duration-700 group-hover:bg-black/40" />
            </Link>
          ))}
        </div>

        <button
          onClick={() => goTo(currentIndex + 1)}
          disabled={currentIndex === items.length - 1}
          className={arrowClass}
          aria-label="next"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          ›
        </button>
      </div>

      <div className="mt-10 text-center md:mt-8" key={current.slug}>
        <p className="text-xs tracking-[0.2em] uppercase text-neutral-400">{country}</p>
        <Link href={`/posts/${current.slug}`} className="mt-3 inline-block">
          <h2 className="text-3xl md:text-4xl font-light tracking-[0.08em] text-neutral-800 transition-all duration-300 hover:font-normal">
            {current.title}
          </h2>
        </Link>
        <p className="mx-auto mt-5 max-w-md px-4 text-xs md:text-sm leading-7 tracking-[0.06em] text-neutral-500">
          {current.excerpt}
        </p>
      </div>

      {items.length > 1 && (
        <div className="mt-10 flex gap-2 md:mt-6">
          {items.map((p, i) => (
            <button
              key={p.slug}
              onClick={() => goTo(i)}
              aria-label={p.title}
              className="h-1 w-1 rounded-full transition-all duration-500"
              style={{ background: i === currentIndex ? "#404040" : "#d4d4d4" }}
            />
          ))}
        </div>
      )}
    </div>
  );
}