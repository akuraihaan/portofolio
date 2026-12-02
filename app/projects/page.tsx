import type { Metadata } from "next";
import { getPublicBundle, origin } from "@/lib/data";
import {
  mapBundleProjects,
  mapBundleSections,
} from "@/lib/portfolio-mappers";
import { BworieyShell } from "@/components/layout/BworieyShell";
import { ProjectsShowcaseClient } from "@/components/projects/ProjectsShowcaseClient";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateMetadata(): Promise<Metadata> {
  const bundle = await getPublicBundle();
  const base = origin(bundle.settings);
  const sections = mapBundleSections(bundle);
  const sec = sections.projects;
  const title = sec?.title || "Proyek Showcase";
  const description =
    sec?.description ||
    "Daftar lengkap studi kasus rekayasa perangkat lunak, aplikasi web, dan sistem cloud dari bworiey.";

  return {
    title,
    description,
    alternates: { canonical: `${base}/projects` },
    openGraph: {
      title: `${title} · bworiey`,
      description,
      url: `${base}/projects`,
    },
  };
}

export default async function ProjectsShowcasePage() {
  const bundle = await getPublicBundle();
  const sections = mapBundleSections(bundle);
  const sec = sections.projects;
  const loadError = bundle.collections.projects?.error || null;
  const projects = mapBundleProjects(bundle, { allowFallback: false });

  return (
    <BworieyShell bundle={bundle}>
      <ProjectsShowcaseClient
        projects={projects}
        headline={sec?.title || "Karya, eksperimen, & studi kasus."}
        description={
          sec?.description ||
          "Eksplorasi lengkap proyek pengembangan web, analitik pembelajaran, aplikasi mobile, dan infrastruktur cloud yang terkelola dari CMS."
        }
        loadError={loadError}
      />
    </BworieyShell>
  );
}
