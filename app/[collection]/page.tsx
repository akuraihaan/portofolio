import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Award, ExternalLink } from "lucide-react";
import { getPublicBundle, origin } from "@/lib/data";
import { modules, safeHref, strings, text } from "@/lib/domain";
import {
  mapBundleArticles,
  mapBundleCertificates,
  mapBundleEducations,
  mapBundleExperiences,
  mapBundleIdentity,
  mapBundleProjects,
  mapBundleSkills,
} from "@/lib/portfolio-mappers";
import { BworieyShell } from "@/components/layout/BworieyShell";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Skills } from "@/components/sections/Skills";
import { Experience } from "@/components/sections/Experience";
import { Certificates } from "@/components/sections/Certificates";
import { Articles } from "@/components/sections/Articles";

export const dynamic = "force-dynamic";

const ALLOWED_COLLECTIONS = [
  "about",
  "contact",
  "skills",
  "experiences",
  "educations",
  "certificates",
  "articles",
  "achievements",
  "playground",
] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ collection: string }>;
}) {
  const { collection } = await params;
  if (!ALLOWED_COLLECTIONS.includes(collection as (typeof ALLOWED_COLLECTIONS)[number])) {
    return { title: "Halaman Tidak Ditemukan", robots: { index: false, follow: false } };
  }

  const bundle = await getPublicBundle();
  const identity = mapBundleIdentity(bundle);
  const titleMap: Record<string, string> = {
    about: "Tentang",
    contact: "Kontak",
    experiences: "Pengalaman & Pendidikan",
    educations: "Riwayat Pendidikan",
  };
  const title = titleMap[collection] || modules[collection]?.label || "Arsip";
  const section = bundle.collections.sections?.data.find(
    (row) => row.section_key === collection,
  );
  const description =
    text(section?.description) || `${title} · ${identity.ownerName}`;
  const url = `${origin(bundle.settings)}/${collection}`;
  const image = safeHref(bundle.settings.og_image_url);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} · bworiey`,
      description,
      url,
      locale: "id_ID",
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ collection: string }>;
}) {
  const { collection } = await params;

  if (!ALLOWED_COLLECTIONS.includes(collection as (typeof ALLOWED_COLLECTIONS)[number])) {
    notFound();
  }

  const bundle = await getPublicBundle();
  const identity = mapBundleIdentity(bundle);
  const projects = mapBundleProjects(bundle, { allowFallback: true });
  const skills = mapBundleSkills(bundle);
  const experiences = mapBundleExperiences(bundle, { allowFallback: true });
  const educations = mapBundleEducations(bundle);
  const certificates = mapBundleCertificates(bundle, { allowFallback: true });
  const articles = mapBundleArticles(bundle, { allowFallback: false });

  const renderContent = () => {
    switch (collection) {
      case "about":
        return (
          <>
            <About
              ownerName={identity.ownerName}
              stats={{
                projectsCount: projects.length,
                certificatesCount: certificates.length,
                gpa: "3.54",
                graduationYear: "2026",
              }}
            />
            <Experience experiences={experiences} educations={educations} />
          </>
        );
      case "contact":
        return (
          <Contact
            ownerEmail={identity.ownerEmail}
            ownerLocation={identity.ownerLocation}
          />
        );
      case "skills":
        return <Skills dynamicSkills={skills} projects={projects} />;
      case "experiences":
      case "educations":
        return <Experience experiences={experiences} educations={educations} />;
      case "certificates":
        return <Certificates certificates={certificates} />;
      case "articles":
        return articles.length > 0 ? (
          <Articles articles={articles} linkToArchive={false} />
        ) : (
          <section className="max-w-4xl mx-auto px-6 sm:px-8 py-24 text-center space-y-5">
            <span className="inline-block px-3 py-1 rounded-[0.5rem] bg-[#C4D94E] text-[#000000] font-mono text-xs uppercase">
              RISET &amp; CATATAN
            </span>
            <h1 className="font-hero-display text-4xl sm:text-5xl">
              Belum ada artikel yang dipublikasikan.
            </h1>
            <p className="font-body-editorial text-sm sm:text-base text-[#000000]/70 dark:text-[#FAF8F5]/70 max-w-md mx-auto">
              Artikel riset dan catatan teknis dapat ditambahkan kapan saja melalui Admin Panel.
            </p>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-[0.5rem] bg-[#F05A28] text-[#FAF8F5] font-mono text-xs uppercase tracking-wider"
            >
              <span>Jelajahi Studi Kasus Proyek</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </section>
        );
      case "achievements":
      case "playground": {
        const rows = bundle.collections[collection]?.data || [];
        return (
          <section className="max-w-6xl mx-auto px-6 sm:px-8 py-16 md:py-24">
            <div className="mb-10 space-y-4">
              <Link
                href="/"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#000000]/65 dark:text-[#FAF8F5]/65 hover:text-[#F05A28]"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Beranda</span>
              </Link>
              <span className="inline-block px-2.5 py-1 rounded-[0.5rem] bg-[#C4D94E] text-[#000000] font-mono text-xs uppercase">
                {modules[collection]?.label}
              </span>
              <h1 className="font-hero-display text-4xl sm:text-6xl">
                {modules[collection]?.label}
              </h1>
            </div>

            {rows.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {rows.map((row) => {
                  const rowSlug = text(row.slug);
                  const linkUrl = safeHref(row.link_url);
                  const cover = safeHref(row.image_url);
                  const tags = strings(row.technologies);
                  return (
                    <article
                      key={text(row.id)}
                      className="p-6 bg-[#FAF8F5] dark:bg-[#252420] border border-[#000000]/15 dark:border-[#FAF8F5]/15 flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        {cover && (
                          <div className="aspect-[16/10] w-full overflow-hidden bg-[#1A1917] mb-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={cover}
                              alt={text(row.title)}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex items-center gap-2 font-mono text-[11px] text-[#F05A28] uppercase">
                          <Award className="w-3.5 h-3.5" />
                          <span>
                            {text(row.organizer || row.category || modules[collection]?.label)}
                          </span>
                        </div>
                        <h2 className="font-editorial text-2xl sm:text-3xl">
                          {text(row.title)}
                        </h2>
                        {text(row.result) && (
                          <p className="font-mono text-xs text-[#000000]/70 dark:text-[#FAF8F5]/70">
                            {text(row.result)}
                          </p>
                        )}
                        {text(row.description) && (
                          <p className="font-body-editorial text-sm text-[#000000]/80 dark:text-[#FAF8F5]/80">
                            {text(row.description)}
                          </p>
                        )}
                        {tags.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {tags.map((t) => (
                              <span
                                key={t}
                                className="font-mono text-[10px] px-2 py-0.5 bg-[#FFD4C2]/65 dark:bg-[#1A1917]"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-3 pt-2">
                        {collection === "playground" && rowSlug && (
                          <Link
                            href={`/playground/${rowSlug}`}
                            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase text-[#F05A28] hover:underline"
                          >
                            <span>Buka Detail</span>
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        {linkUrl && (
                          <a
                            href={linkUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase hover:text-[#F05A28]"
                          >
                            <span>Lihat Tautan</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="p-12 text-center bg-[#FAF8F5] dark:bg-[#252420] border border-dashed border-[#000000]/20 dark:border-[#FAF8F5]/20 rounded-[0.75rem] space-y-4">
                <p className="font-editorial text-2xl">
                  Belum ada data {modules[collection]?.label.toLowerCase()} yang dipublikasikan.
                </p>
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[0.5rem] bg-[#F05A28] text-[#FAF8F5] font-mono text-xs uppercase"
                >
                  <span>Lihat Proyek Showcase</span>
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </section>
        );
      }
      default:
        notFound();
    }
  };

  return <BworieyShell bundle={bundle}>{renderContent()}</BworieyShell>;
}
