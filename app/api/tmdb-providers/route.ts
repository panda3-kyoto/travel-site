import { NextResponse } from "next/server";

// 日本で観られる配信先を返す（データは JustWatch 提供、TMDB 経由）
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id || !/^\d+$/.test(id)) {
    return NextResponse.json({ error: "bad id" }, { status: 400 });
  }

  const apiKey = process.env.TMDB_API_KEY;
  try {
    const res = await fetch(
      `https://api.themoviedb.org/3/movie/${id}/watch/providers?api_key=${apiKey}`,
      { next: { revalidate: 60 * 60 * 12 } }
    );
    if (!res.ok) return NextResponse.json({ flatrate: [], rent: [], link: null });
    const data = await res.json();
    const jp = data?.results?.JP ?? {};
    const names = (list: any): string[] =>
      Array.isArray(list) ? list.map((p: any) => p.provider_name as string) : [];

    // レンタルと購入はまとめて「レンタル・購入」として出す
    const rentBuy = Array.from(new Set([...names(jp.rent), ...names(jp.buy)]));

    return NextResponse.json({
      flatrate: names(jp.flatrate),
      rent: rentBuy,
      link: (jp.link as string | undefined) ?? null,
    });
  } catch {
    return NextResponse.json({ flatrate: [], rent: [], link: null });
  }
}