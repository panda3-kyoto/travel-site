"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const NUMERIC: Record<string, string> = {
  IN: "356", TH: "764", VN: "704", UZ: "860", TJ: "762",
  TR: "792", TW: "158", KH: "116", MY: "458", JP: "392",
  HR: "191", BA: "070", KR: "410", ME: "499", AL: "008", MK: "807",
};

type Props = {
  countryCode: string;
  coordinates: { lat: number; lng: number };
  small?: boolean;
};

type View = {
  vb: string;
  target: string;
  others: string;
  mx: number;
  my: number;
};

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

function buildView(topo: any, countryCode: string, coordinates: { lat: number; lng: number }): View | null {
  const arcs = decodeArcs(topo);
  const geoms: any[] = topo.objects.countries.geometries;
  const targetGeom = geoms.find((g) =>
    countryCode === "XK" ? g.properties?.name === "Kosovo" : g.id === NUMERIC[countryCode]
  );
  if (!targetGeom) return null;

  const tRings = geometryRings(targetGeom, arcs);
  const all = tRings.flat();
  const lats = all.map((p) => p[1]);
  const lons = all.map((p) => p[0]);
  const kx = Math.cos((((Math.min(...lats) + Math.max(...lats)) / 2) * Math.PI) / 180);

  // 経度・緯度 → 平面（緯度に合わせて横を縮める）
  const px = (lon: number) => lon * kx;
  const py = (lat: number) => -lat;

  let x0 = px(Math.min(...lons));
  let x1 = px(Math.max(...lons));
  let y0 = py(Math.max(...lats));
  let y1 = py(Math.min(...lats));
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  let w = (x1 - x0) * 1.7;
  let h = (y1 - y0) * 1.7;
  // 細長い国でも、見える枠が極端にならないようにする
  const minAspect = 1.15;
  const maxAspect = 1.7;
  if (w / h < minAspect) w = h * minAspect;
  if (w / h > maxAspect) h = w / maxAspect;
  x0 = cx - w / 2;
  y0 = cy - h / 2;
  x1 = cx + w / 2;
  y1 = cy + h / 2;

  const path = (rings: number[][][], keep: boolean) =>
    rings
      .filter((ring) => {
        if (keep) return true;
        // 見える範囲に少しでもかかる輪郭だけ使う
        const xs = ring.map((p) => px(p[0]));
        const ys = ring.map((p) => py(p[1]));
        return Math.max(...xs) >= x0 && Math.min(...xs) <= x1 && Math.max(...ys) >= y0 && Math.min(...ys) <= y1;
      })
      .map(
        (ring) =>
          "M" + ring.map((p) => `${px(p[0]).toFixed(2)} ${py(p[1]).toFixed(2)}`).join("L") + "Z"
      )
      .join("");

  const target = path(tRings, true);
  const others = geoms
    .filter((g) => g !== targetGeom)
    .map((g) => path(geometryRings(g, arcs), false))
    .join("");

  return {
    vb: `${x0} ${y0} ${w} ${h}`,
    target,
    others,
    mx: px(coordinates.lng),
    my: py(coordinates.lat),
  };
}

export default function MiniMap({ countryCode, coordinates, small = false }: Props) {
  const router = useRouter();
  const [view, setView] = useState<View | null>(null);
  const [ready, setReady] = useState(false);
  const [hover, setHover] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/world-50m.json")
      .then((r) => r.json())
      .then((topo) => {
        if (!alive) return;
        setView(buildView(topo, countryCode, coordinates));
        requestAnimationFrame(() => alive && setReady(true));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [countryCode, coordinates.lat, coordinates.lng]);

  const width = small ? 180 : 400;
  if (!view) return <div style={{ width }} />;

  // 見える枠の幅に対して、線の太さ・点の大きさをそろえる
  const vw = Number(view.vb.split(" ")[2]);
  const u = vw / width;

  return (
    <div
      style={{
               width,
        pointerEvents: "none",
        opacity: ready ? 1 : 0,
        transition: "opacity 1.2s ease",
        WebkitMaskImage: "radial-gradient(ellipse at center, #000 58%, transparent 100%)",
        maskImage: "radial-gradient(ellipse at center, #000 58%, transparent 100%)",
      }}
    >
      <svg viewBox={view.vb} width="100%" style={{ display: "block", overflow: "hidden" }}>
        {/* まわりの国：ごく薄い線だけ */}
        <path
          d={view.others}
          style={{ pointerEvents: "none" }}
          fill="none"
          stroke="#e4e4e4"
          strokeWidth={0.7 * u}
          strokeLinejoin="round"
        />
        {/* 対象の国：押すと国別ページへ */}
        <path
          d={view.target}
          fill={hover ? "#e6e6e6" : "#f4f4f4"}
          stroke={hover ? "#737373" : "#9b9b9b"}
          strokeWidth={0.9 * u}
          strokeLinejoin="round"
          role="link"
          aria-label="country page"
                    style={{ pointerEvents: "auto", cursor: "pointer", transition: "fill 0.5s ease, stroke 0.5s ease" }}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          onClick={() => router.push(`/country/${countryCode.toLowerCase()}`)}
        />
        {/* 場所：小さな点と、ゆっくり広がる輪 */}
        <circle cx={view.mx} cy={view.my} r={3 * u} fill="#171717" style={{ pointerEvents: "none" }} />
        <circle cx={view.mx} cy={view.my} r={3 * u} fill="none" stroke="#171717" strokeWidth={0.7 * u} style={{ pointerEvents: "none" }}>
          <animate attributeName="r" values={`${3 * u};${11 * u}`} dur="3.2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.55;0" dur="3.2s" repeatCount="indefinite" />
        </circle>
      </svg>
    </div>
  );
}