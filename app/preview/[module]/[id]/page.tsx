import { notFound } from "next/navigation";
import Link from "next/link";
import { requireActor } from "@/lib/auth";
import { readPublicBundle, type Bundle } from "@/lib/data";
import { modules, object, text, type Row } from "@/lib/domain";
import { mapBundleProjects } from "@/lib/portfolio-mappers";
import { BworieyShell } from "@/components/layout/BworieyShell";
import { PlaygroundMain } from "@/components/sections/PlaygroundMain";
import { ProjectDetailView } from "@/components/projects/ProjectDetailView";
import { VersionPage } from "@/components/version-page";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Preview privat",
  robots: { index: false, follow: false },
};

export default async function Preview({
  params,
}: {
  params: Promise<{ module: string; id: string }>;
}) {
  const { module: key, id } = await params;
  const definition = modules[key];
  if (!definition || definition.readOnly) notFound();

  const actor = await requireActor(definition.view);
  const [{ data: canonical }, { data: revision, error }] = await Promise.all([
    actor.client.from(definition.table).select("*").eq("id", id).maybeSingle(),
    actor.client
      .from("content_revisions")
      .select("payload")
      .eq("target_table", definition.table)
      .eq("target_id", id)
      .maybeSingle(),
  ]);
  if (error) throw new Error("Revisi belum dapat dimuat.");
  if (!canonical && !revision) notFound();

  const row: Row = { ...canonical, ...object(revision?.payload), id };
  const b: Bundle = await readPublicBundle();
  b.collections[key] = {
    data: [...(b.collections[key]?.data || []).filter((r) => r.id !== id), row],
    error: null,
  };
  if (key === "profile") b.profile = row;
  if (key === "settings") b.settings[text(row.key)] = row.value;

  const previewBanner = (
    <div className="bg-[#F05A28] text-[#FAF8F5] py-2 px-4 font-mono text-xs uppercase tracking-wider flex flex-wrap items-center justify-center gap-4">
      <span>Preview Privat · Draf belum tentu dipublikasikan</span>
      <Link href={`/admin/${key}/${id}`} className="underline">
        Kembali ke Editor CMS
      </Link>
    </div>
  );

  if (key === "portfolio_versions") {
    return (
      <>
        {previewBanner}
        <VersionPage bundle={b} version={row} preview />
      </>
    );
  }

  if (key === "projects") {
    const mapped = mapBundleProjects(b, { allowFallback: false });
    const targetProject =
      mapped.find((p) => p.rawId === id || p.id === text(row.slug) || p.id === id) ||
      mapped[mapped.length - 1];
    return (
      <>
        {previewBanner}
        <BworieyShell bundle={b}>
          {targetProject ? (
            <ProjectDetailView project={targetProject} isPreview />
          ) : (
            <div className="p-16 text-center font-mono text-xs">
              Data pratinjau proyek belum tersedia.
            </div>
          )}
        </BworieyShell>
      </>
    );
  }

  if (["profile", "settings", "sections", "navigation", "statistics"].includes(key)) {
    return (
      <>
        {previewBanner}
        <PlaygroundMain bundle={b} skipPreloader />
      </>
    );
  }

  return (
    <>
      {previewBanner}
      <BworieyShell bundle={b}>
        <section className="max-w-4xl mx-auto px-6 sm:px-8 py-16 space-y-6">
          <span className="inline-block px-2.5 py-1 rounded-[0.5rem] bg-[#C4D94E] text-[#000000] font-mono text-xs uppercase">
            Preview · {definition.label}
          </span>
          <h1 className="font-hero-display text-4xl sm:text-5xl">
            {text(row.title || row.full_name || row.name || row.institution || row.company)}
          </h1>
          <div className="p-6 rounded-[0.75rem] bg-[#FAF8F5] dark:bg-[#252420] border border-[#000000]/15 dark:border-[#FAF8F5]/15 font-body-editorial text-sm whitespace-pre-line">
            {text(row.description || row.summary || row.content || row.bio) || "Pratinjau konten draf."}
          </div>
        </section>
      </BworieyShell>
    </>
  );
}
