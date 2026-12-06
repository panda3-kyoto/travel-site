import Link from "next/link";
import NotesView, { type NoteItem } from "./NotesView";

export const revalidate = 60;

async function getNotes(): Promise<NoteItem[]> {
  const res = await fetch(
    `https://api.notion.com/v1/databases/${process.env.NOTION_DATABASE_ID}/query`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.NOTION_API_KEY}`,
        "Notion-Version": "2022-06-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        filter: { property: "Published", checkbox: { equals: true } },
        sorts: [{ property: "Date", direction: "descending" }],
        page_size: 100,
      }),
    }
  );
  if (!res.ok) return [];
  const data = await res.json();
  return data.results.map((p: any) => {
    const titleProp = Object.values(p.properties).find((v: any) => v.type === "title") as any;
    return {
      id: p.id,
      title: titleProp?.title?.map((t: any) => t.plain_text).join("") ?? "",
      date: p.properties.Date?.date?.start ?? "",
      tags: (p.properties.Tag?.multi_select ?? []).map((t: any) => t.name as string),
    };
  });
}

export default async function NotesPage() {
  const notes = await getNotes();

  return (
    <main className="min-h-screen bg-white text-neutral-900 px-8 py-8 md:px-12 md:py-10">
      <header className="mb-20 flex items-center justify-between">
        <Link href="/" className="text-sm tracking-[0.12em] uppercase transition-all duration-300 hover:font-semibold">
          Travel Notes
        </Link>
      </header>

      <section>
        <h1 className="text-3xl font-light tracking-[0.04em] mb-16">雑記</h1>
        <NotesView notes={notes} />
      </section>
    </main>
  );
}