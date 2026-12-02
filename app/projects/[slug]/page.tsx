import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { getPublicBundle, origin } from "@/lib/data";
import { publicClient } from "@/lib/supabase/server";
import { text } from "@/lib/domain";
import { mapBundleProjects } from "@/lib/portfolio-mappers";
import { BworieyShell } from "@/components/layout/BworieyShell";
import { ProjectDetailView } from "@/components/projects/ProjectDetailView";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const bundle = await getPublicBundle();
  const projects = mapBundleProjects(bundle, { allowFallback: false });
  const found = projects.find((p) => p.id === slug || p.rawId === slug);

  if (!found) {
    return {
      title: "Proyek Tidak Ditemukan",
      robots: { index: false, follow: false },
    };
  }

  const rawRow = (bundle.collections.projects?.data || []).find(
    (r) => text(r.slug) === slug || text(r.id) === slug,
  );
  const seoTitle = text(rawRow?.seo_title) || found.title;
  const desc = text(rawRow?.meta_description) || found.summary || found.description;
  const image = found.cover_url || found.thumbnail_url;
  const canonicalUrl = `${origin(bundle.settings)}/projects/${found.id}`;

  return {
    title: seoTitle,
    description: desc,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${seoTitle} · bworiey`,
      description: desc,
      url: canonicalUrl,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const bundle = await getPublicBundle();

  if (bundle.collections.projects?.error) {
    throw new Error("Proyek belum dapat dimuat.");
  }

  const allProjects = mapBundleProjects(bundle, { allowFallback: false });
  const project = allProjects.find((p) => p.id === slug || p.rawId === slug);

  if (!project) {
    // Check slug_redirects for renamed project slugs
    const { data } = await publicClient()
      .from("slug_redirects")
      .select("target_id")
      .eq("module", "projects")
      .eq("old_slug", slug)
      .maybeSingle();

    const redirected = allProjects.find((p) => p.rawId === data?.target_id);
    if (redirected) {
      permanentRedirect(`/projects/${redirected.id}`);
    }
    notFound();
  }

  const currentIdx = allProjects.findIndex((p) => p.id === project.id);
  const prevProject =
    allProjects.length > 1
      ? currentIdx > 0
        ? allProjects[currentIdx - 1]
        : allProjects[allProjects.length - 1]
      : undefined;
  const nextProject =
    allProjects.length > 1
      ? currentIdx < allProjects.length - 1
        ? allProjects[currentIdx + 1]
        : allProjects[0]
      : undefined;
  const relatedProjects = allProjects
    .filter((p) => p.id !== project.id)
    .slice(0, 3);

  return (
    <BworieyShell bundle={bundle}>
      <ProjectDetailView
        project={project}
        prevProject={prevProject}
        nextProject={nextProject}
        relatedProjects={relatedProjects}
      />
    </BworieyShell>
  );
}
