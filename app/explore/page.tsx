"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { posts } from "../../data/posts";

// 国コード → 国の数字ID（world-50m.json 側のID）
const NUMERIC: Record<string, string> = {
  IN: "356", TH: "764", VN: "704", UZ: "860", TJ: "762",
  TR: "792", TW: "158", KH: "116", MY: "458", JP: "392",
  HR: "191", BA: "070", KR: "410", ME: "499", AL: "008", MK: "807",
};

type Shape = {
  code: string;
  name: string;
  d: string;
  w: number;
  h: number;
  cover: string;
};

// 国ごとに、最初の記事のカバー写真を1枚だけ使う
const countries = Object.values(
  posts.reduce((acc, p) => {
    if (!acc[p.countryCode]) acc[p.countryCode] = { code: p.countryCode, name: p.country, cover: p.cover };
    return acc;
  }, {} as Record<string, { code: string; name: string; cover: string }>)
);

// TopoJSON（world-atlas）を、自前で座標に戻す
function decodeArcs(topo: any): number[][][] {
  const { scale, translate } = topo.transform;
  return topo.arcs.map((arc: number[][]) => {
    let x = 0;
    let y = 0;
    return arc.map(([dx, dy]) => {
      x += dx;
      y += dy;
      return [x * scale[0] + translate[0], y * scale[1] + translate[1]];
    });
  });
}

function ringCoords(ring: number[], arcs: number[][][]): number[][] {
  const out: number[][] = [];
  for (const i of ring) {
    const pts = i >= 0 ? arcs[i] : [...arcs[~i]].reverse();
    out.push(...(out.length ? pts.slice(1) : pts));
  }
  return out;
}

function geometryRings(geom: any, arcs: number[][][]): number[][][] {
  const polys = geom.type === "Polygon" ? [geom.arcs] : geom.arcs;
  return polys.flatMap((poly: number[][]) => poly.map((ring) => ringCoords(ring, arcs)));
}

