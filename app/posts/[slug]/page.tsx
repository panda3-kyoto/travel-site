import Link from "next/link";
import { notFound } from "next/navigation";
import { posts, type PhotoItem } from "../../../data/posts";
import MiniMap from "../../components/MiniMap";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return posts.map((post) => ({
    slug: post.slug,
  }));
}

function getWidthClass(size: PhotoItem["size"]) {
  if (size === "small") return "w-[55%]";
  if (size === "medium") return "w-[78%]";
  return "w-full";
}

function getAlignClass(index: number) {
  return index % 2 === 0 ? "ml-0" : "ml-auto";
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) return notFound();

  return (
    <main className="min-h-screen bg-white text-neutral-900 px-8 py-8 md:px-12 md:py-10">
      <header className="mb-20 flex items-center justify-between">
        <Link href="/travel" className="text-sm tracking-[0.12em] uppercase transition-all duration-300 hover:font-semibold">
          Travel
        </Link>
        <Link href="/" className="text-sm text-neutral-500 transition-all duration-300 hover:font-semibold">
          Home
        </Link>
      </header>

      <section className="mb-24 flex gap-16 items-start">
        <div className="max-w-2xl flex-1">
          <Link
            href={`/country/${post.countryCode.toLowerCase()}`}
            className="mb-3 inline-block text-sm text-neutral-400 transition-all duration-300 hover:font-semibold hover:text-neutral-700"
          >
            {post.country}
          </Link>
          <h1 className="text-3xl font-light tracking-[0.04em] md:text-4xl">
            {post.title}
          </h1>
          <div className="mt-8 space-y-4 text-sm leading-8 text-neutral-600">
            {post.intro.map((line, index) => (
              <p key={index}>{line}</p>
            ))}
          </div>
          <div className="mt-10">
            <Link
              href={`/posts/${post.slug}/information`}
              className="inline-block text-sm tracking-[0.14em] uppercase text-neutral-500 transition-all duration-300 hover:font-semibold hover:text-neutral-800"
            >
              Information
            </Link>
          </div>
        </div>

        {post.coordinates && (
          <>
            {/* PC */}
            <div className="hidden md:flex flex-1 justify-end" style={{ marginTop: "-220px" }}>
              <MiniMap
                countryCode={post.countryCode}
                coordinates={post.coordinates}
              />
            </div>

          </>
        )}
      </section>

      <section className="mx-auto max-w-6xl columns-1 gap-x-16 md:columns-2">
        {post.photos.map((photo, index) => (
          <div key={photo.slug} className="mb-16 break-inside-avoid">
            <div className={`${getWidthClass(photo.size)} ${getAlignClass(index)}`}>
              <Link href={`/photos/${post.slug}/${photo.slug}`} className="group block">
                <div className="relative translate-y-0 transition duration-700 ease-in-out group-hover:-translate-y-1">
                  <img
                    src={photo.image}
                    alt={photo.alt}
                    className="block h-auto w-full transition duration-700 group-hover:opacity-95"
                    loading="lazy"
                  />
                </div>
              </Link>
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}