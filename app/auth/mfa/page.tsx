import { redirect } from "next/navigation";
import { currentActor } from "@/lib/auth";
import { Mfa } from "@/components/mfa";

export const metadata = {
  title: "Verifikasi dua langkah",
  robots: { index: false, follow: false },
};

export default async function MfaPage() {
  if (!(await currentActor())) redirect("/login");
  return (
    <div className="dotted-canvas min-h-screen flex items-center justify-center px-6 py-16 text-[#000000] dark:text-[#FAF8F5]">
      <main
        id="main"
        className="w-full max-w-md bg-[#FAF8F5] dark:bg-[#1A1917] border border-[#000000]/15 dark:border-[#FAF8F5]/15 rounded-[0.75rem] p-8 sm:p-10 space-y-6"
      >
        <div className="space-y-2">
          <span className="inline-block px-2.5 py-0.5 rounded-[0.4rem] bg-[#C4D94E] text-[#000000] font-mono text-[10px] uppercase tracking-wider">
            Keamanan akun
          </span>
          <h1 className="font-hero-display text-4xl sm:text-5xl">
            Satu langkah lagi.
          </h1>
          <p className="font-body-editorial text-sm text-[#000000]/75 dark:text-[#FAF8F5]/75">
            Masukkan kode dari aplikasi autentikator untuk melanjutkan.
          </p>
        </div>
        <Mfa />
      </main>
    </div>
  );
}
