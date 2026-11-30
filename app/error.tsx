"use client";

import Link from "next/link";
import { ArrowLeft, RefreshCw } from "lucide-react";

export default function ErrorPage({
  error,
  reset,
}: {
  error?: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main
      id="main"
      className="min-h-screen flex flex-col items-center justify-center px-6 py-24 bg-[#FAF8F5] dark:bg-[#1A1917] text-[#1A1917] dark:text-[#FAF8F5]"
    >
      <div className="max-w-md w-full space-y-6 text-center">
        <span className="font-mono text-xs uppercase tracking-wider text-[#F05A28] block">
          500 · Kesalahan tak terduga
        </span>
        <h1 className="font-hero-display text-4xl sm:text-5xl leading-tight">
          Halaman belum dapat dimuat.
        </h1>
        <p className="font-body-editorial text-sm text-[#1A1917]/70 dark:text-[#FAF8F5]/70">
          Periksa koneksi internet Anda dan coba kembali.
          {error?.digest && (
            <span className="block mt-1 font-mono text-[11px] text-[#1A1917]/40 dark:text-[#FAF8F5]/40">
              ID: {error.digest}
            </span>
          )}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button
            onClick={reset}
            className="inline-flex items-center gap-2 px-5 py-3 bg-[#F05A28] text-[#FAF8F5] font-mono text-xs uppercase tracking-wider hover:bg-[#D94E20] transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Coba lagi</span>
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-3 border border-[#1A1917]/20 dark:border-[#FAF8F5]/20 font-mono text-xs uppercase tracking-wider hover:border-[#F05A28] hover:text-[#F05A28] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke beranda</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
