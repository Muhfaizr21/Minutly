# Product Requirements Document (PRD) — Minutly

**Versi:** 1.0 (MVP & Roadmap)  
**Tanggal:** 2026-12-09  
**Stack:** Next.js (Frontend) · Golang MVC (Backend API) · PostgreSQL · Object Storage (S3/R2) · n8n (Workflow & AI Orchestration)

---

## 1. Ringkasan Produk
**Minutly** adalah aplikasi SaaS berbasis web untuk mengubah rekaman atau transkrip rapat menjadi **notulen terstruktur** dan **daftar tugas (*Action Items / To-Do*)** secara otomatis, lengkap dengan pelacakan PIC, tenggat waktu, pengingat otomatis, serta distribusi ke alat kerja tim (Notion, Slack, Google Docs, Trello/Linear, Email) melalui **n8n**.

### Masalah yang Diselesaikan
1. Pencatatan notulen rapat manual menyita fokus peserta saat rapat berlangsung.
2. Hasil rapat sering tersebar di chat/dokumen terpisah dan tidak terkonversi menjadi tugas yang jelas PIC serta tenggat waktunya.
3. Tidak ada tindak lanjut (*follow-up*) otomatis setelah rapat selesai.

---

## 2. Target Pengguna & Role

| Role | Deskripsi | Fokus Utama |
| :--- | :--- | :--- |
| **User — Workspace Owner / Admin** | Pemilik tim/perusahaan yang berlangganan Minutly. | Kelola anggota tim, integrasi workspace, kuota & billing, rapat, serta To-Do. |
| **User — Workspace Member** | Anggota tim yang diundang ke workspace. | Upload/rekam rapat, baca & edit notulen, kelola To-Do pribadi & tim. |
| **Superadmin** | Pemilik/operator platform SaaS Minutly. | Monitoring tenant, paket & pembayaran, monitoring pipeline n8n, kontrol biaya AI, dan konfigurasi sistem. |

---

## 3. Ruang Lingkup Fitur (100% Konkrit)

### 3.1. Modul Role: USER (Sidebar & Halaman)

