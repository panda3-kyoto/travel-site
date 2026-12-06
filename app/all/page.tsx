import Image from "next/image";
import Link from "next/link";
import { posts } from "../../data/posts";

const countryOrder: string[] = [];
const groupedByCountry: Record<string, typeof posts> = {};

for (const post of posts) {
  if (!groupedByCountry[post.country]) {
    groupedByCountry[post.country] = [];
    countryOrder.push(post.country);
  }
  groupedByCountry[post.country].push(post);
}

export default function AllPage() {
  return (
    <main className="min-h-screen bg-white text-neutral-900 px-6 py-6 md:px-8 md:py-8">
      <header className="mb-10 flex items-center justify-between">
        <h1 className="text-sm tracking-[0.12em] uppercase">All</h1>
        <Link href="/world-map" className="text-sm text-neutral-500 transition-all duration-300 hover:font-semibold">World Map</Link>
      </header>

      {/* PC：グリッドレイアウト */}
      <section className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
        {posts.map((post, index) => (
          <Link key={post.slug} href={`/posts/${post.slug}`} className="group block">
            <div className="relative aspect-[3/2] overflow-hidden bg-neutral-100">
              <div
                className="absolute inset-0 drift"
                style={{
                  animationDuration: `${12 + index * 2}s`,
                  animationDelay: `${index * 0.4}s`,
                }}
              >
                <Image
                  src={post.cover}
                  alt={post.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 1200px) 50vw, 33vw"
                  priority={index === 0}
                />
              </div>
              <div className="absolute inset-0 bg-black/10 transition-colors duration-700 group-hover:bg-black/40" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <h2 className="text-white/80 text-lg tracking-[0.08em] font-light">{post.title}</h2>
                  <p className="mt-1 text-white/60 text-sm tracking-[0.06em]">{post.country}</p>
                </div>
              </div>
            </div>
          </Link>
        ))}
      </section>

      {/* スマホ：国別横スクロール */}
      <div className="md:hidden space-y-10">
        {countryOrder.map((country) => (
          <section key={country}>
            <p className="text-xs text-neutral-400 tracking-[0.12em] uppercase mb-4">
              {country}
            </p>
            <div
              className="flex gap-3 overflow-x-auto pb-2"
              style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
              {groupedByCountry[country].map((post, index) => (
                <Link
                  key={post.slug}
                  href={`/posts/${post.slug}`}
                  className="group flex-shrink-0 block"
                  style={{ width: "60vw" }}
                >
                  <div className="relative aspect-[3/2] overflow-hidden bg-neutral-100">
                    <div
                      className="absolute inset-0 drift"
                      style={{
                        animationDuration: `${12 + index * 2}s`,
                        animationDelay: `${index * 0.4}s`,
                      }}
                    >
                      <Image
                        src={post.cover}
                        alt={post.title}
                        fill
                        className="object-cover"
                        sizes="60vw"
                      />
                    </div>
                    <div className="absolute inset-0 bg-black/10 transition-colors duration-700 group-hover:bg-black/40" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <h2 className="text-white/80 text-sm tracking-[0.08em] font-light">
                          {post.title}
                        </h2>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
