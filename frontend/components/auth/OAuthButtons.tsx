import React from "react";

interface OAuthButtonsProps {
  readonly onProviderClick: (provider: "google" | "github") => void;
  readonly disabled?: boolean;
}

export function OAuthButtons({
  onProviderClick,
  disabled = false,
}: OAuthButtonsProps) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <button
        type="button"
        disabled={disabled}
        onClick={() => onProviderClick("google")}
        className="flex h-11 items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-transparent text-sm font-semibold text-white transition-colors hover:bg-white/[0.06] active:scale-[0.99] cursor-pointer disabled:opacity-50"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#EA4335"
            d="M12 10.2v3.9h5.5c-.2 1.3-1.5 3.9-5.5 3.9-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.5 14.6 2.6 12 2.6 6.8 2.6 2.6 6.8 2.6 12s4.2 9.4 9.4 9.4c5.4 0 9-3.8 9-9.1 0-.6-.1-1.1-.2-1.6H12z"
          />
          <path
            fill="#34A853"
            d="M3.7 7.3l3.2 2.3C7.7 7.6 9.7 6.3 12 6.3c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.5 14.6 2.6 12 2.6 8.3 2.6 5.2 4.7 3.7 7.3z"
          />
          <path
            fill="#FBBC05"
            d="M12 21.4c2.5 0 4.7-.8 6.3-2.3l-2.9-2.4c-.8.6-1.9 1-3.4 1-2.6 0-4.8-1.7-5.6-4.1l-3.2 2.5c1.5 3.1 4.7 5.3 8.8 5.3z"
          />
          <path
            fill="#4285F4"
            d="M21 12.3c0-.6-.1-1.2-.2-1.8H12v3.9h5.5c-.3 1.4-1.1 2.5-2.1 3.2l2.9 2.4c1.7-1.6 2.7-4 2.7-7.7z"
          />
        </svg>
        <span>Google</span>
      </button>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onProviderClick("github")}
        className="flex h-11 items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-transparent text-sm font-semibold text-white transition-colors hover:bg-white/[0.06] active:scale-[0.99] cursor-pointer disabled:opacity-50"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
        </svg>
        <span>Github</span>
      </button>
    </div>
  );
}