export default function ExplorePage() {
  const router = useRouter();
  const [shapes, setShapes] = useState<Shape[]>([]);
  const [isTouch, setIsTouch] = useState(false);
  const [sel, setSel] = useState<string | null>(null); // タッチ端末で、1回タップされた国
  const els = useRef<(HTMLDivElement | null)[]>([]);
  const st = useRef<{ x: number; y: number; vx: number; vy: number; paused: boolean }[]>([]);

  // タッチ端末かどうか
  useEffect(() => {
    setIsTouch(window.matchMedia("(hover: none)").matches);
  }, []);

  // 余白をタップしたら選択を解除（ReactのstopPropagationが効くので、windowで受ける）
  useEffect(() => {
    if (!isTouch) return;
    const off = () => setSel(null);
    window.addEventListener("click", off);
    return () => window.removeEventListener("click", off);
  }, [isTouch]);

  // 選択中の国だけ止める（解除したらまた漂い出す）
  useEffect(() => {
    if (!isTouch) return;
    shapes.forEach((s, i) => {
      if (st.current[i]) st.current[i].paused = s.code === sel;
    });
  }, [sel, shapes, isTouch]);

  // 国の輪郭を作る
  useEffect(() => {
    let alive = true;
    fetch("/world-50m.json")
      .then((r) => r.json())
      .then((topo) => {
        if (!alive) return;
        const arcs = decodeArcs(topo);
        const geoms: any[] = topo.objects.countries.geometries;
        const isMobile = window.innerWidth < 768;
        const base = isMobile ? 150 : 210;

        const built = countries
          .map((c) => {
            const geom = geoms.find((g) =>
              c.code === "XK" ? g.properties?.name === "Kosovo" : g.id === NUMERIC[c.code]
            );
            if (!geom) return null;
            const rings = geometryRings(geom, arcs);
            const all = rings.flat();
            const lats = all.map((p) => p[1]);
            const latMid = (Math.min(...lats) + Math.max(...lats)) / 2;
            const kx = Math.cos((latMid * Math.PI) / 180);
            const xs = all.map((p) => p[0] * kx);
            const ys = all.map((p) => -p[1]);
            const minX = Math.min(...xs);
            const minY = Math.min(...ys);
            const spanX = Math.max(...xs) - minX;
            const spanY = Math.max(...ys) - minY;
            return { c, rings, kx, minX, minY, spanX, spanY };
          })
          .filter(Boolean) as any[];

        // 大きい国は大きく、小さい国は小さく（ただし差は控えめに）
        const maxSpan = Math.max(...built.map((b) => Math.max(b.spanX, b.spanY)));
        const result: Shape[] = built.map((b) => {
          const span = Math.max(b.spanX, b.spanY);
          const size = base * Math.max(0.5, Math.pow(span / maxSpan, 0.4));
          const k = size / span;
          const d = b.rings
            .map(
              (ring: number[][]) =>
                "M" +
                ring
                  .map(
                    (p) =>
                      `${((p[0] * b.kx - b.minX) * k).toFixed(1)} ${((-p[1] - b.minY) * k).toFixed(1)}`
                  )
                  .join("L") +
                "Z"
            )
            .join("");
          return {
            code: b.c.code,
            name: b.c.name,
            d,
            w: b.spanX * k,
            h: b.spanY * k,
            cover: b.c.cover,
          };
        });
        setShapes(result);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  // ゆっくり漂わせる（DOMを直接動かす）
  useEffect(() => {
    if (shapes.length === 0) return;
    const W = window.innerWidth;
    const H = window.innerHeight;
    st.current = shapes.map((s) => ({
      x: Math.random() * Math.max(1, W - s.w),
      y: 110 + Math.random() * Math.max(1, H - 140 - s.h),
      vx: (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.35),
      vy: (Math.random() < 0.5 ? -1 : 1) * (0.2 + Math.random() * 0.3),
      paused: false,
    }));

    let raf = 0;
    const tick = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      shapes.forEach((s, i) => {
        const o = st.current[i];
        if (!o) return;
        if (!o.paused) {
          o.x += o.vx;
          o.y += o.vy;
          if (o.x < 0) { o.x = 0; o.vx = Math.abs(o.vx); }
          if (o.x + s.w > w) { o.x = w - s.w; o.vx = -Math.abs(o.vx); }
          if (o.y < 110) { o.y = 110; o.vy = Math.abs(o.vy); }
          if (o.y + s.h > h - 24) { o.y = h - 24 - s.h; o.vy = -Math.abs(o.vy); }
        }
        const el = els.current[i];
        if (el) el.style.transform = `translate3d(${o.x}px, ${o.y}px, 0)`;
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [shapes]);

  return (
    <main className="fixed inset-0 overflow-hidden bg-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between px-8 pt-[6.2rem] md:px-12 md:pt-[6.2rem]">
        <h1 className="text-sm uppercase tracking-[0.12em] text-neutral-900">Explore</h1>
        <Link
          href="/travel"
          className="pointer-events-auto text-sm text-neutral-500 transition-all duration-300 hover:font-semibold"
        >
          Travel
        </Link>
      </div>

      {shapes.map((s, i) => {
        const on = isTouch && sel === s.code;
        return (
          <div
            key={s.code}
            ref={(el) => {
              els.current[i] = el;
            }}
            className="group pointer-events-none absolute left-0 top-0"
            style={{ width: s.w, height: s.h, willChange: "transform" }}
          >
            <svg width={s.w} height={s.h} viewBox={`0 0 ${s.w} ${s.h}`} className="overflow-visible">
              <defs>
                <clipPath id={`clip-${s.code}`}>
                  <path d={s.d} />
                </clipPath>
              </defs>
              <image
                href={s.cover}
                width={s.w}
                height={s.h}
                preserveAspectRatio="xMidYMid slice"
                clipPath={`url(#clip-${s.code})`}
              />
              {/* 白のかぶせ（PCは触れると薄くなる／スマホは1回目のタップで消える）。押せるのは国の形の中だけ */}
              <path
                d={s.d}
                className={`cursor-pointer fill-white transition-all duration-500 ${
                  on ? "opacity-0" : "opacity-40 group-hover:opacity-10"
                }`}
                style={{ pointerEvents: "auto", stroke: "#a3a3a3", strokeWidth: 0.8, strokeLinejoin: "round" }}
                onMouseEnter={() => {
                  if (!isTouch && st.current[i]) st.current[i].paused = true;
                }}
                onMouseLeave={() => {
                  if (!isTouch && st.current[i]) st.current[i].paused = false;
                }}
                onClick={(e) => {
                  if (isTouch) {
                    e.stopPropagation();
                    if (sel === s.code) {
                      router.push(`/country/${s.code.toLowerCase()}`);
                    } else {
                      setSel(s.code);
                    }
                    return;
                  }
                  router.push(`/country/${s.code.toLowerCase()}`);
                }}
              />
            </svg>
            <p
              className={`pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap text-[11px] uppercase tracking-[0.2em] text-neutral-500 transition-opacity duration-500 ${
                on ? "opacity-100" : "opacity-0 group-hover:opacity-100"
              }`}
              style={{ fontFamily: "var(--font-serif)" }}
            >
              {s.name}
            </p>
          </div>
        );
      })}
    </main>
  );
}