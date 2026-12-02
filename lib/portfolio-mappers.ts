import type { Bundle } from "@/lib/data";
import { anchor, object, safeHref, strings, text, type Row } from "@/lib/domain";
import {
  defaultMotorsportProjects,
  type MotorsportProjectItem,
} from "@/components/motorsport/MotorsportGallery";
import { type DynamicSkillRecord } from "@/components/motorsport/MotorsportSkills";
import {
  defaultMotorsportExperiences,
  type MotorsportExperienceRecord,
} from "@/components/motorsport/MotorsportExperience";
import {
  defaultMotorsportCertificates,
  type MotorsportCertificateItem,
} from "@/components/motorsport/MotorsportCertificates";
import {
  defaultMotorsportArticles,
  type MotorsportArticleItem,
} from "@/components/motorsport/MotorsportResearch";

export interface CmsEducationRecord {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  location: string;
  period: string;
  isCurrent: boolean;
  description: string;
  achievements: string[];
  logoUrl: string | null;
}

export interface CmsProjectDetail extends MotorsportProjectItem {
  rawId: string;
  isFeatured: boolean;
  client?: string;
  duration?: string;
  figmaUrl?: string | null;
  documentationUrl?: string | null;
  videoUrl?: string | null;
  extraLinks: Array<{ label: string; url: string }>;
  galleryMedia: Array<{ id: string; url: string; alt: string; caption?: string }>;
  rawCaseStudy?: Record<string, unknown>;
}

export interface CmsNavItem {
  id: string;
  label: string;
  href: string;
  sectionKey?: string;
  target?: "_self" | "_blank";
}

export interface CmsSocialLink {
  id: string;
  platform: string;
  label: string;
  url: string;
  openInNewTab: boolean;
  showInFooter: boolean;
  showInContact: boolean;
  showInHero: boolean;
}

export interface CmsSectionConfig {
  sectionKey: string;
  sectionName: string;
  title?: string;
  eyebrow?: string;
  subtitle?: string;
  description?: string;
  badgeText?: string;
  primaryButtonLabel?: string;
  primaryButtonUrl?: string;
  secondaryButtonLabel?: string;
  secondaryButtonUrl?: string;
  imageUrl?: string;
  isVisible: boolean;
  sortOrder: number;
  customData: Row;
}

export interface CmsIdentity {
  ownerName: string;
  ownerEmail: string;
  ownerLocation: string;
  resumeUrl: string;
  avatarUrl: string | null;
  profileBio: string;
  siteName: string;
  copyrightText: string;
  heroTitle: string;
  heroBadge: string;
  heroDescription: string;
  availabilityLabel: string;
  defaultTheme: "light" | "dark";
}

export function mapBundleIdentity(bundle?: Bundle): CmsIdentity {
  const settings = bundle?.settings || {};
  const profile = bundle?.profile || null;

  const ownerName =
    text(profile?.full_name) ||
    (text(settings.owner_name).toUpperCase() === "BWORIEY"
      ? "Taufik Raihandani"
      : text(settings.owner_name)) ||
    "Taufik Raihandani";

  const ownerEmail =
    text(settings.owner_email) || "taufikraihandani@gmail.com";

  const ownerLocation =
    text(settings.owner_location) || "Banjarmasin, Indonesia";

  const resumeUrl =
    safeHref(settings.resume_url) || "";

  const avatarUrl =
    safeHref(profile?.avatar_url) ||
    safeHref(settings.hero_image_url) ||
    null;

  const profileBio =
    text(profile?.bio) ||
    text(settings.hero_description) ||
    "Lulusan Pendidikan Komputer Universitas Lambung Mangkurat & Alumnus Bangkit Academy 2024. Mengembangkan sistem web interaktif, learning analytics, dan layanan cloud.";

  const siteName = "bworiey";
  const rawCopyright = text(settings.copyright_text);
  const copyrightText = rawCopyright
    ? rawCopyright.replaceAll("{year}", String(new Date().getFullYear()))
    : `© ${new Date().getFullYear()} bworiey · ${ownerName}`;

  const defaultTheme = text(settings.default_theme) === "dark" ? "dark" : "light";

  return {
    ownerName,
    ownerEmail,
    ownerLocation,
    resumeUrl,
    avatarUrl,
    profileBio,
    siteName,
    copyrightText,
    heroTitle: text(settings.hero_title),
    heroBadge: text(settings.hero_badge) || "Pendidikan Komputer · Web & Cloud",
    heroDescription: text(settings.hero_description) || profileBio,
    availabilityLabel: text(settings.availability_label),
    defaultTheme,
  };
}