| Menu Sidebar | Fitur & Spesifikasi Konkrit |
| :--- | :--- |
| **Tombol Utama: `+ New Meeting`** | 1. **Upload Audio/Video** (`.mp3`, `.wav`, `.m4a`, `.mp4`, `.webm`), pilih bahasa (`ID`, `EN`, `Auto/Campuran`), pilih template.<br>2. **Rekam di Browser** (Mic / Tab Audio) -> auto upload & proses.<br>3. **Paste Transkrip Mentah** -> langsung ekstraksi notulen & To-Do. |
| **1. Dashboard** | - Summary cards: Total rapat bulan ini, sisa kuota menit (`used / limit`), jumlah To-Do *Open*, jumlah To-Do *Overdue*.<br>- **Recent Meetings:** 5 rapat terakhir + status (`Queued`, `Processing`, `Completed`, `Failed`).<br>- **My Upcoming To-Dos:** Tugas terdekat milik user dengan checkbox cepat. |
| **2. Meetings** | - Folder / ruang proyek, pencarian judul, ringkasan, maupun **isi transkrip lintas rapat** dengan lompat timestamp.<br>- **Detail Meeting:**<br>  - Audio player waveform interaktif dengan *timestamp*.<br>  - Editor Ringkasan Eksekutif & Keputusan Rapat + **Generate Ulang (*Re-Summarize*) dengan Template Lain**.<br>  - **Tanya AI Rapat (*Chat with Meeting*):** Tanya jawab kontekstual berbasis notulen & transkrip beserta sitasi detik audio.<br>  - **Komentar & Diskusi Tim** internal dengan penandaan timestamp.<br>  - Transkrip lengkap dengan *Speaker Labels* (fitur *bulk rename* `Speaker 1` -> nama asli).<br>  - Daftar Action Items khusus rapat tersebut.<br>  - Export nyata (**Markdown**, **PDF**, **DOCX**), **Public Share Link (`/share/[id]`)** dengan masa berlaku, opsi sembunyikan transkrip, & PIN opsional, plus tombol **`Send to Integrations`**. |
| **3. To-Do / Action Items** | - **Sumber:** Otomatis dari AI (n8n) + tambah manual.<br>- **Atribut Item:** Judul, deskripsi, link ke `meeting_id` + *timestamp* audio, PIC/Assignee, *Due Date* (AI konversi tanggal relatif seperti "Jumat depan"), Priority (`Low`, `Medium`, `High`), Status (`To Do`, `In Progress`, `Review`, `Done`), dan *Sync Badge*.<br>- **Tampilan:** Switch antara **List View** dan **Kanban Board** (*drag-and-drop*).<br>- **Filter:** `Semua`, `Tugas Saya`, `Overdue`, `Selesai`.<br>- **Bulk Action:** Mark Done, ubah PIC, atau Push ke integrasi (Trello/Notion/Linear) via n8n.<br>- **Automated Reminder:** Cron n8n harian (08:00) kirim pengingat H-1 / hari-H ke Email/Slack/WhatsApp. |
| **4. Calendar & Auto-Join** | - Hubungkan **Google Calendar** & **Microsoft Outlook** untuk menarik jadwal rapat mendatang.<br>- Toggle **Auto-Record / Auto-Join Bot** per rapat, tempel tautan Zoom / Google Meet / Teams, serta pilih preset template sebelum rapat dimulai. |
| **5. Templates** | - Preset global: *General Meeting*, *Weekly Standup*, *Sales Call*, *1-on-1*, *Interview* + pratinjau struktur output.<br>- **Custom Template Builder:** User menentukan struktur section dan instruksi khusus AI. |
| **6. Integrations** | - OAuth / Webhook connect per workspace: **Notion**, **Google Docs/Drive**, **Slack/Discord**, **Trello/Linear**, **WhatsApp**, **Email**.<br>- Toggle **Auto-Sync** setelah rapat selesai vs **Manual Send**, plus **Riwayat Log Pengiriman WF-2 & Pengingat WF-3** di level workspace. |
| **7. Team** *(Owner/Admin)* | - Undang anggota via email, atur role (`Admin` / `Member`), hapus anggota, dan grafik beban kerja PIC.<br>- Daftar anggota menjadi referensi pilihan **PIC** di modul To-Do. |
| **8. Billing & Quota** | - Info paket aktif (`Free`, `Pro`, `Team`), tanggal reset kuota, progress bar pemakaian menit, upgrade/downgrade, dan riwayat invoice. |
| **9. Settings** | - Profil user, ganti password, bahasa transkripsi default, dan zona waktu (untuk akurasi *due date* & jadwal reminder). |

---

### 3.2. Modul Role: SUPERADMIN (Sidebar & Halaman — 15 Modul Lengkap Bahasa Indonesia)

