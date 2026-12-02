"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronDown,
  ExternalLink,
  Layers,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { GithubIcon } from "../space/SocialIcons";
import { InfoCard, Sprite, Sticker } from "../collage";
import { SplitText } from "../motion/SplitText";
import { HoverImage } from "../motion/HoverImage";
import { ProjectPreview } from "../motion/ProjectPreview";
import { useMotionContext } from "../motion/MotionProvider";
import { SPRINGS, VIEWPORT_ONCE } from "../motion/MotionSystem";
import type { CmsProjectDetail } from "@/lib/portfolio-mappers";

interface ProjectsShowcaseClientProps {
  projects: CmsProjectDetail[];
  headline?: string;
  description?: string;
  loadError?: string | null;
}

const SCATTER_PRESETS = [
  { col: "lg:col-span-7", aspect: "aspect-[16/10]", offset: "lg:mt-0", rotate: -1.2 },
  { col: "lg:col-span-5", aspect: "aspect-[4/3]", offset: "lg:mt-14", rotate: 1.8 },
  { col: "lg:col-span-5", aspect: "aspect-[4/4]", offset: "lg:mt-2", rotate: -1.6 },
  { col: "lg:col-span-7", aspect: "aspect-[16/9]", offset: "lg:-mt-4", rotate: 1.0 },
  { col: "lg:col-span-6", aspect: "aspect-[16/10]", offset: "lg:mt-8", rotate: -1.0 },
  { col: "lg:col-span-6", aspect: "aspect-[3/2]", offset: "lg:mt-0", rotate: 1.4 },
];