function normalizeExtraLinks(raw: unknown): Array<{ label: string; url: string }> {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((entry) => {
    const obj = object(entry as Row[string]);
    const label = text(obj.label || obj.title);
    const url = safeHref(obj.url || obj.href);
    return label && url ? [{ label, url }] : [];
  });
}

export function mapBundleProjects(
  bundle?: Bundle,
  options: { allowFallback?: boolean } = {},
): CmsProjectDetail[] {
  const { allowFallback = true } = options;
  const rawProjects = bundle?.collections?.projects?.data || [];
  const rawMedia = bundle?.collections?.project_media?.data || [];
  const hasError = !!bundle?.collections?.projects?.error;

  if (rawProjects.length === 0) {
    if (!allowFallback && !hasError && bundle) return [];
    return defaultMotorsportProjects.map((p) => ({
      ...p,
      rawId: p.id,
      isFeatured: p.number === "01" || p.number === "02",
      extraLinks: [],
      galleryMedia: [],
      rawCaseStudy: p.case_study as unknown as Record<string, unknown>,
    }));
  }

  return rawProjects.map((row, idx) => {
    const rawId = text(row.id) || `proj-${idx}`;
    const slug = text(row.slug) || rawId;
    const title = text(row.title) || "Proyek Rekayasa";
    const technologies = strings(row.technologies);
    const rawCs = object(row.case_study);

    // Always prefer CMS-uploaded cover_url / thumbnail_url; never override real CMS media!
    const coverUrl = safeHref(row.cover_url) || safeHref(row.thumbnail_url) || null;
    const thumbnailUrl = safeHref(row.thumbnail_url) || coverUrl;

    const galleryMedia = rawMedia
      .filter((m) => text(m.project_id) === rawId)
      .flatMap((m) => {
        const url = safeHref(m.media_url);
        if (!url) return [];
        return [
          {
            id: text(m.id) || url,
            url,
            alt: text(m.alt_text) || title,
            caption: text(m.caption) || undefined,
          },
        ];
      });

    const yearValue =
      text(row.project_year) ||
      (row.completion_date ? String(row.completion_date).slice(0, 4) : "") ||
      (row.start_date ? String(row.start_date).slice(0, 4) : "") ||
      (row.created_at ? String(row.created_at).slice(0, 4) : "2024");

    return {
      id: slug,
      rawId,
      number: String(idx + 1).padStart(2, "0"),
      title,
      subtitle: text(row.subtitle) || undefined,
      category: text(row.category) || "Web Development",
      year: yearValue,
      role: text(row.role) || "Developer",
      summary:
        text(row.summary) ||
        text(row.description) ||
        "Studi kasus pengembangan sistem perangkat lunak.",
      description:
        text(row.description) ||
        text(row.summary) ||
        "Detail perancangan dan implementasi sistem.",
      technologies: technologies.length > 0 ? technologies : ["Web"],
      cover_url: coverUrl,
      thumbnail_url: thumbnailUrl,
      project_url: safeHref(row.project_url) || null,
      repository_url: safeHref(row.repository_url) || null,
      isFeatured: row.is_featured === true,
      client: text(row.client) || undefined,
      duration: text(row.duration) || undefined,
      figmaUrl: safeHref(row.figma_url) || null,
      documentationUrl: safeHref(row.documentation_url) || null,
      videoUrl: safeHref(row.video_url) || null,
      extraLinks: normalizeExtraLinks(row.extra_links),
      galleryMedia,
      case_study: {
        background: text(rawCs.background) || undefined,
        features: text(rawCs.features) || undefined,
        contribution: text(rawCs.contribution) || undefined,
        outcome: text(rawCs.outcome) || undefined,
        process: text(rawCs.process) || undefined,
      },
      rawCaseStudy: rawCs as Record<string, unknown>,
    };
  });
}

export function mapBundleSkills(bundle?: Bundle): DynamicSkillRecord[] {
  const rawSkills = bundle?.collections?.skills?.data || [];
  return rawSkills.map((row) => ({
    name: text(row.name) || text(row.title) || "Teknologi",
    category: text(row.category) || "Tools",
    description: text(row.description) || text(row.summary) || undefined,
    level: typeof row.level === "number" ? row.level : undefined,
  }));
}

