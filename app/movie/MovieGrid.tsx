"use client";

import { useEffect, useState } from "react";

export type GridMovie = {
  id: number;
  title: string;
  poster_path: string;
  release_date?: string;
  runtime?: number;
};

type Providers = { flatrate: string[]; rent: string[]; link: string | null };

export default function MovieGrid({ movies }: { movies: GridMovie[] }) {
  const [sel, setSel] = useState<number | null>(null);
  const [cache, setCache] = useState<Record<number, Providers | "loading">>({});

  // 開いている間は、ポスター（開いている1枚）とシート以外のどこをタップしても閉じる
  useEffect(() => {
    if (sel === null) return;
    const close = () => setSel(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [sel]);

  // 選んだ作品の配信先を取りに行く（一度取ったら使い回す）
  useEffect(() => {
    if (sel === null || cache[sel]) return;
    setCache((c) => ({ ...c, [sel]: "loading" }));
    fetch(`/api/tmdb-providers?id=${sel}`)
      .then((r) => r.json())
      .then((d) =>
        setCache((c) => ({
          ...c,
          [sel]: { flatrate: d.flatrate ?? [], rent: d.rent ?? [], link: d.link ?? null },
        }))
      )
      .catch(() => setCache((c) => ({ ...c, [sel]: { flatrate: [], rent: [], link: null } })));
  }, [sel, cache]);

  const current = movies.find((m) => m.id === sel) ?? null;
  const info = sel !== null ? cache[sel] : undefined;
  const ready = info && info !== "loading" ? info : null;

  return (
    <>
      <section
        className={`grid grid-cols-3 gap-6 md:grid-cols-4 lg:grid-cols-5 ${sel !== null ? "pb-72" : ""}`}
      >
        {movies.map((movie) => {
          const on = sel === movie.id;
          const dim = sel !== null && !on;
          return (
            <div
              key={movie.id}
              className="block cursor-pointer transition-opacity duration-500"
              style={{ opacity: dim ? 0.3 : 1 }}
              onClick={(e) => {
                // 何も開いていないとき、または開いている1枚：ここで止める
                // 別のポスターのとき：止めない（→ 閉じる）
                if (sel === null) {
                  e.stopPropagation();
                  setSel(movie.id);
                } else if (on) {
                  e.stopPropagation();
                }
              }}
            >
              <div
                className="aspect-[2/3] overflow-hidden bg-neutral-100"
                style={{
                  outline: on ? "1px solid #171717" : "1px solid transparent",
                  outlineOffset: 3,
                  transition: "outline-color 0.4s ease",
                }}
              >
                {movie.poster_path ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`}
                    alt={movie.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <p className="text-xs text-neutral-400">{movie.title}</p>
                  </div>
                )}
              </div>
              <p className="mt-2 text-xs tracking-[0.04em] text-neutral-700">{movie.title}</p>
            </div>
          );
        })}
      </section>

      {/* 詳細シート（スマホは下いっぱい、PCは中央寄せ） */}
      {current && (
        <div
          key={current.id}
          className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-300 bg-white px-8 pb-7 pt-6 md:inset-x-auto md:bottom-6 md:left-1/2 md:w-[34rem] md:-translate-x-1/2 md:border"
          style={{ animation: "moviefade 0.5s ease both" }}
          onClick={(e) => e.stopPropagation()}
        >
          <style>{`@keyframes moviefade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`}</style>
          <h2 className="text-[17px] font-light tracking-[0.04em] text-neutral-900">{current.title}</h2>
          <p className="mb-5 mt-1 text-[11px] tracking-[0.12em] text-neutral-400">
            {[current.release_date?.slice(0, 4), current.runtime ? `${current.runtime} MIN` : ""]
              .filter(Boolean)
              .join(" · ")}
          </p>

          {!ready ? (
            <p className="text-xs tracking-[0.1em] text-neutral-400">...</p>
          ) : ready.flatrate.length === 0 && ready.rent.length === 0 ? (
            <p className="text-xs tracking-[0.1em] text-neutral-400">配信なし</p>
          ) : (
            <div className="space-y-2.5 text-xs">
              {ready.flatrate.length > 0 && (
                <div className="flex items-baseline gap-4">
                  <span className="w-16 flex-none text-[10px] tracking-[0.12em] text-neutral-400">見放題</span>
                  <span className="tracking-[0.04em] text-neutral-800">{ready.flatrate.join(" / ")}</span>
                </div>
              )}
              {ready.rent.length > 0 && (
                <div className="flex items-baseline gap-4">
                  <span className="w-16 flex-none text-[10px] tracking-[0.12em] text-neutral-400">レンタル</span>
                  <span className="tracking-[0.04em] text-neutral-800">{ready.rent.join(" / ")}</span>
                </div>
              )}
            </div>
          )}

          <a
            href={ready?.link ?? `https://www.themoviedb.org/movie/${current.id}/watch?locale=JP`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-block border-b border-neutral-300 pb-0.5 text-[11px] tracking-[0.14em] text-neutral-500 transition-all duration-300 hover:border-neutral-800 hover:text-neutral-900"
          >
            配信先の一覧を開く →
          </a>
          <p className="mt-4 text-[9px] tracking-[0.08em] text-neutral-300">Streaming data: JustWatch · TMDB</p>
        </div>
      )}
    </>
  );
}