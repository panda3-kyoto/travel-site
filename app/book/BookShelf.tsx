"use client";

import { useState } from "react";

export type ShelfBook = { isbn: string; title: string; author: string };

const GREEN = "#6a9a7a";

// 文字列から安定した数値を作る（背表紙の高さ・太さを著者ごとに変えるため）
const hash = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
};

export default function BookShelf({
  books,
  memos = {},
}: {
  books: ShelfBook[];
  memos?: Record<string, string>; // ISBN → 一言メモ（任意）
}) {
  const [sel, setSel] = useState<string | null>(null);

  // 著者ごとにまとめる（五十音順）
  const groups: { author: string; books: ShelfBook[] }[] = [];
  for (const b of books) {
    const author = b.author.replace(/,/g, " ").trim() || "—";
    let g = groups.find((x) => x.author === author);
    if (!g) {
      g = { author, books: [] };
      groups.push(g);
    }
    g.books.push(b);
  }
  groups.sort((a, b) => a.author.localeCompare(b.author, "ja"));

  const current = groups.find((g) => g.author === sel) ?? null;

  return (
    // 棚と作品リスト以外（余白）をタップすると選択が外れる
    <div className="min-h-[calc(100svh-10rem)]" onClick={() => setSel(null)}>
      <style>{`@keyframes bookfade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}`}</style>

      {/* 本棚（横スクロール） */}
      <div
        className="flex items-end gap-[5px] overflow-x-auto border-b border-neutral-400 px-2 pt-6"
        style={{ scrollbarWidth: "none" }}
        onClick={(e) => e.stopPropagation()}
      >
        {groups.map((g) => {
          const h = hash(g.author);
          const height = 124 + (h % 5) * 8; // 124〜156
          const width = 24 + ((h >> 3) % 3) * 4; // 24〜32（指で押せる太さ）
          const on = sel === g.author;
          return (
            <button
              key={g.author}
              onClick={(e) => {
                e.stopPropagation();
                setSel(on ? null : g.author);
              }}
              aria-label={g.author}
              className="flex flex-none items-center justify-center overflow-hidden border border-b-0 text-[11px] tracking-[0.25em]"
              style={{
                height,
                width,
                writingMode: "vertical-rl",
                fontFamily: "var(--font-serif)",
                borderColor: on ? GREEN : "#a3a3a3",
                background: on ? "rgba(106,154,122,0.16)" : "transparent",
                color: on ? "#4d7a5d" : "#a3a3a3",
                transform: on ? "translateY(-14px)" : "none",
                transition: "all 0.5s ease",
              }}
            >
              {g.author.replace(/\s+/g, "")}
            </button>
          );
        })}
      </div>

      <p className="mt-5 h-4 text-center text-[11px] tracking-[0.2em] text-neutral-400">
        {current ? "" : "Select an author"}
      </p>

      {/* 選んだ著者の作品 */}
      {current && (
        <div
          key={current.author}
          className="mx-auto mt-6 max-w-xl"
          style={{ animation: "bookfade 0.6s ease both" }}
          onClick={(e) => e.stopPropagation()}
        >
          <h2
            className="mb-4 text-xs tracking-[0.2em]"
            style={{ color: GREEN, fontFamily: "var(--font-serif)" }}
          >
            {current.author}
          </h2>
          <ul>
            {current.books.map((b) => (
              <li key={b.isbn} className="border-t border-neutral-100">
                <a
                  href={`https://www.amazon.co.jp/s?k=${b.isbn}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-4 py-3.5 transition hover:opacity-60"
                >
                  <span className="relative block h-16 w-11 flex-none border border-neutral-200 bg-neutral-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`https://cover.openbd.jp/${b.isbn}.jpg`}
                      alt=""
                      className="absolute inset-0 h-full w-full object-cover"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).style.display = "none";
                      }}
                    />
                  </span>
                  <span className="block">
                    <span
                      className="block text-[15px] font-light tracking-[0.03em] text-neutral-800"
                      style={{ fontFamily: "var(--font-serif)" }}
                    >
                      {b.title.replace(/\.\s*/g, " ")}
                    </span>
                    {memos[b.isbn] && (
                      <span className="mt-1.5 block text-xs leading-relaxed text-neutral-400">
                        {memos[b.isbn]}
                      </span>
                    )}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}