export function mapBundleExperiences(
  bundle?: Bundle,
  options: { allowFallback?: boolean } = {},
): MotorsportExperienceRecord[] {
  const { allowFallback = true } = options;
  const rawExp = bundle?.collections?.experiences?.data || [];
  if (rawExp.length === 0) {
    return allowFallback ? defaultMotorsportExperiences : [];
  }

  return rawExp.map((row, idx) => {
    const responsibilities = strings(row.responsibilities);
    const startYear = row.start_date ? String(row.start_date).slice(0, 4) : "";
    const endYear = row.is_current
      ? "Sekarang"
      : row.end_date
      ? String(row.end_date).slice(0, 4)
      : "";
    const period =
      startYear && endYear ? `${startYear} – ${endYear}` : startYear || "2024";

    return {
      id: text(row.id) || `exp-${idx}`,
      role:
        text(row.role_title) ||
        text(row.role) ||
        text(row.title) ||
        "Anggota Tim",
      organization:
        text(row.company) || text(row.organization) || "Organisasi",
      period,
      location: text(row.location) || "Indonesia",
      typeBadge:
        text(row.experience_type) || text(row.type) || "Pengalaman",
      description: text(row.description) || text(row.summary) || "",
      responsibilities,
    };
  });
}

export function mapBundleEducations(bundle?: Bundle): CmsEducationRecord[] {
  const rawEdu = bundle?.collections?.educations?.data || [];
  return rawEdu.map((row, idx) => {
    const startYear = row.start_date ? String(row.start_date).slice(0, 4) : "";
    const endYear = row.is_current
      ? "Sekarang"
      : row.end_date
      ? String(row.end_date).slice(0, 4)
      : "";
    const period =
      startYear && endYear ? `${startYear} – ${endYear}` : startYear || "2022 – 2026";

    return {
      id: text(row.id) || `edu-${idx}`,
      institution: text(row.institution) || "Universitas Lambung Mangkurat",
      degree: text(row.degree) || "Sarjana",
      fieldOfStudy: text(row.field_of_study) || "",
      location: text(row.location) || "Banjarmasin",
      period,
      isCurrent: row.is_current === true,
      description: text(row.description) || "",
      achievements: strings(row.related_achievements),
      logoUrl: safeHref(row.logo_url) || null,
    };
  });
}

export function mapBundleCertificates(
  bundle?: Bundle,
  options: { allowFallback?: boolean } = {},
): MotorsportCertificateItem[] {
  const { allowFallback = true } = options;
  const rawCerts = bundle?.collections?.certificates?.data || [];
  if (rawCerts.length === 0) {
    return allowFallback ? defaultMotorsportCertificates : [];
  }
  return rawCerts.map((row, idx) => ({
    id: text(row.id) || `cert-${idx}`,
    title: text(row.title) || text(row.name) || "Sertifikasi",
    issuer: text(row.issuer) || text(row.organization) || "Lembaga",
    issue_date: row.issue_date ? String(row.issue_date).slice(0, 10) : "2024",
    category: text(row.category) || "Sertifikasi",
    certificate_url:
      safeHref(row.certificate_url) || safeHref(row.image_url) || null,
    credential_url: safeHref(row.credential_url) || null,
    description: text(row.description) || undefined,
  }));
}

export function mapBundleArticles(
  bundle?: Bundle,
  options: { allowFallback?: boolean } = {},
): MotorsportArticleItem[] {
  const { allowFallback = true } = options;
  const rawArticles = bundle?.collections?.articles?.data || [];
  if (rawArticles.length === 0) {
    return allowFallback ? defaultMotorsportArticles : [];
  }
  return rawArticles.map((row, idx) => ({
    id: text(row.id) || `art-${idx}`,
    slug: text(row.slug) || `art-${idx}`,
    title: text(row.title) || "Artikel",
    category: text(row.category) || "Catatan",
    excerpt: text(row.excerpt) || text(row.summary) || "",
    content: text(row.content) || undefined,
    thumbnail_url: safeHref(row.thumbnail_url) || null,
    tags: strings(row.tags),
    created_at: row.created_at ? String(row.created_at).slice(0, 10) : "2025",
    reading_time: text(row.reading_time) || "5 Menit Baca",
  }));
}

