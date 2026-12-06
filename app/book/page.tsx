"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import BookShelf from "./BookShelf";

type Book = {
  isbn: string;
  title: string;
  author: string;
};

// ISBN-13(ハイフンなし)をここに追加
const isbns: string[] = [
  "9784062749046",
  "9784062749053", // ダンス
  "9784062002417",
  "9784022607744", // インド
  "9784101235295",
  "9784101235301", // 深夜
  "9784048726306",
  "9784048727150", // 尾崎
  "9784167667023",
  "9784103834120", // ばなな
  "9784904855027", // ハンガン
  "9784093886444", // タヒ
];

// 一言メモ（任意）:  "ISBN": "メモ",
const memos: Record<string, string> = {};

export default function BookPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooks = async () => {
      if (isbns.length === 0) {
        setLoading(false);
        return;
      }
      const res = await fetch(`/api/books?isbns=${isbns.join(",")}`);
      const data = await res.json();
      setBooks(Array.isArray(data) ? data.filter((b: any) => !b.error) : []);
      setLoading(false);
    };
    fetchBooks();
  }, []);

  return (
    <main className="min-h-screen bg-white text-neutral-900 px-8 py-8 md:px-12 md:py-10">
      <header className="mb-16 flex items-center justify-between">
        <h1 className="text-sm tracking-[0.12em] uppercase">Book</h1>
        <Link href="/daily" className="text-sm text-neutral-500 transition-all duration-300 hover:font-semibold">Daily</Link>
      </header>

      {loading ? (
        <p className="text-xs text-neutral-400 tracking-[0.1em]">Loading...</p>
      ) : (
        <section className="max-w-2xl">
          <BookShelf books={books} memos={memos} />
        </section>
      )}
    </main>
  );
}