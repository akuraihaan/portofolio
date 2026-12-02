import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getPublicBundle, origin } from "@/lib/data";
import { text } from "@/lib/domain";

export async function generateMetadata() {
  const b = await getPublicBundle();
  return {
    title: "Kebijakan Privasi",
    description: "Informasi penggunaan data pada formulir kontak portofolio bworiey.",
    alternates: { canonical: origin(b.settings) + "/privacy" },
  };
}

export default async function Privacy() {
  const bundle = await getPublicBundle();
  const ownerEmail = text(bundle.settings.owner_email) || "raihandani270204@gmail.com";
  const ownerName = text(bundle.profile?.full_name) || text(bundle.settings.owner_name) || "Taufik Raihandani";

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-[#1A1917] text-[#1A1917] dark:text-[#FAF8F5]">
      <div className="max-w-3xl mx-auto px-6 sm:px-8 py-16 md:py-24">
        {/* Back link */}
        <div className="mb-10">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#1A1917]/60 dark:text-[#FAF8F5]/60 hover:text-[#F05A28] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke beranda</span>
          </Link>
        </div>

        {/* Header */}
        <header className="mb-14 space-y-4">
          <span className="font-mono text-xs uppercase tracking-wider text-[#F05A28] block">
            Privasi & Data
          </span>
          <h1 className="font-hero-display text-[clamp(2.5rem,5vw,4rem)] leading-[1.1] text-[#1A1917] dark:text-[#FAF8F5]">
            Kebijakan Privasi
          </h1>
          <p className="font-body-editorial text-sm text-[#1A1917]/65 dark:text-[#FAF8F5]/65">
            Terakhir diperbarui: 2026
          </p>
        </header>

        {/* Content */}
        <div className="space-y-10 font-body-editorial text-[#1A1917]/85 dark:text-[#FAF8F5]/85 leading-relaxed">
          <section className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#1A1917] dark:text-[#FAF8F5]">
              01 — Data yang Dikumpulkan
            </h2>
            <p>
              Formulir kontak pada website ini mengumpulkan nama, alamat email, dan pesan yang Anda kirimkan.
              Data ini hanya digunakan untuk merespons pertanyaan atau permintaan kolaborasi yang Anda ajukan.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#1A1917] dark:text-[#FAF8F5]">
              02 — Penyimpanan Data
            </h2>
            <p>
              Pesan yang dikirimkan disimpan di database yang dikelola oleh Supabase dan hanya dapat diakses
              oleh pemilik website. Tidak ada layanan pihak ketiga yang menerima informasi pribadi Anda.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#1A1917] dark:text-[#FAF8F5]">
              03 — Penggunaan Data
            </h2>
            <p>
              Data yang terkumpul digunakan semata-mata untuk membalas pesan Anda. Kami tidak menjual,
              menukar, atau mendistribusikan informasi Anda kepada pihak lain.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#1A1917] dark:text-[#FAF8F5]">
              04 — Hak Anda
            </h2>
            <p>
              Anda berhak meminta penghapusan data yang telah Anda kirimkan kapan saja. Hubungi kami melalui:
            </p>
            <a
              href={`mailto:${ownerEmail}`}
              className="inline-flex items-center gap-2 font-mono text-sm text-[#F05A28] hover:underline"
            >
              {ownerEmail}
            </a>
          </section>

          <section className="space-y-4">
            <h2 className="font-mono text-xs uppercase tracking-wider text-[#1A1917] dark:text-[#FAF8F5]">
              05 — Cookie & Analitik
            </h2>
            <p>
              Website ini tidak menggunakan cookie komersial atau layanan analitik pihak ketiga yang melacak
              perilaku pengunjung untuk keperluan iklan.
            </p>
          </section>
        </div>

        {/* Footer */}
        <div className="mt-20 pt-8 border-t border-[#1A1917]/15 dark:border-[#FAF8F5]/15">
          <p className="font-mono text-xs text-[#1A1917]/50 dark:text-[#FAF8F5]/50">
            © {new Date().getFullYear()} bworiey · {ownerName}
          </p>
        </div>
      </div>
    </div>
  );
}
