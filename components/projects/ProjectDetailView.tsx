import React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ExternalLink,
  PenTool,
  Video,
} from "lucide-react";
import { GithubIcon } from "@/components/space/SocialIcons";
import { ProjectImageViewer } from "@/components/projects/ProjectImageViewer";
import { CaseStudyBlockRenderer } from "@/components/projects/CaseStudyBlockRenderer";
import { PageTransition } from "@/components/motion/PageTransition";
import { normalizeCaseStudyBlocks } from "@/lib/case-study-blocks";
import type { CmsProjectDetail } from "@/lib/portfolio-mappers";

interface ProjectDetailViewProps {
  project: CmsProjectDetail;
  prevProject?: CmsProjectDetail;
  nextProject?: CmsProjectDetail;
  relatedProjects?: CmsProjectDetail[];
  isPreview?: boolean;
}

export function ProjectDetailView({
  project,
  prevProject,
  nextProject,
  relatedProjects = [],
  isPreview = false,
}: ProjectDetailViewProps) {
  const blocks = normalizeCaseStudyBlocks(
    project.rawCaseStudy ||
      (project.case_study as unknown as Record<string, unknown> | undefined),
  );

  return (
    <PageTransition pageKey={project.id}>
      <article className="pt-8 pb-24 max-w-6xl mx-auto px-6 sm:px-8">
        {/* Back Breadcrumb */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#000000]/70 dark:text-[#FAF8F5]/70 hover:text-[#F05A28] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>ALL PROJECTS SHOWCASE</span>
          </Link>
          <Link
            href="/#playground"
            className="font-mono text-xs uppercase tracking-wider text-[#000000]/55 dark:text-[#FAF8F5]/55 hover:text-[#F05A28] transition-colors"
          >
            HOME PLAYGROUND
          </Link>
        </div>

        {/* Project Hero Header */}
        <header className="space-y-5 pb-10 border-b border-[#000000]/15 dark:border-[#FAF8F5]/15 mb-12">
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <span className="px-2.5 py-1 rounded-[0.4rem] bg-[#C4D94E] text-[#000000] uppercase">
              {project.category}
            </span>
            {project.isFeatured && (
              <span className="px-2.5 py-1 rounded-[0.4rem] bg-[#F05A28] text-[#FAF8F5] uppercase">
                Featured
              </span>
            )}
            <span className="text-[#000000]/60 dark:text-[#FAF8F5]/60">
              {project.year}
            </span>
            <span className="text-[#000000]/40 dark:text-[#FAF8F5]/40">·</span>
            <span className="text-[#000000]/80 dark:text-[#FAF8F5]/80">
              {project.role}
            </span>
          </div>

          <h1 className="font-hero-display text-[clamp(2.4rem,5.8vw,4.8rem)] text-[#000000] dark:text-[#FAF8F5] leading-[1.06]">
            {project.title}
          </h1>

          {project.subtitle && (
            <p className="font-editorial italic text-xl sm:text-2xl text-[#000000]/75 dark:text-[#FAF8F5]/75 max-w-3xl">
              {project.subtitle}
            </p>
          )}

          {/* Action Links Row */}
          <div className="flex flex-wrap gap-3 pt-2">
            {project.project_url && (
              <a
                href={project.project_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-[0.5rem] bg-[#F05A28] text-[#FAF8F5] font-mono text-xs uppercase tracking-wider hover:bg-[#D94E20] transition-colors"
              >
                <span>LIVE DEMO</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            {project.repository_url && (
              <a
                href={project.repository_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-[0.5rem] bg-[#FFD4C2] text-[#000000] font-mono text-xs uppercase tracking-wider hover:bg-[#FFC1A6] transition-colors"
              >
                <GithubIcon className="w-3.5 h-3.5" />
                <span>REPOSITORY</span>
              </a>
            )}
            {project.figmaUrl && (
              <a
                href={project.figmaUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-[0.5rem] bg-[#A8D0F0] text-[#000000] font-mono text-xs uppercase tracking-wider"
              >
                <PenTool className="w-3.5 h-3.5" />
                <span>FIGMA</span>
              </a>
            )}
            {project.documentationUrl && (
              <a
                href={project.documentationUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-[0.5rem] border border-[#000000]/20 dark:border-[#FAF8F5]/20 font-mono text-xs uppercase tracking-wider hover:border-[#F05A28]"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>DOKUMENTASI</span>
              </a>
            )}
            {project.extraLinks.map((lnk) => (
              <a
                key={lnk.url}
                href={lnk.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3 rounded-[0.5rem] border border-[#000000]/20 dark:border-[#FAF8F5]/20 font-mono text-xs uppercase tracking-wider hover:border-[#F05A28]"
              >
                <span>{lnk.label}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            ))}
          </div>
        </header>

        {/* Sharp Project Banner Image with Fullscreen Zoom */}
        {project.cover_url && (
          <ProjectImageViewer src={project.cover_url} alt={project.title} />
        )}

        {/* Main Content + Sidebar Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start mb-20">
          <div className="lg:col-span-8 space-y-10">
            <section className="space-y-3">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#F05A28] block">
                01 // OVERVIEW
              </span>
              <h2 className="font-section-display text-3xl text-[#000000] dark:text-[#FAF8F5]">
                Ringkasan Proyek
              </h2>
              <p className="font-body-editorial text-base text-[#000000]/80 dark:text-[#FAF8F5]/80 leading-relaxed whitespace-pre-line">
                {project.description}
              </p>
            </section>

            {/* Video Embed from CMS */}
            {project.videoUrl && (
              <section className="space-y-3">
                <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#F05A28]">
                  <Video className="w-3.5 h-3.5" />
                  <span>DEMO VIDEO</span>
                </div>
                <div className="aspect-video w-full bg-[#1A1917] overflow-hidden border border-[#000000]/15 dark:border-[#FAF8F5]/15">
                  {/\.(mp4|webm|ogg)(\?.*)?$/i.test(project.videoUrl) ? (
                    <video
                      src={project.videoUrl}
                      controls
                      preload="metadata"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <iframe
                      src={project.videoUrl}
                      title={`${project.title} demo video`}
                      className="w-full h-full"
                      allowFullScreen
                    />
                  )}
                </div>
              </section>
            )}

            {/* Dynamic CMS Case Study Blocks */}
            {blocks.length > 0 ? (
              <CaseStudyBlockRenderer blocks={blocks} isPreview={isPreview} />
            ) : (
              <div className="p-6 rounded-[0.75rem] bg-[#FFD4C2]/45 dark:bg-[#252420] border border-[#000000]/12 dark:border-[#FAF8F5]/12 font-body-editorial text-sm text-[#000000]/75 dark:text-[#FAF8F5]/75">
                Studi kasus terperinci untuk proyek ini sedang disiapkan dan dapat dilengkapi melalui Case Study Builder di Admin Panel.
              </div>
            )}

            {/* CMS Project Media Gallery */}
            {project.galleryMedia.length > 0 && (
              <section className="space-y-4 pt-4">
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#F05A28] block">
                  GALERI VISUAL
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {project.galleryMedia.map((item) => (
                    <figure key={item.id} className="space-y-2">
                      <ProjectImageViewer src={item.url} alt={item.alt} />
                      {item.caption && (
                        <figcaption className="font-mono text-xs text-[#000000]/65 dark:text-[#FAF8F5]/65">
                          {item.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar Metadata & Tech Stack */}
          <aside className="lg:col-span-4 p-6 rounded-[0.75rem] bg-[#FAF8F5] dark:bg-[#252420] border border-[#000000]/15 dark:border-[#FAF8F5]/15 space-y-5 lg:sticky lg:top-24">
            <div className="space-y-3 pb-4 border-b border-[#000000]/10 dark:border-[#FAF8F5]/10">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#000000]/55 dark:text-[#FAF8F5]/55 block">
                  PERAN
                </span>
                <span className="font-body-editorial text-sm font-medium text-[#000000] dark:text-[#FAF8F5]">
                  {project.role}
                </span>
              </div>
              {project.client && (
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#000000]/55 dark:text-[#FAF8F5]/55 block">
                    KLIEN / INSTITUSI
                  </span>
                  <span className="font-body-editorial text-sm text-[#000000] dark:text-[#FAF8F5]">
                    {project.client}
                  </span>
                </div>
              )}
              {project.duration && (
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#000000]/55 dark:text-[#FAF8F5]/55 block">
                    DURASI
                  </span>
                  <span className="font-mono text-xs text-[#000000]/80 dark:text-[#FAF8F5]/80">
                    {project.duration}
                  </span>
                </div>
              )}
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#000000]/55 dark:text-[#FAF8F5]/55 block">
                  TAHUN
                </span>
                <span className="font-mono text-xs text-[#000000]/80 dark:text-[#FAF8F5]/80">
                  {project.year}
                </span>
              </div>
            </div>

            <div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#F05A28] block mb-3">
                TECHNOLOGY STACK
              </span>
              <div className="flex flex-wrap gap-1.5">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono text-xs px-2.5 py-1 bg-[#FFD4C2]/70 dark:bg-[#1A1917] text-[#000000] dark:text-[#FAF8F5]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </aside>
        </div>

        {/* Next / Previous Project Navigation */}
        {prevProject && nextProject && prevProject.id !== project.id && (
          <nav
            aria-label="Navigasi Proyek"
            className="mb-14 pt-8 border-t border-[#000000]/15 dark:border-[#FAF8F5]/15 grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <Link
              href={`/projects/${prevProject.id}`}
              className="p-5 bg-[#FAF8F5] dark:bg-[#252420] border border-[#000000]/15 dark:border-[#FAF8F5]/15 hover:border-[#F05A28] transition-colors"
            >
              <span className="font-mono text-[10px] uppercase text-[#000000]/55 dark:text-[#FAF8F5]/55 inline-flex items-center gap-1">
                <ArrowLeft className="w-3 h-3" />
                <span>Proyek Sebelumnya</span>
              </span>
              <div className="font-editorial text-2xl mt-1">{prevProject.title}</div>
            </Link>
            <Link
              href={`/projects/${nextProject.id}`}
              className="p-5 bg-[#FAF8F5] dark:bg-[#252420] border border-[#000000]/15 dark:border-[#FAF8F5]/15 hover:border-[#F05A28] transition-colors sm:text-right"
            >
              <span className="font-mono text-[10px] uppercase text-[#000000]/55 dark:text-[#FAF8F5]/55 inline-flex items-center gap-1 sm:justify-end">
                <span>Proyek Berikutnya</span>
                <ArrowRight className="w-3 h-3" />
              </span>
              <div className="font-editorial text-2xl mt-1">{nextProject.title}</div>
            </Link>
          </nav>
        )}

        {/* Related Works */}
        {relatedProjects.length > 0 && (
          <section className="pt-12 border-t border-[#000000]/15 dark:border-[#FAF8F5]/15">
            <span className="font-mono text-xs uppercase tracking-wider text-[#F05A28] block mb-6">
              MORE CASE STUDIES
            </span>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedProjects.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/projects/${rel.id}`}
                  className="group p-5 bg-[#FAF8F5] dark:bg-[#252420] border border-[#000000]/15 dark:border-[#FAF8F5]/15 hover:border-[#F05A28] transition-colors flex flex-col justify-between"
                >
                  <div>
                    <span className="font-mono text-[10px] text-[#F05A28] uppercase">
                      {rel.category} · {rel.year}
                    </span>
                    <h3 className="font-editorial text-2xl mt-1 group-hover:text-[#F05A28] transition-colors">
                      {rel.title}
                    </h3>
                    <p className="font-body-editorial text-xs text-[#000000]/70 dark:text-[#FAF8F5]/70 line-clamp-2 mt-2">
                      {rel.summary}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-[#F05A28] inline-flex items-center gap-1 mt-4">
                    <span>OPEN CASE STUDY</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </article>
    </PageTransition>
  );
}
