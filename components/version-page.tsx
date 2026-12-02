import QRCode from "qrcode";
import { notFound } from "next/navigation";
import { Portfolio } from "./portfolio";
import { SharePrint } from "./share-print";
import { BworieyShell } from "./layout/BworieyShell";
import {
  selectVersion,
  withVersionSnapshot,
  origin,
  type Bundle,
} from "@/lib/data";
import { text, type Row } from "@/lib/domain";

export async function VersionPage({
  bundle,
  version,
  preview = false,
}: {
  bundle: Bundle;
  version: Row;
  preview?: boolean;
}) {
  const url = `${origin(bundle.settings)}/portfolio/${text(version.slug)}`;
  const qr = await QRCode.toString(url, {
    type: "svg",
    margin: 1,
    color: { dark: "#000000", light: "#FAF8F5" },
  });
  const selected = selectVersion(
    preview ? bundle : await withVersionSnapshot(bundle, version),
    version,
  );
  if (
    !preview &&
    !["projects", "skills", "experiences", "educations", "certificates", "articles"].some(
      (key) => selected.collections[key]?.data.length,
    )
  ) {
    notFound();
  }

  return (
    <BworieyShell bundle={selected}>
      <div
        className="max-w-5xl mx-auto px-6 sm:px-8 pt-10 pb-8 border-b border-[#000000]/15 dark:border-[#FAF8F5]/15 space-y-4"
        lang={text(version.language) || "id"}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="px-2.5 py-1 rounded-[0.4rem] bg-[#C4D94E] text-[#000000] font-mono text-xs uppercase">
            {text(version.portfolio_type) || "CURATED PORTFOLIO"}
          </span>
          {preview && (
            <span className="px-2.5 py-1 rounded-[0.4rem] bg-[#F05A28] text-[#FAF8F5] font-mono text-xs uppercase">
              Draf · belum diterbitkan
            </span>
          )}
        </div>
        <h1 className="font-hero-display text-4xl sm:text-6xl leading-[1.06]">
          {text(version.title)}
        </h1>
        {text(version.description) && (
          <p className="font-body-editorial text-base text-[#000000]/75 dark:text-[#FAF8F5]/75 max-w-2xl">
            {text(version.description)}
          </p>
        )}
        <p className="font-mono text-xs uppercase tracking-wider text-[#F05A28]">
          {text(selected.profile?.full_name)}
        </p>
        {!preview && (
          <div className="flex flex-wrap items-center gap-6 pt-3">
            <SharePrint url={url} slug={text(version.slug)} />
            <div
              className="version-qr w-20 h-20"
              role="img"
              aria-label="QR tautan portofolio"
              dangerouslySetInnerHTML={{ __html: qr }}
            />
            <p className="print-only">{url}</p>
          </div>
        )}
      </div>
      <Portfolio bundle={selected} version={version} />
    </BworieyShell>
  );
}
