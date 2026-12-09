# Minutly

**AI-Powered Meeting Minutes & Action Items SaaS** — Transformasi rekaman dan transkrip rapat menjadi notulen terstruktur, daftar tugas (*To-Do / Action Items*) yang jelas PIC dan tenggat waktunya, serta distribusi otomatis ke alur kerja tim Anda menggunakan **n8n**.

---

## Fitur Utama

### Role: User (Workspace)
- **Multi-Input Meeting:** Upload audio/video (`.mp3`, `.wav`, `.m4a`, `.mp4`, `.webm`), rekam langsung dari browser, atau tempel transkrip mentah.
- **Notulen Terstruktur & Diarization:** Ringkasan eksekutif, keputusan rapat, dan transkrip lengkap dengan pelabelan pembicara (*Speaker Labels*).
- **Manajemen To-Do / Action Items:** Ekstraksi tugas otomatis lengkap dengan PIC, *due date*, prioritas, tautan *timestamp* audio, tampilan **List & Kanban Board**, serta pengingat otomatis harian.
- **Integrasi Otomatis (via n8n):** Sinkronisasi notulen dan tugas ke Notion, Google Docs, Slack/Discord, Trello/Linear, dan Email.
- **Manajemen Tim & Kuota:** Pengelolaan anggota workspace, template notulen kustom, serta pemantauan kuota menit bulanan.

### Role: Superadmin (Platform Operator)
- **Admin Dashboard:** Pemantauan metrik tenant aktif, MRR, pemakaian menit, dan *failure rate* sistem.
- **Pipeline & n8n Monitor:** Pelacakan status eksekusi *job* secara *real-time* beserta fitur **Retry Job**.
- **AI Cost & Usage Tracker:** Pemantauan estimasi biaya API (STT & LLM) dibandingkan paket langganan per workspace.
- **Plans, Master Prompts & System Config:** Pengaturan batas paket, *system prompt* AI terpusat, mode *maintenance*, dan *audit logs*.

---

## Arsitektur & Tech Stack

| Komponen | Teknologi | Peran |
| :--- | :--- | :--- |
| **Frontend** | Next.js (App Router, TypeScript, Tailwind CSS) | Antarmuka User & Superadmin, Audio Player, Editor Notulen, Kanban To-Do |
| **Backend API** | Golang (Arsitektur MVC) | Auth JWT, RBAC, Validasi Kuota, Presigned URL, & Webhook Gateway |
| **Workflow Engine** | n8n | Orkestrasi asinkron STT + Diarization, LLM Extraction, Distribusi & Cron Reminder |
| **Database** | PostgreSQL | Penyimpanan relasional multi-tenant & *job logs* |
| **Object Storage** | S3 / Cloudflare R2 | Penyimpanan file rekaman audio/video |

---

## Struktur Repositori

```text
Minutly/
├── frontend/               # Aplikasi web Next.js (App Router + Tailwind CSS)
├── backend/                # Layanan REST API Golang dengan struktur MVC
│   ├── config/             # Konfigurasi database, environment, & secret
│   ├── controllers/        # Handler HTTP & logika endpoint
│   ├── models/             # Entitas data & query database
│   ├── routes/             # Definisi routing & middleware
│   └── views/              # Presenter / format response JSON standar
└── docs/                   # Dokumentasi produk & arsitektur sistem
    ├── PRD.md              # Product Requirements Document
    └── ARCHITECTURE.md     # System Architecture, ERD, & Spesifikasi Workflow n8n
```

---

## Dokumentasi

- [Product Requirements Document (PRD)](docs/PRD.md) — Spesifikasi lengkap fitur User, modul To-Do, Superadmin, dan roadmap rilis.
- [System Architecture](docs/ARCHITECTURE.md) — Diagram alur sistem, skema database PostgreSQL, dan spesifikasi 4 workflow n8n.

---

## Memulai Pengembangan (Development)

### 1. Menjalankan Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```
Aplikasi frontend berjalan di `http://localhost:3000`.

### 2. Menjalankan n8n (Lokal)
```bash
n8n start
```
Dashboard n8n dapat diakses di `http://localhost:5678`.

### 3. Backend (Golang MVC)
Struktur folder MVC di `backend/` telah disiapkan untuk pengembangan modul API, koneksi PostgreSQL, dan integrasi webhook n8n.

---

## Lisensi
Hak Cipta © 2026 Minutly. Seluruh hak cipta dilindungi.