export function mapBundleSections(
  bundle?: Bundle,
): Record<string, CmsSectionConfig> {
  const raw = bundle?.collections?.sections?.data || [];
  const map: Record<string, CmsSectionConfig> = {};
  for (const row of raw) {
    const key = text(row.section_key);
    if (!key) continue;
    map[key] = {
      sectionKey: key,
      sectionName: text(row.section_name) || key,
      title: text(row.title) || undefined,
      eyebrow: text(row.eyebrow) || undefined,
      subtitle: text(row.subtitle) || undefined,
      description: text(row.description) || undefined,
      badgeText: text(row.badge_text) || undefined,
      primaryButtonLabel: text(row.primary_button_label) || undefined,
      primaryButtonUrl: safeHref(row.primary_button_url),
      secondaryButtonLabel: text(row.secondary_button_label) || undefined,
      secondaryButtonUrl: safeHref(row.secondary_button_url),
      imageUrl: safeHref(row.image_url),
      isVisible: row.is_visible !== false,
      sortOrder: Number(row.sort_order || 0),
      customData: object(row.custom_data),
    };
  }
  return map;
}

const SECTION_HREF_MAP: Record<string, string> = {
  top: "/#hero",
  hero: "/#hero",
  about: "/#about",
  capabilities: "/#skills",
  skills: "/#skills",
  work: "/projects",
  projects: "/projects",
  playground: "/#playground",
  experience: "/#experience",
  experiences: "/#experience",
  education: "/#experience",
  educations: "/#experience",
  credentials: "/#certificates",
  certificates: "/#certificates",
  notes: "/#articles",
  articles: "/articles",
  contact: "/#contact",
};

export function mapBundleNavigation(bundle?: Bundle): CmsNavItem[] {
  const raw = bundle?.collections?.navigation?.data || [];
  if (raw.length === 0) {
    return [
      { id: "about", label: "Tentang", href: "/#about", sectionKey: "about" },
      { id: "projects", label: "Proyek", href: "/projects", sectionKey: "projects" },
      { id: "skills", label: "Keahlian", href: "/#skills", sectionKey: "skills" },
      { id: "experience", label: "Pengalaman", href: "/#experience", sectionKey: "experiences" },
      { id: "certificates", label: "Sertifikat", href: "/#certificates", sectionKey: "certificates" },
      { id: "contact", label: "Kontak", href: "/#contact", sectionKey: "contact" },
    ];
  }

  return raw.flatMap((row, idx) => {
    if (row.is_visible === false) return [];
    const label = text(row.label);
    const rawHref = safeHref(row.href);
    const secKey = text(row.section_key);
    if (!label || !rawHref) return [];

    // Skip sections hidden or empty if needed, while preserving normalized anchors
    let href = rawHref;
    if (rawHref.startsWith("#")) {
      const slug = rawHref.slice(1).toLowerCase();
      href = SECTION_HREF_MAP[slug] || `/#${anchor(slug)}`;
    } else if (rawHref === "/projects") {
      href = "/projects";
    }

    // Deduplicate hero link into brand logo; keep main nav concise
    if (secKey === "hero" && (rawHref === "#top" || rawHref === "/")) {
      return [];
    }

    // Skip empty collections like articles when CMS has 0 published articles
    if (secKey === "articles" && !(bundle?.collections?.articles?.data?.length)) {
      return [];
    }

    return [
      {
        id: text(row.id) || `nav-${idx}`,
        label,
        href,
        sectionKey: secKey || undefined,
        target: row.target === "_blank" ? "_blank" : "_self",
      },
    ];
  });
}

export function mapBundleSocialLinks(bundle?: Bundle): CmsSocialLink[] {
  const raw = bundle?.collections?.social_links?.data || [];
  if (raw.length === 0) {
    return [
      {
        id: "github",
        platform: "github",
        label: "GitHub",
        url: "https://github.com/bworiey",
        openInNewTab: true,
        showInFooter: true,
        showInContact: true,
        showInHero: true,
      },
      {
        id: "linkedin",
        platform: "linkedin",
        label: "LinkedIn",
        url: "https://linkedin.com/in/taufik-raihandani",
        openInNewTab: true,
        showInFooter: true,
        showInContact: true,
        showInHero: true,
      },
      {
        id: "instagram",
        platform: "instagram",
        label: "Instagram",
        url: "https://instagram.com/bworiey",
        openInNewTab: true,
        showInFooter: true,
        showInContact: true,
        showInHero: false,
      },
    ];
  }

  return raw.flatMap((row, idx) => {
    const url = safeHref(row.url);
    const label = text(row.label || row.platform);
    if (!url || !label) return [];
    return [
      {
        id: text(row.id) || `soc-${idx}`,
        platform: text(row.platform).toLowerCase() || "link",
        label,
        url,
        openInNewTab: row.open_in_new_tab !== false,
        showInFooter: row.show_in_footer !== false,
        showInContact: row.show_in_contact !== false,
        showInHero: row.show_in_hero === true,
      },
    ];
  });
}
