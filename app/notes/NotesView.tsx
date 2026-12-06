"use client";

import Link from "next/link";
import { useState } from "react";

export type NoteItem = { id: string; title: string; date: string; tags: string[] };

// タグ名は Notion の「Tag」（複数選択）の選択肢と完全に一致させる
const TAGS = [
  { name: "内省", color: "#c9a0a0", part: "心臓" },
  { name: "思考", color: "#8f8fb0", part: "頭" },
  { name: "鑑賞", color: "#c07840", part: "目" },
  { name: "日常", color: "#6a9a7a", part: "手" },
  { name: "散歩・旅", color: "#7090a0", part: "足" },
];
const colorOf = (name: string) => TAGS.find((t) => t.name === name)?.color ?? "#d4d4d4";

export default function NotesView({ notes }: { notes: NoteItem[] }) {
  const [active, setActive] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);

  const toggle = (name: string) => setActive((a) => (a === name ? null : name));

  // 部位ごとの見た目（選択中・ホバー中は色が付く）
  const partProps = (name: string) => {
    const on = active === name || hover === name;
    const color = TAGS.find((t) => t.name === name)!.color;
    // 最初から薄い色を付けておき、触れる／選ぶと濃くなる
    return {
      stroke: color,
      strokeOpacity: on ? 1 : 0.55,
      fill: color,
      fillOpacity: on ? 0.5 : 0.14,
      strokeWidth: on ? 1.5 : 1,
      style: { transition: "all 0.5s ease" },
    };
  };
  const hit = (name: string) => ({
    fill: "transparent",
    style: { cursor: "pointer" } as React.CSSProperties,
    onClick: (e: React.MouseEvent) => {
      e.stopPropagation();
      toggle(name);
    },
    onMouseEnter: () => setHover(name),
    onMouseLeave: () => setHover(null),
  });

  const filtered = active ? notes.filter((n) => n.tags.includes(active)) : notes;

  // 月ごとにまとめる
  const groups: { month: string; items: NoteItem[] }[] = [];
  for (const n of filtered) {
    const month = n.date.slice(0, 7) || "----";
    const g = groups.find((x) => x.month === month);
    if (g) g.items.push(n);
    else groups.push({ month, items: [n] });
  }

  const label = hover ?? active;

  return (
    <div className="flex flex-col gap-12 md:flex-row md:gap-24">
      {/* 人型 */}
      <aside
        className="md:sticky md:top-28 md:self-start flex flex-col items-center md:items-start"
        onClick={() => setActive(null)}
      >
        <svg viewBox="0 0 200 420" className="h-72 md:h-[26rem] w-auto" aria-label="tag selector">
          {/* 頭 */}
          <circle cx="100" cy="50" r="34" {...partProps("思考")} />
          {/* 首・胴・腕・脚（飾り） */}
          <g stroke="#a3a3a3" strokeWidth="1" fill="none">
            <line x1="100" y1="84" x2="100" y2="104" />
            <path d="M64 112 Q100 100 136 112 L130 250 Q100 262 70 250 Z" />
            <path d="M64 114 Q40 160 36 218" />
            <path d="M136 114 Q160 160 164 218" />
            <path d="M78 252 L72 382" />
            <path d="M122 252 L128 382" />
          </g>
          {/* 目 */}
          <circle cx="86" cy="50" r="3.5" {...partProps("鑑賞")} />
          <circle cx="114" cy="50" r="3.5" {...partProps("鑑賞")} />
          {/* 手 */}
          <circle cx="36" cy="230" r="10" {...partProps("日常")} />
          <circle cx="164" cy="230" r="10" {...partProps("日常")} />
          {/* 足 */}
          <ellipse cx="66" cy="394" rx="17" ry="7" {...partProps("散歩・旅")} />
          <ellipse cx="134" cy="394" rx="17" ry="7" {...partProps("散歩・旅")} />
          {/* 心臓 */}
          <path
            d="M112 172 C97 159 97 144 108 144 C111 144 112 147 112 149 C112 147 113 144 116 144 C127 144 127 159 112 172 Z"
            {...partProps("内省")}
          />

          {/* 押せる範囲（透明・少し大きめ） */}
          <circle cx="100" cy="50" r="34" {...hit("思考")} />
          <circle cx="86" cy="50" r="11" {...hit("鑑賞")} />
          <circle cx="114" cy="50" r="11" {...hit("鑑賞")} />
          <circle cx="36" cy="230" r="20" {...hit("日常")} />
          <circle cx="164" cy="230" r="20" {...hit("日常")} />
          <ellipse cx="66" cy="394" rx="26" ry="14" {...hit("散歩・旅")} />
          <ellipse cx="134" cy="394" rx="26" ry="14" {...hit("散歩・旅")} />
          <circle cx="112" cy="158" r="20" {...hit("内省")} />
        </svg>

        <p
          className="mt-4 h-5 text-xs tracking-[0.2em] text-neutral-500"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          {label ?? ""}
        </p>

        {/* 凡例（スマホでも選びやすいように） */}
        <div className="mt-2 flex flex-wrap justify-center gap-x-5 gap-y-2 md:max-w-[15rem] md:justify-start">
          {TAGS.map((t) => (
            <button
              key={t.name}
              onClick={(e) => {
                e.stopPropagation();
                toggle(t.name);
              }}
              className={`flex items-center gap-2 text-xs tracking-[0.08em] transition-all duration-300 hover:font-semibold ${
                active === t.name ? "font-semibold text-neutral-900" : "text-neutral-500"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: t.color }} />
              {t.name}
            </button>
          ))}
        </div>
        {active && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setActive(null);
            }}
            className="mt-4 text-xs tracking-[0.12em] uppercase text-neutral-400 transition-all duration-300 hover:text-neutral-900 hover:font-semibold"
          >
            すべて
          </button>
        )}
      </aside>

      {/* 月別一覧 */}
      <div className="max-w-xl flex-1">
        {groups.length === 0 && (
          <p className="text-sm text-neutral-400">この種類の雑記はまだありません。</p>
        )}
        {groups.map((g) => (
          <section key={g.month} className="mb-12">
            <p className="mb-3 text-xs tracking-[0.2em] text-neutral-400">
              {g.month === "----" ? "" : `${g.month.slice(0, 4)} . ${g.month.slice(5)}`}
            </p>
            <div className="border-t border-neutral-200">
              {g.items.map((n) => (
                <Link
                  key={n.id}
                  href={`/notes/${n.id}`}
                  className="group flex items-baseline gap-5 border-b border-neutral-100 py-3"
                >
                  <span className="flex-1 text-base font-light tracking-[0.03em] text-neutral-800 transition-all duration-300 group-hover:font-normal">
                    {n.title}
                  </span>
                  <span className="flex gap-1.5">
                    {n.tags.map((t) => (
                      <span key={t} className="h-1.5 w-1.5 rounded-full" style={{ background: colorOf(t) }} />
                    ))}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}