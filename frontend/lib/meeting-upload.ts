import type { MeetingLanguage } from "@/types/user";

export const ALLOWED_MEDIA_EXTENSIONS = [
  ".mp3",
  ".wav",
  ".m4a",
  ".mp4",
  ".webm",
] as const;

export const MAX_UPLOAD_SIZE_MB = 250;

export interface UploadValidationResult {
  readonly valid: boolean;
  readonly error?: string;
}

export function validateMeetingMediaFile(file: File): UploadValidationResult {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension = ALLOWED_MEDIA_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext),
  );

  if (!hasAllowedExtension) {
    return {
      valid: false,
      error: `Format file tidak didukung. Gunakan: ${ALLOWED_MEDIA_EXTENSIONS.join(", ")}`,
    };
  }

  const sizeMb = file.size / (1024 * 1024);
  if (sizeMb > MAX_UPLOAD_SIZE_MB) {
    return {
      valid: false,
      error: `Ukuran file (${sizeMb.toFixed(1)} MB) melebihi batas ${MAX_UPLOAD_SIZE_MB} MB.`,
    };
  }

  return { valid: true };
}

export function validateTranscriptInput(
  title: string,
  rawTranscript: string,
): UploadValidationResult {
  if (title.trim().length < 3) {
    return {
      valid: false,
      error: "Judul rapat minimal 3 karakter.",
    };
  }
  if (rawTranscript.trim().length < 30) {
    return {
      valid: false,
      error: "Teks transkrip terlalu singkat (minimal 30 karakter).",
    };
  }
  return { valid: true };
}

export function formatDurationMmSs(totalSec: number): string {
  const safeSec = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safeSec / 60);
  const secs = safeSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function getLanguageLabel(lang: MeetingLanguage): string {
  switch (lang) {
    case "ID":
      return "Bahasa Indonesia (ID)";
    case "EN":
      return "English (EN)";
    case "Auto":
      return "Auto / Campuran (ID + EN)";
  }
}
