"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { loginWithBackend, registerWithBackend } from "@/lib/api-client";
import {
  hasValidationErrors,
  MIN_PASSWORD_LENGTH,
  validateAuthForm,
} from "@/lib/auth-validation";
import type {
  AuthFormValues,
  AuthMode,
  AuthValidationErrors,
} from "@/types/auth";
import { AuthLeftShowcase } from "@/components/auth/AuthLeftShowcase";
import { OAuthButtons } from "@/components/auth/OAuthButtons";
import { MinutlyLogo } from "@/components/ui/MinutlyLogo";

const INITIAL_VALUES: AuthFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
};

const INPUT_CLASS =
  "w-full h-11 rounded-xl bg-[#16161A] border border-white/[0.08] px-3.5 text-sm text-white placeholder:text-white/35 focus:border-purple-400/60 focus:bg-[#1B1B20] focus:outline-none transition-colors";

export function AuthPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlMode: AuthMode =
    searchParams.get("mode") === "signup" ? "signup" : "login";
  const [modeOverride, setModeOverride] = useState<AuthMode | null>(null);
  const mode = modeOverride ?? urlMode;

  const [values, setValues] = useState<AuthFormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<AuthValidationErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleFieldChange = (
    field: keyof AuthFormValues,
    nextValue: string,
  ) => {
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
    if (statusMessage) {
      setStatusMessage(null);
    }
  };

  const handleModeToggle = () => {
    setModeOverride(mode === "login" ? "signup" : "login");
    setErrors({});
    setStatusMessage(null);
  };

  const handleOAuthClick = (provider: "google" | "github") => {
    const label = provider === "google" ? "Google" : "Github";
    setStatusMessage(
      `OAuth ${label} siap dihubungkan ke endpoint autentikasi Golang MVC.`,
    );
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateAuthForm(values, mode);
    if (hasValidationErrors(validationErrors)) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    try {
      const response =
        mode === "login"
          ? await loginWithBackend(values.email.trim(), values.password)
          : await registerWithBackend({
              firstName: values.firstName.trim(),
              lastName: values.lastName.trim(),
              email: values.email.trim(),
              password: values.password,
            });

      if (!response.success || !response.data) {
        setStatusMessage(response.error ?? "Gagal memproses autentikasi.");
        return;
      }

      if (typeof window !== "undefined") {
        window.localStorage.setItem(
          "minutly_token",
          response.data.accessToken,
        );
        window.localStorage.setItem(
          "minutly_user",
          JSON.stringify(response.data.user),
        );
      }

      setStatusMessage(
        response.message ?? "Autentikasi berhasil. Mengalihkan ke Workspace...",
      );
      router.push(response.data.redirectTo || "/dashboard");
    } catch {
      setStatusMessage(
        "Backend Golang belum aktif di http://localhost:8080. Jalankan server backend terlebih dahulu.",
      );
    }
  };

  const handleStagingLogin = async (email: string, password: string) => {
    setValues((prev) => ({ ...prev, email, password }));
    setErrors({});
    try {
      const response = await loginWithBackend(email, password);
      if (!response.success || !response.data) {
        setStatusMessage(response.error ?? "Gagal masuk dengan akun staging.");
        return;
      }
      if (typeof window !== "undefined") {
        window.localStorage.setItem("minutly_token", response.data.accessToken);
        window.localStorage.setItem(
          "minutly_user",
          JSON.stringify(response.data.user),
        );
      }
      setStatusMessage(
        response.message ?? "Login staging berhasil. Mengalihkan...",
      );
      router.push(response.data.redirectTo || "/dashboard");
    } catch {
      setStatusMessage(
        "Backend Golang belum aktif di http://localhost:8080. Jalankan server backend terlebih dahulu.",
      );
    }
  };

  const isSignup = mode === "signup";

  return (
    <div className="min-h-screen w-full bg-[#040406] text-white p-3 sm:p-5 lg:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left Purple Gradient & 3-Step Showcase */}
      <AuthLeftShowcase mode={mode} activeStep={1} />

      {/* Right Dark Auth Form */}
      <main className="relative flex flex-col items-center justify-center px-4 py-8 sm:px-8">
        <div className="mb-6 flex w-full max-w-[400px] items-center justify-between lg:justify-end">
          <Link href="/" className="lg:hidden">
            <MinutlyLogo tone="inverse" size="sm" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/55 hover:text-white transition-colors"
          >
            <ArrowLeft size={14} />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>

        <div className="w-full max-w-[400px] flex flex-col">
          {/* Header */}
          <div className="text-center mb-7">
            <h2 className="font-heading text-[26px] sm:text-[28px] font-medium tracking-[-0.02em] text-white">
              {isSignup ? "Buat Akun Minutly" : "Masuk ke Akun"}
            </h2>
            <p className="mt-1.5 font-body text-sm text-white/55">
              {isSignup
                ? "Masukkan data Anda untuk mulai membuat notulen otomatis."
                : "Masukkan email dan password workspace Minutly Anda."}
            </p>
          </div>

          {/* OAuth Providers */}
          <OAuthButtons onProviderClick={handleOAuthClick} />

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs font-medium text-white/45">Atau</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
            {isSignup ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="firstName"
                    className="text-xs font-semibold text-white/85"
                  >
                    Nama Depan
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    autoComplete="given-name"
                    placeholder="cth. Budi"
                    value={values.firstName}
                    onChange={(e) =>
                      handleFieldChange("firstName", e.target.value)
                    }
                    className={INPUT_CLASS}
                  />
                  {errors.firstName ? (
                    <span className="text-[11px] text-rose-400">
                      {errors.firstName}
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="lastName"
                    className="text-xs font-semibold text-white/85"
                  >
                    Nama Belakang
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    autoComplete="family-name"
                    placeholder="cth. Santoso"
                    value={values.lastName}
                    onChange={(e) =>
                      handleFieldChange("lastName", e.target.value)
                    }
                    className={INPUT_CLASS}
                  />
                  {errors.lastName ? (
                    <span className="text-[11px] text-rose-400">
                      {errors.lastName}
                    </span>
                  ) : null}
                </div>
              </div>
            ) : null}

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="email"
                className="text-xs font-semibold text-white/85"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="cth. budi@perusahaan.com"
                value={values.email}
                onChange={(e) => handleFieldChange("email", e.target.value)}
                className={INPUT_CLASS}
              />
              {errors.email ? (
                <span className="text-[11px] text-rose-400">
                  {errors.email}
                </span>
              ) : null}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-xs font-semibold text-white/85"
                >
                  Password
                </label>
                {!isSignup ? (
                  <button
                    type="button"
                    onClick={() =>
                      setStatusMessage(
                        "Fitur reset password akan tersedia setelah endpoint auth backend aktif.",
                      )
                    }
                    className="text-[11px] font-medium text-white/50 hover:text-white transition-colors cursor-pointer"
                  >
                    Lupa password?
                  </button>
                ) : null}
              </div>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  placeholder="Masukkan password Anda"
                  value={values.password}
                  onChange={(e) =>
                    handleFieldChange("password", e.target.value)
                  }
                  className={`${INPUT_CLASS} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? "Sembunyikan password" : "Tampilkan password"
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white/85 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {errors.password ? (
                <span className="text-[11px] text-rose-400">
                  {errors.password}
                </span>
              ) : (
                <span className="text-[11px] text-white/45">
                  Minimal {MIN_PASSWORD_LENGTH} karakter.
                </span>
              )}
            </div>

            {statusMessage ? (
              <div className="flex items-start gap-2 rounded-xl border border-purple-400/30 bg-purple-500/10 px-3.5 py-2.5 text-xs text-purple-200">
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-purple-300" />
                <span>{statusMessage}</span>
              </div>
            ) : null}

            <button
              type="submit"
              className="mt-2 h-11 w-full rounded-xl bg-white text-sm font-bold text-[#0A0A0C] transition-all hover:bg-white/90 active:scale-[0.99] cursor-pointer"
            >
              {isSignup ? "Daftar Sekarang" : "Masuk"}
            </button>
          </form>

          {/* Staging Quick Access Buttons */}
          {!isSignup ? (
            <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-3">
              <p className="mb-2 text-center text-[11px] font-medium text-white/50">
                Akun Staging (Uji Coba Cepat)
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    handleStagingLogin("nadia@arkana.id", "Minutly123!")
                  }
                  className="h-9 rounded-lg border border-white/15 bg-white/[0.05] px-3 text-xs font-semibold text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  User (Nadia)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleStagingLogin("superadmin@minutly.id", "Minutly123!")
                  }
                  className="h-9 rounded-lg border border-purple-400/35 bg-purple-500/15 px-3 text-xs font-semibold text-purple-200 hover:bg-purple-500/25 transition-colors cursor-pointer"
                >
                  Superadmin
                </button>
              </div>
            </div>
          ) : null}

          {/* Toggle Login / Sign Up */}
          <p className="mt-5 text-center text-xs text-white/55">
            {isSignup ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
            <button
              type="button"
              onClick={handleModeToggle}
              className="font-bold text-white hover:underline underline-offset-4 cursor-pointer"
            >
              {isSignup ? "Masuk" : "Daftar"}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
