import Link from "next/link";
import type { ProductCard } from "@/lib/data";
import { srcSet, webp } from "@/lib/images";

type Cat = { slug: string; name: string; description: string; count: number };
type Labels = { shopNow: string; items: (n: number) => string };

function Photo({ p, className = "", sizes, locale }: { p?: ProductCard; className?: string; sizes: string; locale: string }) {
  if (!p) return <div className={`bg-surface ${className}`} />;
  return (
    <Link href={`/${locale}/product/${p.slug}`} className={`group relative block overflow-hidden bg-surface ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={webp(p.image, 480)}
        srcSet={srcSet(p.image)}
        sizes={sizes}
        alt={[p.brand, p.name].filter(Boolean).join(" – ")}
        loading="lazy"
        decoding="async"
        className="size-full object-cover transition duration-700 ease-out-quint group-hover:scale-[1.04]"
      />
    </Link>
  );
}

function Heading({ cat, labels, locale, className = "" }: { cat: Cat; labels: Labels; locale: string; className?: string }) {
  return (
    <div className={className}>
      <h2 id={`c-${cat.slug}`} className="font-display text-[clamp(2.75rem,6vw,5rem)] font-light leading-none text-ink">{cat.name}</h2>
      <p className="mt-4 max-w-sm text-lg text-graphite">{cat.description}</p>
      <div className="mt-7 flex items-center gap-5">
        <Link
          href={`/${locale}/category/${cat.slug}`}
          className="inline-flex h-12 items-center rounded-full border border-ink px-7 font-semibold text-ink transition hover:bg-ink hover:text-paper"
        >
          {labels.shopNow}
        </Link>
        <span className="text-sm text-mute">{labels.items(cat.count)}</span>
      </div>
    </div>
  );
}

/*
  Five categories, five compositions — each built around how that product photographs:
  tracksuits = full sets, one hero + a stacked pair · jackets = a rail you scroll sideways ·
  shoes = a tight trio · tops = an offset collage · jeans = a row of tall, narrow legs.
*/
export function CategoryShowcase({
  cats,
  products,
  labels,
  locale,
}: {
  cats: Cat[];
  products: Record<string, ProductCard[]>;
  labels: Labels;
  locale: string;
}) {
  return (
    <div id="categories" className="space-y-24 py-20 sm:space-y-32 sm:py-28">
      {cats.map((cat) => {
        const ps = products[cat.slug] ?? [];
        switch (cat.slug) {
          case "tracksuits":
            return (
              <section key={cat.slug} aria-labelledby={`c-${cat.slug}`} className="mx-auto grid max-w-7xl items-end gap-6 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8">
                <Heading cat={cat} labels={labels} locale={locale} className="lg:col-span-4 lg:pb-8" />
                <Photo p={ps[0]} locale={locale} sizes="(min-width:1024px) 40vw, 100vw" className="aspect-[3/4] lg:col-span-5" />
                <div className="grid grid-cols-2 gap-4 lg:col-span-3 lg:grid-cols-1">
                  <Photo p={ps[1]} locale={locale} sizes="(min-width:1024px) 22vw, 50vw" className="aspect-[3/4]" />
                  <Photo p={ps[2]} locale={locale} sizes="(min-width:1024px) 22vw, 50vw" className="aspect-[3/4]" />
                </div>
              </section>
            );
          case "jackets":
            return (
              <section key={cat.slug} aria-labelledby={`c-${cat.slug}`} className="border-y border-hairline bg-surface py-14 sm:py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6">
                  <Heading cat={cat} labels={labels} locale={locale} />
                </div>
                <div className="mt-10 overflow-x-auto overscroll-x-contain [scrollbar-width:none]">
                  <ul className="flex w-max snap-x snap-mandatory gap-4 px-4 sm:px-6 lg:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))]">
                    {ps.slice(0, 8).map((p) => (
                      <li key={p.id} className="w-[62vw] shrink-0 snap-start sm:w-72">
                        <Photo p={p} locale={locale} sizes="(min-width:640px) 18rem, 62vw" className="aspect-[3/4]" />
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            );
          case "shoes":
            return (
              <section key={cat.slug} aria-labelledby={`c-${cat.slug}`} className="mx-auto max-w-7xl px-4 sm:px-6">
                <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
                  <div className="grid grid-cols-2 gap-4 lg:col-span-8 lg:grid-cols-3">
                    <Photo p={ps[0]} locale={locale} sizes="(min-width:1024px) 22vw, 50vw" className="col-span-2 aspect-square lg:col-span-1 lg:aspect-[4/5]" />
                    <Photo p={ps[1]} locale={locale} sizes="(min-width:1024px) 22vw, 50vw" className="aspect-[4/5] lg:mt-16" />
                    <Photo p={ps[2]} locale={locale} sizes="(min-width:1024px) 22vw, 50vw" className="aspect-[4/5]" />
                  </div>
                  <Heading cat={cat} labels={labels} locale={locale} className="self-center lg:col-span-4" />
                </div>
              </section>
            );
          case "tops":
            return (
              <section key={cat.slug} aria-labelledby={`c-${cat.slug}`} className="mx-auto max-w-7xl px-4 sm:px-6">
                <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
                  <Heading cat={cat} labels={labels} locale={locale} className="self-center lg:col-span-4" />
                  <div className="relative grid grid-cols-6 gap-4 lg:col-span-8">
                    <Photo p={ps[0]} locale={locale} sizes="(min-width:1024px) 34vw, 66vw" className="col-span-4 aspect-[4/5]" />
                    <div className="col-span-2 flex flex-col gap-4 pt-10 lg:pt-24">
                      <Photo p={ps[1]} locale={locale} sizes="(min-width:1024px) 17vw, 33vw" className="aspect-[3/4]" />
                      <Photo p={ps[2]} locale={locale} sizes="(min-width:1024px) 17vw, 33vw" className="aspect-[3/4]" />
                    </div>
                  </div>
                </div>
              </section>
            );
          default: // pants: tall narrow legs side by side
            return (
              <section key={cat.slug} aria-labelledby={`c-${cat.slug}`} className="mx-auto max-w-7xl px-4 sm:px-6">
                <Heading cat={cat} labels={labels} locale={locale} className="max-w-xl" />
                <div className="mt-10 grid grid-cols-3 gap-3 sm:grid-cols-5 sm:gap-4">
                  {ps.slice(0, 5).map((p, i) => (
                    <Photo
                      key={p.id}
                      p={p}
                      locale={locale}
                      sizes="(min-width:640px) 20vw, 33vw"
                      className={`aspect-[9/20] ${i > 2 ? "hidden sm:block" : ""} ${i % 2 ? "sm:mt-10" : ""}`}
                    />
                  ))}
                </div>
              </section>
            );
        }
      })}
    </div>
  );
}
