import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getPublicBundle, origin } from "@/lib/data";
import { text } from "@/lib/domain";
import { BworieyShell } from "@/components/layout/BworieyShell";
import { EnglishBody, EnglishContact } from "@/components/english-portfolio";

export async function generateMetadata() {
  const b = await getPublicBundle();
  const home = b.collections.translations?.data.find(
    (row) => row.source_type === "home",
  );
  return {
    title: home ? text(home.title) : "English Edition",
    description: text(home?.summary),
    robots: { index: !!home, follow: true },
    alternates: {
      canonical: `${origin(b.settings)}/en`,
      languages: {
        id: origin(b.settings),
        en: `${origin(b.settings)}/en`,
      },
    },
  };
}

export default async function EnglishHome() {
  const bundle = await getPublicBundle();
  const rows = bundle.collections.translations?.data || [];
  const home = rows.find((row) => row.source_type === "home");

  return (
    <BworieyShell bundle={bundle}>
      <div className="max-w-5xl mx-auto px-6 sm:px-8 py-16 md:py-24 space-y-16">
        <div className="flex items-center justify-between border-b border-[#000000]/15 dark:border-[#FAF8F5]/15 pb-4">
          <span className="px-2.5 py-1 rounded-[0.4rem] bg-[#C4D94E] text-[#000000] font-mono text-xs uppercase">
            ENGLISH EDITION
          </span>
          <Link
            href="/"
            hrefLang="id"
            className="font-mono text-xs uppercase text-[#F05A28] hover:underline"
          >
            Versi Bahasa Indonesia ↗
          </Link>
        </div>

        {home ? (
          <>
            <section className="space-y-6">
              <EnglishBody row={home} />
            </section>
            {rows.some((row) => row.source_type !== "home") && (
              <section id="work" className="space-y-8 pt-8 border-t border-[#000000]/12 dark:border-[#FAF8F5]/12">
                <div>
                  <span className="font-mono text-xs uppercase tracking-wider text-[#F05A28] block mb-2">
                    Selected work &amp; writing
                  </span>
                  <h2 className="font-hero-display text-4xl sm:text-5xl">
                    Explore the work.
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {rows
                    .filter((row) => row.source_type !== "home")
                    .map((row) => (
                      <article
                        key={text(row.id)}
                        className="p-6 bg-[#FAF8F5] dark:bg-[#252420] border border-[#000000]/15 dark:border-[#FAF8F5]/15 flex flex-col justify-between space-y-4"
                      >
                        <div className="space-y-2">
                          <span className="font-mono text-[10px] uppercase text-[#F05A28]">
                            {text(row.category)}
                          </span>
                          <h3 className="font-editorial text-2xl sm:text-3xl">
                            <Link
                              href={`/en/${text(row.source_type)}/${text(row.slug)}`}
                              className="hover:text-[#F05A28] transition-colors"
                            >
                              {text(row.title)}
                            </Link>
                          </h3>
                          <p className="font-body-editorial text-sm text-[#000000]/75 dark:text-[#FAF8F5]/75">
                            {text(row.summary)}
                          </p>
                        </div>
                        <Link
                          href={`/en/${text(row.source_type)}/${text(row.slug)}`}
                          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase text-[#F05A28] hover:underline"
                        >
                          <span>Read case study</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </Link>
                      </article>
                    ))}
                </div>
              </section>
            )}
            <EnglishContact bundle={bundle} />
          </>
        ) : (
          <section className="py-12 space-y-5 max-w-xl">
            <h1 className="font-hero-display text-4xl sm:text-5xl">
              Translation in progress.
            </h1>
            <p className="font-body-editorial text-base text-[#000000]/75 dark:text-[#FAF8F5]/75">
              The reviewed English portfolio has not been published yet.
            </p>
            <Link
              href="/"
              hrefLang="id"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-[0.5rem] bg-[#F05A28] text-[#FAF8F5] font-mono text-xs uppercase tracking-wider"
            >
              <span>Continue in Indonesian</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </section>
        )}
      </div>
    </BworieyShell>
  );
}
