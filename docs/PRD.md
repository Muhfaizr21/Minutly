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
| **2. Meetings** | - Pencarian judul/isi notulen, filter tanggal, status, dan tag.<br>- **Detail Meeting:**<br>  - Audio player dengan *timestamp*.<br>  - Editor Ringkasan Eksekutif & Keputusan Rapat.<br>  - Transkrip lengkap dengan *Speaker Labels* (fitur *bulk rename* `Speaker 1` -> nama asli).<br>  - Daftar Action Items khusus rapat tersebut.<br>  - Export (Markdown, PDF, DOCX), Public Share Link (read-only), dan tombol **`Send to Integrations`**. |
| **3. To-Do / Action Items** | - **Sumber:** Otomatis dari AI (n8n) + tambah manual.<br>- **Atribut Item:** Judul, deskripsi, link ke `meeting_id` + *timestamp* audio, PIC/Assignee, *Due Date* (AI konversi tanggal relatif seperti "Jumat depan"), Priority (`Low`, `Medium`, `High`), Status (`To Do`, `In Progress`, `Done`), dan *Sync Badge*.<br>- **Tampilan:** Switch antara **List View** dan **Kanban Board**.<br>- **Filter:** `All`, `My Tasks`, `Overdue`, `Completed`.<br>- **Bulk Action:** Mark Done, ubah PIC, atau Push ke integrasi (Trello/Notion/Linear) via n8n.<br>- **Automated Reminder:** Cron n8n harian (08:00) kirim pengingat H-1 / hari-H ke Email/Slack/WhatsApp. |
| **4. Templates** | - Preset global: *General Meeting*, *Weekly Standup*, *Sales Call*, *1-on-1*, *Interview*.<br>- **Custom Template Builder:** User menentukan struktur section dan instruksi khusus AI. |
| **5. Integrations** | - OAuth / Webhook connect per workspace: **Notion**, **Google Docs/Drive**, **Slack/Discord**, **Trello/Linear/Asana**, **Email/WhatsApp**.<br>- Toggle **Auto-Sync** setelah rapat selesai vs **Manual Send**. |
| **6. Team** *(Owner/Admin)* | - Undang anggota via email, atur role (`Admin` / `Member`), hapus anggota.<br>- Daftar anggota menjadi referensi pilihan **PIC** di modul To-Do. |
| **7. Billing & Quota** | - Info paket aktif (`Free`, `Pro`, `Team`), tanggal reset kuota, progress bar pemakaian menit, upgrade/downgrade, dan riwayat invoice. |
| **8. Settings** | - Profil user, ganti password, bahasa transkripsi default, dan zona waktu (untuk akurasi *due date* & jadwal reminder). |

---

### 3.2. Modul Role: SUPERADMIN (Sidebar & Halaman)

| Menu Sidebar | Fitur & Spesifikasi Konkrit |
| :--- | :--- |
| **1. Admin Dashboard** | - Metrik bisnis: Total User/Workspace Aktif, MRR, user baru minggu ini, rasio konversi Free -> Pro.<br>- Metrik operasional: Total menit diproses hari ini, rata-rata durasi proses, *failure rate* (%) workflow n8n. |
| **2. Workspaces & Users** | - Daftar seluruh tenant (Nama, Email, Plan, Kuota terpakai, Status).<br>- Aksi: **Suspend / Unsuspend**, **Manual Adjust Quota** (kompensasi/bonus menit), **Inspect Job Errors**. |
| **3. Plans & Subscriptions** | - **Plan Editor:** Atur harga, kuota menit/bulan, batas durasi per file, dan akses integrasi per paket.<br>- **Coupon Manager:** Buat & kelola kode promo.<br>- **Transaction History:** Log pembayaran gateway (`Paid`, `Pending`, `Failed`). |
| **4. Pipeline & n8n Monitor** | - **Live Job Queue Table:** `Job ID`, `Workspace`, `Durasi Audio`, `Tahap` (`Uploading`, `Transcribing`, `Summarizing`, `Distributing`), `Status`, `Error Message`.<br>- Tombol **`Retry Job`** untuk memicu ulang webhook n8n pada job yang gagal tanpa user upload ulang. |
| **5. AI Cost & Usage** | - Kalkulasi estimasi biaya riil (STT/menit + LLM token) vs *revenue* per workspace untuk memantau margin keuntungan. |
| **6. Master Templates & Prompts** | - Kelola **System Prompt** utama yang dipakai n8n untuk ekstraksi notulen & To-Do.<br>- Atur model LLM default per plan (misal `Free` -> model hemat, `Pro` -> model akurasi tinggi). |
| **7. System Config** | - Health check konektivitas (n8n Webhook, STT API, LLM API, Storage, Payment Gateway).<br>- **Maintenance Mode Toggle** (banner pengumuman & blokir sementara upload baru).<br>- Pengaturan global `max_file_size` dan format file yang diizinkan. |
| **8. Audit Logs** | - Log kronologis aksi sensitif: perubahan paket, penyesuaian kuota manual, suspend user, dan error sistem kritis. |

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
