import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getPublicBundle, origin } from "@/lib/data";
import { text } from "@/lib/domain";
import { BworieyShell } from "@/components/layout/BworieyShell";
import { EnglishBody } from "@/components/english-portfolio";

type Props = { params: Promise<{ collection: string; slug: string }> };

async function content(params: Props["params"]) {
  const { collection, slug } = await params;
  if (!["projects", "articles", "playground"].includes(collection)) notFound();
  const bundle = await getPublicBundle();
  const row = bundle.collections.translations?.data.find(
    (r) => r.source_type === collection && r.slug === slug,
  );
  const sourceId =
    row?.[
      (
        {
          projects: "project_id",
          articles: "article_id",
          playground: "playground_id",
        } as Record<string, string>
      )[collection]
    ];
  const source = bundle.collections[collection]?.data.find(
    (item) => item.id === sourceId || item.slug === slug,
  );
  if (!row && !source) notFound();
  return {
    bundle,
    row,
    original: `/${collection}/${text(source?.slug || slug)}`,
    collection,
    slug,
  };
}

export async function generateMetadata({ params }: Props) {
  const { bundle, row, original, collection, slug } = await content(params);
  return {
    title: row ? text(row.title) : "Translation unavailable",
    description: text(row?.summary),
    robots: { index: !!row, follow: true },
    alternates: {
      canonical: `${origin(bundle.settings)}/en/${collection}/${slug}`,
      languages: {
        id: origin(bundle.settings) + original,
        en: `${origin(bundle.settings)}/en/${collection}/${slug}`,
      },
    },
  };
}

export default async function EnglishDetail({ params }: Props) {
  const { bundle, row, original } = await content(params);
  return (
    <BworieyShell bundle={bundle}>
      <article className="max-w-4xl mx-auto px-6 sm:px-8 py-16 md:py-24 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#000000]/15 dark:border-[#FAF8F5]/15 pb-4">
          <Link
            href="/en"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase text-[#000000]/70 dark:text-[#FAF8F5]/70 hover:text-[#F05A28]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>English Edition</span>
          </Link>
          <Link
            href={original}
            hrefLang="id"
            className="font-mono text-xs uppercase text-[#F05A28] hover:underline"
          >
            Indonesian version ↗
          </Link>
        </div>

        {row ? (
          <EnglishBody row={row} />
        ) : (
          <div className="space-y-4">
            <h1 className="font-hero-display text-4xl sm:text-5xl">
              Translation in progress.
            </h1>
            <p className="font-body-editorial text-base text-[#000000]/75 dark:text-[#FAF8F5]/75">
              This page is available in Indonesian while its English translation
              is being reviewed.
            </p>
            <Link
              href={original}
              hrefLang="id"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-[0.5rem] bg-[#F05A28] text-[#FAF8F5] font-mono text-xs uppercase tracking-wider"
            >
              <span>Read the Indonesian version</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </article>
    </BworieyShell>
  );
}
