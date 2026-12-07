import Link from "next/link";
import { notFound } from "next/navigation";
import { posts } from "../../../data/posts";
import CountryCarousel from "./CountryCarousel";

type Props = {
  params: Promise<{ code: string }>;
};

export function generateStaticParams() {
  const codes = [...new Set(posts.map((p) => p.countryCode.toLowerCase()))];
  return codes.map((code) => ({ code }));
}

export default async function CountryPage({ params }: Props) {
  const { code } = await params;
  const countryPosts = posts.filter(
    (p) => p.countryCode.toLowerCase() === code.toLowerCase()
  );
  if (countryPosts.length === 0) return notFound();
  const countryName = countryPosts[0].country;

  const items = countryPosts.map((p) => ({
    slug: p.slug,
    title: p.title,
    cover: p.cover,
    excerpt: p.excerpt,
  }));

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-white px-4 py-10 md:px-24 md:py-12">
      <header className="mb-10 flex items-center justify-between md:mb-12">
        <h1 className="text-sm tracking-[0.12em] uppercase">{countryName}</h1>
        <Link
          href="/"
          className="text-sm text-neutral-500 transition-all duration-300 hover:font-semibold"
        >
          Home
        </Link>
      </header>
      <CountryCarousel items={items} country={countryName} />
    </main>
  );
}