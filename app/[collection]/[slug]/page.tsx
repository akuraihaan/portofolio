import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getPublicBundle, origin } from "@/lib/data";
import { publicClient } from "@/lib/supabase/server";
import { safeHref, strings, text, titleOf } from "@/lib/domain";
import { BworieyShell } from "@/components/layout/BworieyShell";
import { ProjectImageViewer } from "@/components/projects/ProjectImageViewer";
import { ArticleContent } from "@/components/article-content";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ collection: string; slug: string }>;
  searchParams: Promise<{ from?: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { collection, slug } = await params;
  const b = await getPublicBundle();
  const r = b.collections[collection]?.data.find((row) => row.slug === slug);
  if (!r) return { robots: { index: false, follow: false } };

  const image = safeHref(r.og_image_url || r.cover_url || r.thumbnail_url || r.image_url);
  const translation = b.collections.translations?.data.find(
    (row) =>
      row.project_id === r.id ||
      row.article_id === r.id ||
      row.playground_id === r.id,
  );

  return {
    title: text(r.seo_title) || titleOf(r),
    description: text(r.meta_description || r.summary || r.excerpt || r.description),
    alternates: {
      canonical: `${origin(b.settings)}/${collection}/${slug}`,
      ...(translation
        ? {
            languages: {
              id: `${origin(b.settings)}/${collection}/${slug}`,
              en: `${origin(b.settings)}/en/${collection}/${text(translation.slug)}`,
            },
          }
        : {}),
    },
    openGraph: {
      title: `${titleOf(r)} · bworiey`,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function CollectionEntryPage({ params }: Props) {
  const { collection, slug } = await params;
  if (!["projects", "articles", "playground"].includes(collection)) notFound();

  const b = await getPublicBundle();
  if (b.collections[collection]?.error) {
    throw new Error("Konten tidak dapat dimuat.");
  }

  const row = b.collections[collection]?.data.find((r) => r.slug === slug);
  if (!row) {
    const { data } = await publicClient()
      .from("slug_redirects")
      .select("target_id")
      .eq("module", collection)
      .eq("old_slug", slug)
      .maybeSingle();
    const current = b.collections[collection]?.data.find(
      (r) => r.id === data?.target_id,
    );
    if (current) {
      permanentRedirect(`/${collection}/${text(current.slug)}`);
    }
    notFound();
  }

  const title = titleOf(row);
  const category = text(row.category) || (collection === "articles" ? "Artikel" : "Playground");
  const date = text(row.published_at || row.created_at).slice(0, 10);
  const coverUrl = safeHref(row.thumbnail_url || row.image_url || row.cover_url);
  const tags = strings(row.tags || row.technologies);
  const externalLink = safeHref(row.link_url || row.project_url);
  const content = text(row.content || row.description || row.excerpt);

  const translations = (b.collections.translations?.data || []).filter(
    (item) =>
      item.project_id === row.id ||
      item.article_id === row.id ||
      item.playground_id === row.id,
  );

  return (
    <BworieyShell bundle={b}>
      <article className="max-w-4xl mx-auto px-6 sm:px-8 pt-8 pb-24">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <Link
            href={`/${collection}`}
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#000000]/70 dark:text-[#FAF8F5]/70 hover:text-[#F05A28]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke {collection === "articles" ? "Artikel" : "Playground"}</span>
          </Link>

          {translations.map((item) => (
            <Link
              key={text(item.id)}
              href={`/en/${collection}/${text(item.slug)}`}
              hrefLang="en"
              className="font-mono text-xs uppercase text-[#F05A28] hover:underline"
            >
              Read in English ↗
            </Link>
          ))}
        </div>

        <header className="space-y-4 pb-8 mb-10 border-b border-[#000000]/15 dark:border-[#FAF8F5]/15">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <span className="px-2.5 py-1 rounded-[0.4rem] bg-[#C4D94E] text-[#000000] uppercase">
              {category}
            </span>
            {date && (
              <span className="text-[#000000]/60 dark:text-[#FAF8F5]/60">{date}</span>
            )}
          </div>

          <h1 className="font-hero-display text-[clamp(2.4rem,5.5vw,4.4rem)] leading-[1.06]">
            {title}
          </h1>

          {text(row.excerpt) && (
            <p className="font-editorial italic text-xl text-[#000000]/75 dark:text-[#FAF8F5]/75">
              {text(row.excerpt)}
            </p>
          )}

          {externalLink && (
            <div className="pt-2">
              <a
                href={externalLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[0.5rem] bg-[#F05A28] text-[#FAF8F5] font-mono text-xs uppercase tracking-wider"
              >
                <span>Buka Tautan</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </header>

        {coverUrl && <ProjectImageViewer src={coverUrl} alt={title} />}

        <div className="prose prose-lg max-w-none font-body-editorial text-[#000000]/85 dark:text-[#FAF8F5]/85">
          <ArticleContent source={content} />
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-12 pt-8 border-t border-[#000000]/15 dark:border-[#FAF8F5]/15">
            {tags.map((t) => (
              <span
                key={t}
                className="font-mono text-xs px-2.5 py-1 bg-[#FFD4C2]/70 dark:bg-[#252420]"
              >
                #{t}
              </span>
            ))}
          </div>
        )}
      </article>
    </BworieyShell>
  );
}