| Menu Sidebar | Fitur & Spesifikasi Konkrit |
| :--- | :--- |
| **1. Dasbor Admin** (`/superadmin`) | - Metrik bisnis: Total Workspace Aktif, Pendaftar Baru, MRR Platform, dan rasio konversi Free -> Pro.<br>- Metrik operasional: Total menit diproses, *failure rate* (%) workflow n8n, distribusi tahap pipeline, distribusi biaya provider AI, tren harian job, jadwal cron n8n, dan persetujuan permintaan kuota tertunda.<br>- Filter laporan (`Mingguan` / `Bulanan` / `Tahunan`) dan rentang tanggal dinamis. |
| **2. Workspace & Pengguna** (`/superadmin/workspaces`) | - Daftar seluruh tenant (Nama, Owner, Email, Paket, Kuota terpakai, Status) + grafik pemakaian kuota vs batas paket.<br>- Aksi: **Suspend / Aktifkan**, **Tambah Kuota Manual** lewat modal dengan kolom **alasan wajib** (otomatis tercatat di Log Audit), dan inspeksi error job terakhir. |
| **3. Paket & Langganan** (`/superadmin/plans`) | - **Editor Paket:** Atur harga, kuota menit/bulan, batas durasi per file, dan akses integrasi untuk `Free`, `Pro`, `Team`.<br>- **Manajer Kupon:** Buat, aktifkan, atau nonaktifkan kode promo.<br>- **Riwayat Transaksi & Grafik MRR:** Pertumbuhan MRR vs biaya operasional dan log pembayaran (`Paid`, `Pending`, `Failed`). |
| **4. Rekap Keuangan** (`/superadmin/finance`) | - **Ringkasan Eksekutif & Arus Kas:** Pendapatan kotor, total pengeluaran (STT, LLM, Storage, Infra, Biaya Gateway), pajak PPN 11%, laba bersih (*net profit*), dan dana tertahan/refund.<br>- **Visualisasi Interaktif Multi-Dimensi:** Grafik tren arus kas & laba bersih per periode (`Mingguan`, `Bulanan`, `Kuartalan`, `Tahunan`), porsi kontributor pendapatan per segmen paket/tenant, komposisi kanal pembayaran (QRIS, VA, Kartu Kredit, Transfer), alokasi pos pengeluaran, dan faktor pendorong naik-turunnya margin.<br>- **Buku Besar & Rekonsiliasi:** Tabel transaksi masuk/keluar, catat pengeluaran manual, verifikasi pembayaran/refund, dan **`Ekspor Rekap CSV`**. |
| **4. Monitor Pipeline & n8n** (`/superadmin/pipeline`) | - Grafik throughput eksekusi webhook n8n per 3 jam.<br>- **Tabel Antrean Job Langsung:** `Job ID`, `Workspace`, `Durasi Audio`, `Tahap` (`Uploading`, `Transcribing`, `Summarizing`, `Distributing`), `Status`, `Pesan Error`.<br>- Tombol **`Retry Job`** satuan maupun **`Retry Semua Gagal`** tanpa user upload ulang. |
| **5. Biaya AI & Pemakaian** (`/superadmin/ai-cost`) | - Grafik perbandingan Revenue vs Biaya API (STT + LLM) per tenant.<br>- Tabel rincian margin per workspace dan tombol **`Ekspor CSV`** riil untuk laporan keuangan. |
| **6. Template & Prompt AI** (`/superadmin/prompts`) | - Grafik jumlah eksekusi prompt per paket.<br>- Editor **System Prompt** terpusat untuk n8n dan pilihan model LLM default per paket (`Free`, `Pro`, `Team`). |
| **7. Penjadwal Cron & Pengingat** (`/superadmin/scheduler`) | - Status & kontrol **WF-3 (`Pengingat To-Do Harian 08:00`)** serta cron cleanup/reset kuota.<br>- Breakdown pengiriman per zona waktu (`WIB`, `WITA`, `WIT`, `UTC`) ke Email, Slack, & WhatsApp.<br>- Aksi: **`Jeda / Lanjutkan Cron`**, **`Jalankan Manual Sekarang`**, dan tabel log pengiriman pengingat. |
| **8. Integrasi & OAuth Global** (`/superadmin/integrations`) | - Konfigurasi OAuth App platform (Notion, Google Docs/Drive, Slack, Discord, Trello, Linear, WhatsApp).<br>- Daftar workspace dengan token OAuth `Expired/Revoked` + tombol **`Kirim Pengingat Reconnect`**.<br>- Rotasi `X-Minutly-Secret`, status kunci AES-256, dan tombol **`Uji Ping Webhook n8n`**. |
| **9. Penyimpanan & Retensi** (`/superadmin/storage`) | - Grafik pemakaian Object Storage (S3/Cloudflare R2) per workspace, jumlah *orphan files*, dan estimasi biaya storage.<br>- Kebijakan retensi audio otomatis per paket (misal `Free` 7 hari, `Pro` 90 hari, `Team` 365 hari; teks notulen tetap disimpan).<br>- Aksi: **`Pindai & Bersihkan File Yatim`** dan **`Jalankan Pembersihan Retensi`**. |
| **10. Feature Flags & Rilis** (`/superadmin/releases`) | - Matriks **Feature Flags** (`browser_recording`, `whatsapp_reminder`, `rag_chat_meeting`, `auto_join_bot`, `export_docx`) dengan target rollout (`Semua`, `Pro & Team`, `Whitelist`).<br>- Pembuat **Banner Pengumuman In-App** dengan preview langsung dan jadwal tayang. |
| **11. Konfigurasi Sistem** (`/superadmin/system-config`) | - Uji konektivitas & grafik latensi API (n8n, Deepgram, R2/S3, PostgreSQL).<br>- **Mode Pemeliharaan Toggle**, batas global ukuran file (`MB`), dan format file yang diizinkan. |
| **12. Dukungan & Impersonasi** (`/superadmin/support`) | - Antrean tiket keluhan user terkait meeting/kuota/sinkronisasi.<br>- **Inspektor Error Ramah Privasi:** Hanya menampilkan metadata teknis & stack trace n8n tanpa membocorkan transkrip rahasia.<br>- Aksi: **`Impersonasi Read-Only (15 Menit)`** (wajib alasan, tercatat di Log Audit), **`Kompensasi Kuota`**, dan **`Tandai Selesai`**. |
| **13. Anti-Abuse & API Key** (`/superadmin/security`) | - Pemblokiran domain email sementara (*disposable email*), batas upload per jam per IP, dan tabel IP/akun mencurigakan (`Blokir IP` / `Whitelist`).<br>- Manajemen **API Key Platform/Partner** (buat, *revoke*, dan atur *rate limit*). |
| **14. Tim Admin & RBAC** (`/superadmin/team`) | - Manajemen akun operator internal (`Root Owner`, `Pipeline DevOps`, `Finance & Billing`, `Customer Support`) dan status 2FA.<br>- **Matriks Hak Akses (RBAC):** Pengaturan izin spesifik per role internal + modal **`Undang Admin`**. |
| **15. Log Audit** (`/superadmin/audit-logs`) | - Grafik distribusi severity mingguan (`Info`, `Warning`, `Critical`), filter severity, **Ekspor CSV**, dan catatan kronologis seluruh aksi sensitif Superadmin & sistem. |

