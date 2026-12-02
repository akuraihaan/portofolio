"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { login, updatePassword } from "@/app/actions";
import { browserClient } from "@/lib/supabase/browser";

export function AuthForm({ mode }: { mode: "login" | "forgot" | "reset" }) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <div className="dotted-canvas min-h-screen flex items-center justify-center px-6 py-16 text-[#000000] dark:text-[#FAF8F5]">
      <main
        id="main"
        className="w-full max-w-md bg-[#FAF8F5] dark:bg-[#1A1917] border border-[#000000]/15 dark:border-[#FAF8F5]/15 rounded-[0.75rem] p-8 sm:p-10 space-y-6"
      >
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[#000000]/65 dark:text-[#FAF8F5]/65 hover:text-[#F05A28]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Portofolio</span>
          </Link>
          <span className="font-editorial italic text-xl text-[#F05A28]">
            bworiey
          </span>
        </div>

        <div className="space-y-1">
          <span className="inline-block px-2 py-0.5 rounded-[0.4rem] bg-[#C4D94E] text-[#000000] font-mono text-[10px] uppercase tracking-wider">
            Admin Access
          </span>
          <h1 className="font-hero-display text-4xl sm:text-5xl">
            {mode === "login"
              ? "Masuk."
              : mode === "forgot"
                ? "Pulihkan akses."
                : "Password baru."}
          </h1>
        </div>

        <form
          className="space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            if (pending) return;
            setPending(true);
            setMessage("");
            const data = new FormData(e.currentTarget);
            try {
              if (mode === "login") {
                const result = await login(
                  String(data.get("email")),
                  String(data.get("password")),
                );
                if (result?.error) setMessage(result.error);
              } else if (mode === "reset") {
                const result = await updatePassword(String(data.get("password")));
                setMessage(
                  result.error ||
                    "Password diperbarui. Anda dapat masuk kembali.",
                );
              } else {
                const { error } =
                  await browserClient().auth.resetPasswordForEmail(
                    String(data.get("email")),
                    {
                      redirectTo:
                        location.origin + "/auth/callback?next=/reset-password",
                    },
                  );
                setMessage(
                  error
                    ? "Tautan belum dapat dikirim. Coba kembali."
                    : "Jika akun tersedia, tautan pemulihan akan dikirim ke email tersebut.",
                );
              }
            } catch (error) {
              if (
                error instanceof Error &&
                error.message.includes("NEXT_REDIRECT")
              )
                throw error;
              setMessage("Layanan belum dapat dihubungi.");
            } finally {
              setPending(false);
            }
          }}
        >
          {mode !== "reset" && (
            <label className="block space-y-1.5">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-[#000000]/70 dark:text-[#FAF8F5]/70">
                Email
              </span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                required
                className="w-full px-3.5 py-2.5 rounded-[0.5rem] bg-[#FAF8F5] dark:bg-[#252420] border border-[#000000]/20 dark:border-[#FAF8F5]/20 text-sm font-figtree focus:outline-none focus:border-[#F05A28]"
              />
            </label>
          )}
          {mode !== "forgot" && (
            <label className="block space-y-1.5">
              <span className="block font-mono text-[11px] uppercase tracking-wider text-[#000000]/70 dark:text-[#FAF8F5]/70">
                Password
              </span>
              <input
                type="password"
                name="password"
                minLength={mode === "reset" ? 12 : undefined}
                autoComplete={
                  mode === "reset" ? "new-password" : "current-password"
                }
                required
                className="w-full px-3.5 py-2.5 rounded-[0.5rem] bg-[#FAF8F5] dark:bg-[#252420] border border-[#000000]/20 dark:border-[#FAF8F5]/20 text-sm font-figtree focus:outline-none focus:border-[#F05A28]"
              />
            </label>
          )}
          <button
            disabled={pending}
            className="w-full py-3 rounded-[0.5rem] bg-[#F05A28] text-[#FAF8F5] font-mono text-xs uppercase tracking-wider hover:bg-[#D94E20] transition-colors cursor-pointer disabled:opacity-50"
          >
            {pending
              ? "Memproses…"
              : mode === "login"
                ? "Masuk"
                : mode === "forgot"
                  ? "Kirim tautan"
                  : "Simpan password"}
          </button>
          {message && (
            <p
              role="status"
              className="p-3 rounded-[0.5rem] bg-[#FFD4C2] text-[#000000] font-mono text-xs"
            >
              {message}
            </p>
          )}
        </form>

        <div className="pt-4 border-t border-[#000000]/10 dark:border-[#FAF8F5]/10">
          <Link
            href={mode === "login" ? "/forgot-password" : "/login"}
            className="font-mono text-xs uppercase tracking-wider text-[#000000]/65 dark:text-[#FAF8F5]/65 hover:text-[#F05A28]"
          >
            {mode === "login" ? "Lupa password?" : "Kembali ke login"}
          </Link>
        </div>
      </main>
    </div>
  );
}