export function ProjectsShowcaseClient({
  projects,
  headline = "Karya, eksperimen, & studi kasus.",
  description = "Kumpulan proyek rekayasa perangkat lunak, analitik pembelajaran, dan infrastruktur cloud yang dikelola langsung melalui CMS.",
  loadError = null,
}: ProjectsShowcaseClientProps) {
  const [selectedCategory, setSelectedCategory] = useState("SEMUA");
  const [selectedTech, setSelectedTech] = useState("SEMUA");
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [hoveredPreview, setHoveredPreview] = useState<{
    imageSrc: string | null;
    title: string;
    category?: string;
  } | null>(null);

  const prefersReduced = useReducedMotion();
  const { setCursor, resetCursor } = useMotionContext();

  const categories = useMemo(() => {
    const cats = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
    return ["SEMUA", ...cats];
  }, [projects]);

  const topTechnologies = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of projects) {
      for (const t of p.technologies) {
        counts.set(t, (counts.get(t) || 0) + 1);
      }
    }
    return [
      "SEMUA",
      ...Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([name]) => name),
    ];
  }, [projects]);

  const featuredProjects = useMemo(
    () => projects.filter((p) => p.isFeatured),
    [projects],
  );

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return projects.filter((p) => {
      if (featuredOnly && !p.isFeatured) return false;
      if (selectedCategory !== "SEMUA" && p.category !== selectedCategory) return false;
      if (selectedTech !== "SEMUA" && !p.technologies.includes(selectedTech)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        (p.subtitle || "").toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q) ||
        (p.client || "").toLowerCase().includes(q) ||
        p.technologies.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, selectedCategory, selectedTech, featuredOnly, searchQuery]);

  const hasActiveFilter =
    selectedCategory !== "SEMUA" ||
    selectedTech !== "SEMUA" ||
    featuredOnly ||
    searchQuery.trim().length > 0;

  const resetFilters = () => {
    setSelectedCategory("SEMUA");
    setSelectedTech("SEMUA");
    setFeaturedOnly(false);
    setSearchQuery("");
  };

  return (
    <div className="relative w-full max-w-7xl mx-auto pt-8 pb-28 px-6 sm:px-8 overflow-x-clip">
      <ProjectPreview
        imageSrc={hoveredPreview?.imageSrc ?? null}
        title={hoveredPreview?.title ?? ""}
        category={hoveredPreview?.category}
      />

      <Sprite
        kind="flower"
        color="green"
        size="md"
        float
        className="hidden md:inline-block absolute top-10 right-12"
      />
      <Sprite
        kind="star"
        color="orange"
        size="sm"
        className="hidden lg:inline-block absolute top-52 right-1/4"
      />

      {/* Showcase Hero */}
      <header className="relative pb-12 mb-12 border-b border-[#000000]/12 dark:border-[#FAF8F5]/12">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[0.5rem] bg-[#C4D94E] text-[#000000] font-mono text-xs uppercase tracking-[0.05em]">
            <Layers className="w-3.5 h-3.5" />
            <span>FULL CASE PROJECT SHOWCASE</span>
          </span>
          <Sticker tone="peach" rotate={3} className="px-3 py-1 font-mono text-xs uppercase">
            {projects.length} KARYA TERPUBLIKASI
          </Sticker>
        </div>

        <h1 className="font-hero-display text-[clamp(2.8rem,6.8vw,5.6rem)] text-[#000000] dark:text-[#FAF8F5] leading-[1.02] max-w-4xl mb-5">
          <SplitText text={headline} type="words" immediate />
        </h1>

        <p className="font-body-editorial text-base sm:text-lg text-[#000000]/75 dark:text-[#FAF8F5]/75 max-w-2xl">
          {description}
        </p>
      </header>

      {/* Error banner if Supabase failed */}
      {loadError && (
        <div className="mb-10 p-4 rounded-[0.5rem] bg-[#F05A28]/15 border border-[#F05A28] font-mono text-xs text-[#F05A28]">
          {loadError}
        </div>
      )}

      {/* Featured Spotlight Strip */}
      {featuredProjects.length > 0 && !hasActiveFilter && (
        <section aria-label="Proyek Unggulan" className="mb-16">
          <div className="flex items-center justify-between mb-6">
            <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#F05A28]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>PROYEK UNGGULAN</span>
            </span>
            <span className="font-mono text-[11px] text-[#000000]/55 dark:text-[#FAF8F5]/55">
              PILIHAN UTAMA
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {featuredProjects.slice(0, 2).map((fp, i) => (
              <Link
                key={`feat-${fp.id}`}
                href={`/projects/${fp.id}`}
                onMouseEnter={() => {
                  setCursor({ active: true, text: "OPEN CASE", variant: "project" });
                  setHoveredPreview({
                    imageSrc: fp.cover_url || fp.thumbnail_url || null,
                    title: fp.title,
                    category: fp.category,
                  });
                }}
                onMouseLeave={() => {
                  resetCursor();
                  setHoveredPreview(null);
                }}
                className="group block"
              >
                <InfoCard
                  rotate={i === 0 ? -1.2 : 1.2}
                  mobileRotate={0}
                  binderHoles={false}
                  className="h-full transition-transform group-hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-[#FAF8F5]/85 mb-3">
                    <span>
                      ★ FEATURED · {fp.category}
                    </span>
                    <span>{fp.year}</span>
                  </div>
                  <h2 className="font-editorial text-3xl sm:text-4xl text-[#FAF8F5] leading-tight mb-3 group-hover:underline">
                    {fp.title}
                  </h2>
                  <p className="font-body-editorial text-sm text-[#FAF8F5]/90 line-clamp-2 mb-5">
                    {fp.summary}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#FAF8F5]/20">
                    <div className="flex flex-wrap gap-1.5">
                      {fp.technologies.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="font-mono text-[10px] px-2 py-0.5 bg-[#1A1917]/20 text-[#FAF8F5]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 font-mono text-xs uppercase text-[#FAF8F5]">
                      <span>OPEN CASE STUDY</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </span>
                  </div>
                </InfoCard>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Interactive Filter & Search Controls */}
      <section aria-label="Filter dan Pencarian Proyek" className="mb-12 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative w-full lg:w-96">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#000000]/50 dark:text-[#FAF8F5]/50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul, peran, atau teknologi..."
              aria-label="Cari proyek"
              className="w-full pl-10 pr-9 py-2.5 rounded-[0.5rem] bg-[#FAF8F5] dark:bg-[#252420] border border-[#000000]/20 dark:border-[#FAF8F5]/20 text-xs font-mono text-[#000000] dark:text-[#FAF8F5] placeholder-[#000000]/45 dark:placeholder-[#FAF8F5]/45 focus:outline-none focus:border-[#F05A28]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 hover:text-[#F05A28] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {featuredProjects.length > 0 && (
              <button
                type="button"
                onClick={() => setFeaturedOnly((prev) => !prev)}
                className={`px-3 py-2 rounded-[0.5rem] font-mono text-[11px] uppercase tracking-wider cursor-pointer transition-colors border ${
                  featuredOnly
                    ? "bg-[#1A1917] text-[#C4D94E] border-[#1A1917] dark:bg-[#C4D94E] dark:text-[#000000]"
                    : "border-[#000000]/20 dark:border-[#FAF8F5]/20 text-[#000000]/80 dark:text-[#FAF8F5]/80 hover:border-[#F05A28]"
                }`}
              >
                ★ Unggulan ({featuredProjects.length})
              </button>
            )}
            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-3 py-2 rounded-[0.5rem] font-mono text-[11px] uppercase tracking-wider text-[#F05A28] hover:underline cursor-pointer"
              >
                Reset Filter
              </button>
            )}
            <span className="font-mono text-[11px] text-[#000000]/55 dark:text-[#FAF8F5]/55 px-2">
              {filtered.length} / {projects.length} proyek
            </span>
          </div>
        </div>

        {/* Category Filter Pills */}
        {categories.length > 2 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#000000]/55 dark:text-[#FAF8F5]/55 mr-1">
              KATEGORI:
            </span>
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`relative px-3.5 py-1.5 rounded-[0.5rem] font-mono text-xs uppercase tracking-[0.04em] cursor-pointer transition-colors ${
                    active
                      ? "bg-[#F05A28] text-[#FAF8F5]"
                      : "bg-[#FFD4C2]/65 dark:bg-[#252420] text-[#000000] dark:text-[#FAF8F5] hover:bg-[#FFD4C2]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}

        {/* Technology Pills */}
        {topTechnologies.length > 2 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#000000]/55 dark:text-[#FAF8F5]/55 mr-1">
              TEKNOLOGI:
            </span>
            {topTechnologies.map((tech) => {
              const active = selectedTech === tech;
              return (
                <button
                  key={tech}
                  type="button"
                  onClick={() => setSelectedTech(tech)}
                  className={`px-2.5 py-1 font-mono text-[11px] cursor-pointer transition-colors border ${
                    active
                      ? "bg-[#A8D0F0] text-[#000000] border-[#000000]/30"
                      : "bg-transparent border-[#000000]/15 dark:border-[#FAF8F5]/15 text-[#000000]/75 dark:text-[#FAF8F5]/75 hover:border-[#F05A28]"
                  }`}
                >
                  {tech}
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Interactive Quick Navigation Strip */}
      {filtered.length > 1 && (
        <div className="mb-14 overflow-hidden">
          <div className="flex items-center justify-between mb-2 font-mono text-[10px] uppercase tracking-wider text-[#000000]/55 dark:text-[#FAF8F5]/55">
            <span>NAVIGASI CEPAT STUDI KASUS</span>
            <span>↔ GESER</span>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {filtered.map((item) => (
              <Link
                key={`nav-${item.id}`}
                href={`/projects/${item.id}`}
                onMouseEnter={() =>
                  setHoveredPreview({
                    imageSrc: item.cover_url || item.thumbnail_url || null,
                    title: item.title,
                    category: item.category,
                  })
                }
                onMouseLeave={() => setHoveredPreview(null)}
                className="w-60 shrink-0 p-3.5 bg-[#FFD4C2]/60 dark:bg-[#252420] border border-[#000000]/12 dark:border-[#FAF8F5]/12 hover:border-[#F05A28] transition-colors flex flex-col justify-between"
              >
                <span className="font-mono text-[10px] text-[#F05A28] uppercase">
                  {item.number} · {item.category}
                </span>
                <span className="font-editorial text-lg text-[#000000] dark:text-[#FAF8F5] mt-1 truncate">
                  {item.title}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Projects Scattered Collage Grid */}
      {filtered.length > 0 ? (
        <motion.div
          layout
          className="grid grid-cols-1 lg:grid-cols-12 gap-y-12 lg:gap-x-10 lg:gap-y-16 items-start"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((project, idx) => {
              const preset = SCATTER_PRESETS[idx % SCATTER_PRESETS.length];
              const imageSrc = project.cover_url || project.thumbnail_url;
              return (
                <motion.article
                  key={project.id}
                  layout
                  initial={
                    prefersReduced
                      ? { opacity: 0 }
                      : { opacity: 0, y: 24, rotate: preset.rotate }
                  }
                  whileInView={
                    prefersReduced
                      ? { opacity: 1 }
                      : { opacity: 1, y: 0, rotate: preset.rotate }
                  }
                  whileHover={prefersReduced ? {} : { rotate: 0, y: -4 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  viewport={VIEWPORT_ONCE}
                  transition={SPRINGS.fluid}
                  onMouseEnter={() => {
                    setCursor({
                      active: true,
                      text: "OPEN CASE",
                      variant: "project",
                    });
                    setHoveredPreview({
                      imageSrc: imageSrc || null,
                      title: project.title,
                      category: project.category,
                    });
                  }}
                  onMouseLeave={() => {
                    resetCursor();
                    setHoveredPreview(null);
                  }}
                  className={`group ${preset.col} ${preset.offset} flex flex-col`}
                >
                  {/* Sharp Cover Tile */}
                  <Link
                    href={`/projects/${project.id}`}
                    className={`relative block w-full ${preset.aspect} overflow-hidden bg-[#1A1917] mb-4 border border-[#000000]/15 dark:border-[#FAF8F5]/15`}
                  >
                    {imageSrc ? (
                      <HoverImage
                        src={imageSrc}
                        alt={project.title}
                        className="w-full h-full"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col justify-between p-6 bg-[#1A1917] text-[#FAF8F5]">
                        <div className="flex items-center justify-between font-mono text-[10px] uppercase text-[#C4D94E]">
                          <span>{project.number} {"//"} CASE STUDY</span>
                          <span>{project.year}</span>
                        </div>
                        <div>
                          <span className="font-mono text-[10px] uppercase text-[#F05A28] block mb-1">
                            {project.category}
                          </span>
                          <p className="font-editorial text-2xl sm:text-3xl leading-snug text-[#FAF8F5]">
                            {project.title}
                          </p>
                        </div>
                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#FAF8F5]/65 inline-flex items-center gap-1">
                          <span>BUKA STUDI KASUS</span>
                          <ArrowUpRight className="w-3.5 h-3.5 text-[#F05A28]" />
                        </span>
                      </div>
                    )}
                  </Link>

                  {/* Card Details */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-[0.4rem] bg-[#C4D94E] text-[#000000] font-mono text-[10px] uppercase tracking-[0.05em]">
                          {project.category}
                        </span>
                        {project.isFeatured && (
                          <span className="px-2 py-0.5 rounded-[0.4rem] bg-[#F05A28] text-[#FAF8F5] font-mono text-[10px] uppercase">
                            Featured
                          </span>
                        )}
                        <span className="font-mono text-[11px] text-[#000000]/60 dark:text-[#FAF8F5]/60">
                          {project.year}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 font-mono text-[11px]">
                        {project.project_url && (
                          <a
                            href={project.project_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[#000000]/70 dark:text-[#FAF8F5]/70 hover:text-[#F05A28]"
                          >
                            <ExternalLink className="w-3 h-3" />
                            <span>DEMO</span>
                          </a>
                        )}
                        {project.repository_url && (
                          <a
                            href={project.repository_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[#000000]/70 dark:text-[#FAF8F5]/70 hover:text-[#F05A28]"
                          >
                            <GithubIcon className="w-3 h-3" />
                            <span>REPO</span>
                          </a>
                        )}
                      </div>
                    </div>

                    <Link
                      href={`/projects/${project.id}`}
                      className="inline-flex items-baseline gap-2 group/title"
                    >
                      <h2 className="font-editorial text-2xl sm:text-3xl text-[#000000] dark:text-[#FAF8F5] group-hover/title:text-[#F05A28] transition-colors">
                        {project.title}
                      </h2>
                      <ArrowUpRight className="w-4 h-4 text-[#F05A28] shrink-0" />
                    </Link>

                    <p className="font-body-editorial text-xs sm:text-sm text-[#000000]/75 dark:text-[#FAF8F5]/75 line-clamp-2 max-w-xl">
                      {project.summary}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex flex-wrap gap-1.5">
                        {project.technologies.slice(0, 5).map((tech) => (
                          <span
                            key={tech}
                            className="font-mono text-[10px] px-2 py-0.5 bg-[#FAF8F5] dark:bg-[#252420] border border-[#000000]/15 dark:border-[#FAF8F5]/15 text-[#000000]/80 dark:text-[#FAF8F5]/80"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(expandedId === project.id ? null : project.id)
                          }
                          className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[#000000]/70 dark:text-[#FAF8F5]/70 hover:text-[#F05A28] cursor-pointer"
                        >
                          <span>{expandedId === project.id ? "TUTUP" : "RINGKASAN"}</span>
                          <ChevronDown
                            className={`w-3 h-3 transition-transform ${
                              expandedId === project.id ? "rotate-180" : ""
                            }`}
                          />
                        </button>

                        <Link
                          href={`/projects/${project.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[0.4rem] bg-[#F05A28] text-[#FAF8F5] font-mono text-[10px] uppercase tracking-wider hover:bg-[#D94E20] transition-colors"
                        >
                          <span>OPEN CASE STUDY</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>

                    <AnimatePresence initial={false}>
                      {expandedId === project.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <div className="mt-3 p-4 bg-[#FFD4C2]/55 dark:bg-[#252420] border-l-2 border-[#F05A28] space-y-2 text-xs">
                            <p className="font-mono text-[10px] uppercase text-[#F05A28]">
                              PERAN: {project.role}
                              {project.client ? ` · ${project.client}` : ""}
                            </p>
                            <p className="font-body-editorial text-[#000000]/85 dark:text-[#FAF8F5]/85">
                              {project.description}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      ) : (
        /* Empty State */
        <div className="py-20 px-6 text-center bg-[#FAF8F5] dark:bg-[#252420] border border-dashed border-[#000000]/20 dark:border-[#FAF8F5]/20 rounded-[0.75rem] space-y-4">
          <Layers className="w-8 h-8 mx-auto text-[#F05A28]" />
          <h2 className="font-editorial text-2xl sm:text-3xl text-[#000000] dark:text-[#FAF8F5]">
            {projects.length === 0
              ? "Belum ada proyek yang dipublikasikan."
              : "Tidak ada proyek yang sesuai filter."}
          </h2>
          <p className="font-body-editorial text-sm text-[#000000]/70 dark:text-[#FAF8F5]/70 max-w-md mx-auto">
            {projects.length === 0
              ? "Tambahkan dan terbitkan proyek melalui Admin Panel untuk menampilkannya di sini."
              : "Coba ubah kata kunci pencarian atau pilih kategori teknologi lainnya."}
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="px-5 py-2.5 rounded-[0.5rem] bg-[#F05A28] text-[#FAF8F5] font-mono text-xs uppercase tracking-wider cursor-pointer"
            >
              Tampilkan Semua Proyek
            </button>
          )}
        </div>
      )}
    </div>
  );
}