---

## 4. Non-Functional Requirements
1. **Asynchronous Processing:** Proses transkripsi & AI tidak boleh memblokir HTTP request utama (maksimal response upload/submit < 2 detik, proses berjalan di background via n8n).
2. **Keamanan & Multi-Tenancy:** Isolasi data ketat berbasis `workspace_id` pada setiap query di backend Golang. Token OAuth integrasi pihak ketiga disimpan terenkripsi di database.
3. **Reliability:** Webhook antara Golang dan n8n dilindungi dengan *shared secret signature* (HMAC / Bearer token) dan mekanisme *idempotency/retry*.
4. **Dukungan Bahasa:** Akurat untuk Bahasa Indonesia, Bahasa Inggris, serta percakapan campur (*code-switching*).

---

## 5. Roadmap Rilis
* **Phase 1 (MVP):** Auth & Workspace, Upload Audio/Video + Paste Transkrip, Pipeline n8n (STT + Speaker Diarization + Notulen + To-Do), Editor Meeting Detail, Halaman To-Do (List + Kanban), Kuota Dasar, dan Superadmin Pipeline Monitor.
* **Phase 2 (Automasi & Billing):** Integrasi OAuth (Notion, Google Docs, Slack, Trello), Cron Reminder To-Do via n8n, Payment Gateway & Plan Editor.
* **Phase 3 (Growth):** Rekam tab browser / Chrome Extension, *Chat with Meeting* (RAG), dan sinkronisasi kalender (Google Calendar / Outlook).
