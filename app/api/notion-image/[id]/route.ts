import { NextResponse } from "next/server";

// Notionにアップロードした画像のURLは約1時間で失効するため、
// 表示のたびに最新のURLを取り直してリダイレクトする。
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const res = await fetch(`https://api.notion.com/v1/blocks/${id}`, {
    headers: {
      Authorization: `Bearer ${process.env.NOTION_API_KEY}`,
      "Notion-Version": "2022-06-28",
    },
    cache: "no-store",
  });
  if (!res.ok) return new NextResponse("not found", { status: 404 });

  const block = await res.json();
  if (block.type !== "image") return new NextResponse("not an image", { status: 400 });

  const url: string | undefined = block.image?.file?.url ?? block.image?.external?.url;
  if (!url) return new NextResponse("no url", { status: 404 });

  return NextResponse.redirect(url, {
    status: 302,
    headers: { "Cache-Control": "public, s-maxage=300, max-age=300" },
  });
}