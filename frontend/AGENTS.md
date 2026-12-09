<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:minutly-engineering-rules -->

## Minutly Engineering Rules (Mandatory)

Aturan di bawah ini **wajib dijalankan otomatis** pada setiap pembuatan atau perubahan kode di `frontend/`:

### 1. Dokumen Selalu Menjadi Acuan (Source of Truth)
- Sebelum membangun halaman, komponen, state, atau integrasi API baru, **selalu baca dan jadikan acuan**:
  - `../docs/PRD.md` — untuk kepatuhan fitur role **User**, modul **To-Do / Action Items**, dan role **Superadmin**.
  - `../docs/ARCHITECTURE.md` — untuk alur data, kontrak API Golang MVC, alur *Presigned URL* upload, dan integrasi asinkron **n8n**.
- Jangan mengarang endpoint, field data, atau perilaku fitur yang bertentangan dengan kedua dokumen tersebut. Jika ada perubahan spesifikasi, perbarui dokumennya terlebih dahulu atau bersamaan.

### 2. Clean Code
- **Penamaan Jelas & Konsisten:** Gunakan nama variabel, fungsi, hook, dan komponen yang deskriptif sesuai domain Minutly (`Meeting`, `ActionItem`, `TranscriptSegment`, `Workspace`).
- **Fungsi & Komponen Ringkas:** Pecah komponen besar menjadi sub-komponen kecil dengan *shallow nesting* (gunakan *early return*).
- **DRY (No Duplication):** Ekstrak logika berulang (formatting tanggal/durasi, status badge, API error handling) ke `lib/` atau `hooks/`.
- **Type Safety Ketat:** Gunakan TypeScript secara penuh; dilarang memakai `any` kecuali benar-benar terpaksa dengan alasan terdokumentasi.
- **Zero Slop:** Hapus *unused imports*, *dead code*, dan `console.log` sisa debugging sebelum selesai.

### 3. Prinsip SOLID
- **Single Responsibility (SRP):** Satu file/komponen/hook hanya memiliki satu tanggung jawab (pisahkan tampilan JSX, logika state/hook, dan pemanggilan API).
- **Open/Closed (OCP):** Rancang komponen UI (misal `Button`, `Badge`, `TaskCard`, `Sidebar`) agar mudah diperluas lewat props/komposisi tanpa membongkar kode inti yang sudah stabil.
- **Liskov Substitution (LSP):** Varian komponen atau implementasi adapter harus mematuhi kontrak props dan perilaku dasar yang sama.
- **Interface Segregation (ISP):** Buat TypeScript `interface`/`type` props yang ramping dan spesifik; jangan memaksa komponen menerima objek besar yang tidak dipakainya.
- **Dependency Inversion (DIP):** Komponen dan halaman bergantung pada abstraksi *service/API client* atau custom hooks, bukan memanggil `fetch` mentah langsung di dalam komponen presentasi.

### 4. Keamanan (Security-First)
- **Proteksi Rahasia:** Jangan pernah menaruh API key, JWT secret, token OAuth, atau `X-Minutly-Secret` di kode frontend. Gunakan `NEXT_PUBLIC_*` hanya untuk konfigurasi non-sensitif.
- **Validasi Input:** Validasi seluruh input form, ukuran/tipe file upload, dan parameter URL di sisi klien sebelum dikirim ke backend.
- **Anti-XSS & Safe Rendering:** Hindari `dangerouslySetInnerHTML`; jika harus merender Markdown/HTML (misal ringkasan notulen), gunakan renderer/sanitizer yang aman.
- **Role & Auth Guard:** Lindungi seluruh rute privat dan menu **Superadmin** dengan pengecekan sesi & role yang ketat (ingat: validasi akhir tetap di backend).
- **Upload Aman:** Upload file rekaman audio/video wajib menggunakan *Presigned URL* dari backend Golang sesuai `../docs/ARCHITECTURE.md`, bukan dikirim langsung ke n8n.

<!-- END:minutly-engineering-rules -->
