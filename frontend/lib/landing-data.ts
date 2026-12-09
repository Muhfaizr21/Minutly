import type {
  CustomerStoryItem,
  DistributionPreviewItem,
  FaqItem,
  FloatingWorkspaceBadge,
  FooterColumn,
  HeroQuickPrompt,
  MeetingAnalyticsRow,
  NavDropdownConfig,
  SpeakerTranscriptItem,
  TestimonialItem,
  TopTemplateItem,
  TrustedTeamLogo,
} from "@/types/landing";

export const SCENIC_ASSETS = {
  heroPoster: "/images/hero-minutly.jpg",
  grainTexture:
    "https://res.cloudinary.com/passionfroot/image/upload/dpr_2.0/f_png/q_auto/c_fill,h_64,w_64/v1/website/grain",
  bannerStrategy: "/images/banner-strategy.jpg",
  bannerStrategyBlur: "/images/banner-strategy.jpg",
  bannerMountain: "/images/banner-mountain.jpg",
  bannerMountainBlur: "/images/banner-mountain.jpg",
  bannerPlaybook: "/images/banner-playbook.jpg",
  bannerPlaybookBlur: "/images/banner-playbook.jpg",
  footerScenic: "/images/footer-minutly.jpg",
  footerScenicBlur: "/images/footer-minutly.jpg",
  trailerThumb: "/images/hero-minutly.jpg",
} as const;

export const NAV_DROPDOWNS: readonly NavDropdownConfig[] = [
  {
    id: "workspace",
    triggerLabel: "Untuk Tim",
    mainItems: [
      {
        id: "minutes",
        label: "Meetings & Notulen AI",
        description:
          "Upload rekaman, rekam langsung dari browser, atau paste transkrip jadi notulen rapi.",
        href: "#meet-minutly",
        iconName: "mic",
      },
      {
        id: "todos",
        label: "To-Do & Kanban Rapat",
        description:
          "Ekstrak Action Items otomatis lengkap dengan PIC, due date, prioritas, dan timestamp audio.",
        href: "#action-center",
        badge: "Core",
        iconName: "checkSquare",
      },
      {
        id: "n8n-sync",
        label: "Automasi Integrasi n8n",
        description:
          "Distribusi otomatis ke Notion, Google Docs, Slack, Trello, Linear, dan reminder jam 08:00.",
        href: "#meet-minutly",
        badge: "n8n",
        iconName: "workflow",
      },
    ],
    resourceItems: [
      {
        id: "templates",
        label: "Preset & Custom Templates",
        href: "#playbook-section",
        iconName: "fileText",
      },
      {
        id: "stories",
        label: "Kisah Sukses Tim",
        href: "#customer-stories",
        iconName: "bookOpen",
      },
    ],
  },
  {
    id: "platform",
    triggerLabel: "Platform & Kontrol",
    mainItems: [
      {
        id: "team-quota",
        label: "Workspace & Kuota Menit",
        description:
          "Kelola anggota tim, role Admin/Member, serta pemantauan kuota menit transkripsi bulanan.",
        href: "#action-center",
        iconName: "layers",
      },
      {
        id: "superadmin",
        label: "Pipeline & n8n Monitor",
        description:
          "Visibilitas penuh status antrean job, Retry Job sekali klik, dan kontrol biaya STT & LLM.",
        href: "#playbook-section",
        iconName: "shield",
      },
      {
        id: "pricing",
        label: "Paket Free, Pro & Team",
        description:
          "Mulai gratis 60 menit/bulan, upgrade kapan saja sesuai pertumbuhan rapat tim Anda.",
        href: "#faq-section",
        iconName: "creditCard",
      },
    ],
    resourceItems: [
      {
        id: "security",
        label: "Enkripsi OAuth AES-256",
        href: "#faq-section",
        iconName: "shield",
      },
      {
        id: "faq",
        label: "FAQ & Dokumentasi",
        href: "#faq-section",
        iconName: "sparkles",
      },
    ],
  },
] as const;

export const HERO_COPY = {
  headline: "OS Notulen Rapat & Eksekusi Tim untuk Era AI",
  subtitle:
    "Ubah setiap percakapan rapat menjadi keputusan terstruktur dan Action Items otomatis. Rekam, ekstrak PIC & tenggat waktu, lalu distribusikan lewat n8n — tanpa catat manual, tanpa tugas terlewat, tanpa kekacauan.",
  primaryCta: "Mulai gratis",
  secondaryCta: "Lihat demo 60 detik",
  composerPlaceholder: "Tanyakan apa saja pada Minutly AI...",
  composerBadge: "Workspace",
  trustedHeadline: "Dipercaya tim produk, engineering, dan operasional modern",
} as const;

export const HERO_QUICK_PROMPTS: readonly HeroQuickPrompt[] = [
  {
    key: "transcribe",
    label: "Transkrip & Ringkas",
    prompt:
      "Ringkas keputusan rapat @[Weekly Product Sync] lengkap dengan label pembicara ID/EN",
    borderColor: "rgba(251, 146, 60, 0.85)",
    glowColor: "rgba(251, 146, 60, 0.32)",
    glowStrongColor: "rgba(251, 146, 60, 0.52)",
    tilt: { rotateX: -6, rotateY: -7 },
  },
  {
    key: "extract",
    label: "Ekstrak Action Items",
    prompt:
      "Ubah komitmen di @[Sprint Planning Q4] menjadi To-Do lengkap PIC, prioritas & due date",
    borderColor: "rgba(74, 222, 128, 0.85)",
    glowColor: "rgba(74, 222, 128, 0.32)",
    glowStrongColor: "rgba(74, 222, 128, 0.52)",
    tilt: { rotateX: 3, rotateY: -1.5 },
  },
  {
    key: "distribute",
    label: "Distribusi via n8n",
    prompt:
      "Kirim notulen @[Client Kickoff] ke Notion & Slack lalu jadwalkan pengingat H-1",
    borderColor: "rgba(168, 85, 247, 0.85)",
    glowColor: "rgba(168, 85, 247, 0.32)",
    glowStrongColor: "rgba(168, 85, 247, 0.52)",
    tilt: { rotateX: 5.5, rotateY: 6 },
  },
] as const;

export const TRUSTED_TEAMS: readonly TrustedTeamLogo[] = [
  { id: "nusa", name: "NusaCloud", tagline: "Enterprise Infra" },
  { id: "karsa", name: "KarsaPay", tagline: "Fintech OS" },
  { id: "lingkar", name: "LingkarAI", tagline: "Applied Labs" },
  { id: "arkana", name: "Arkana Studio", tagline: "Product Agency" },
  { id: "velocita", name: "Velocita", tagline: "Logistics Tech" },
  { id: "zenith", name: "ZenithOps", tagline: "Cloud Security" },
  { id: "mercusuar", name: "Mercusuar", tagline: "Venture Builder" },
  { id: "svara", name: "SvaraTech", tagline: "Media SaaS" },
  { id: "gradia", name: "Gradia", tagline: "B2B Commerce" },
  { id: "orbit", name: "OrbitWorks", tagline: "Remote Workspace" },
] as const;

export const STICKY_HERO_QUOTE = {
  companyName: "KarsaPay",
  block1:
    "“Rapat mingguan kami selalu produktif, tapi tindak lanjutnya sering tenggelam di chat.",
  block2:
    "Saya yakin harus ada cara yang lebih rapi. Itulah alasan seluruh tim kami beralih ke Minutly.”",
  authorName: "Rani Kusuma",
  authorRole: "VP of Operations & Product",
  authorInitials: "RK",
} as const;

export const SPEAKER_TRANSCRIPT_ITEMS: readonly SpeakerTranscriptItem[] = [
  {
    id: "sp-1",
    speakerLabel: "Speaker 1",
    speakerName: "Budi Santoso",
    role: "Head of Engineering",
    source: "audio",
    summary:
      "Finalisasi endpoint Presigned URL di Golang MVC selesai hari Kamis sebelum integrasi webhook n8n.",
    duration: "14m 20s",
    tasksCount: 3,
    timestamp: "08:14",
    avatarColor: "bg-orange-100 text-orange-700",
  },
  {
    id: "sp-2",
    speakerLabel: "Speaker 2",
    speakerName: "Nadia Putri",
    role: "Product Lead",
    source: "zoom",
    summary:
      "Revisi struktur template Weekly Standup dan kunci scope MVP untuk rilis beta ke 25 workspace pertama.",
    duration: "11m 05s",
    tasksCount: 2,
    timestamp: "19:42",
    avatarColor: "bg-purple-100 text-purple-700",
  },
  {
    id: "sp-3",
    speakerLabel: "Speaker 3",
    speakerName: "Dimas Pratama",
    role: "Growth & Partnerships",
    source: "zoom",
    summary:
      "Kirimkan deck proposal komersial ke PT Maju Jaya maksimal Jumat pukul 15.00 WIB beserta estimasi kuota.",
    duration: "09m 48s",
    tasksCount: 2,
    timestamp: "31:10",
    avatarColor: "bg-emerald-100 text-emerald-700",
  },
  {
    id: "sp-4",
    speakerLabel: "Speaker 4",
    speakerName: "Clara Wijaya",
    role: "Design Systems",
    source: "transcript",
    summary:
      "Siapkan tampilan Kanban Board & List View pada halaman To-Do lengkap dengan badge status sinkronisasi.",
    duration: "07m 15s",
    tasksCount: 1,
    timestamp: "42:55",
    avatarColor: "bg-sky-100 text-sky-700",
  },
] as const;

export const DISTRIBUTION_PREVIEWS: readonly DistributionPreviewItem[] = [
  {
    id: "dist-notion",
    channel: "Notion Database",
    target: "Engineering Sprint Hub",
    badges: ["1x Ringkasan", "4x Keputusan", "8x To-Do"],
    totalTasks: "Auto-Sync",
    messagePreview:
      "Notulen Sprint Sync #14 berhasil diformat lengkap dengan tabel PIC dan link timestamp audio.",
    highlightTarget: "Notion · Trello · Slack",
    accentColor: "#EB6928",
  },
  {
    id: "dist-slack",
    channel: "Slack Channel",
    target: "#product-weekly-sync",
    badges: ["1x Executive Brief", "5x Mention PIC"],
    totalTasks: "Instant",
    messagePreview:
      "Ringkasan 5 poin utama & daftar Action Items dikirim ke channel tim beserta pengingat H-1.",
    highlightTarget: "#product-weekly-sync",
    accentColor: "#10B981",
  },
  {
    id: "dist-trello",
    channel: "Linear & Trello",
    target: "Q4 Roadmap Board",
    badges: ["8x Action Card", "Due Date Sync"],
    totalTasks: "Synced",
    messagePreview:
      "Setiap kalimat komitmen otomatis menjadi kartu tugas di kolom To Do tanpa input manual.",
    highlightTarget: "Linear & Google Docs",
    accentColor: "#B26BF5",
  },
] as const;

export const EDITORIAL_MID_QUOTE = {
  companyName: "Velocita Tech",
  line1:
    "“Mencatat notulen rapat dulu selalu menguras fokus diskusi. Saya jarang terkesan dengan tool produktivitas AI, tapi Minutly benar-benar langsung bekerja.",
  line2:
    "Upload rekaman selesai rapat, dan dalam hitungan detik seluruh ringkasan, PIC, hingga kartu Trello tim langsung siap dieksekusi.”",
  authorName: "Arif Rahman",
  authorRole: "Chief Technology Officer | Engineering Operations",
  authorInitials: "AR",
} as const;

export const MEETING_ANALYTICS_ROWS: readonly MeetingAnalyticsRow[] = [
  {
    id: "m-1",
    initial: "W",
    title: "Weekly Product & Engineering Sync",
    division: "Product",
    date: "09 Des",
    noteHighlight: "Keputusan skema Presigned URL S3/R2 & kontrak webhook n8n",
    duration: "48m",
    actionItems: "9 tugas",
    completionRate: "94%",
  },
  {
    id: "m-2",
    initial: "E",
    title: "Enterprise Discovery — PT Maju Jaya",
    division: "Sales",
    date: "08 Des",
    noteHighlight: "Kirim proposal paket Team 600 menit & jadwal POC keamanan",
    duration: "36m",
    actionItems: "6 tugas",
    completionRate: "100%",
    isExternal: true,
  },
  {
    id: "m-3",
    initial: "A",
    title: "Architecture Review Golang MVC",
    division: "Engineering",
    date: "07 Des",
    noteHighlight: "Audit isolasi workspace_id, JWT guard & idempotency callback",
    duration: "55m",
    actionItems: "11 tugas",
    completionRate: "91%",
  },
  {
    id: "m-4",
    initial: "Q",
    title: "Q4 GTM & Partnerships Standup",
    division: "Sales",
    date: "06 Des",
    noteHighlight: "Evaluasi konversi Free ke Pro & optimasi onboarding workspace",
    duration: "29m",
    actionItems: "5 tugas",
    completionRate: "88%",
  },
  {
    id: "m-5",
    initial: "S",
    title: "Sprint Retrospective & QA Triage",
    division: "Engineering",
    date: "05 Des",
    noteHighlight: "Penanganan bilingual code-switching ID/EN pada diarization",
    duration: "42m",
    actionItems: "7 tugas",
    completionRate: "96%",
  },
] as const;

export const TOP_TEMPLATES: readonly TopTemplateItem[] = [
  {
    rank: 1,
    completions: "96%",
    metricUnit: "selesai",
    triggerTag: "Format: Ringkasan 5 poin + Blocker + PIC jelas",
    outcomeTag: "Waktu tindak lanjut 3.4x lebih cepat dibanding catatan bebas",
    templateName: "Weekly Sprint & Standup",
    sampleMeeting: "Rapat sinkronisasi mingguan Product, Backend Golang & QA",
    avatarInitials: "WS",
    accentBg: "bg-orange-100 text-orange-800",
  },
  {
    rank: 2,
    completions: "92%",
    metricUnit: "selesai",
    triggerTag: "Format: Kebutuhan klien + Budget + Next Steps H+1",
    outcomeTag: "Follow-up proposal terkirim otomatis ke Notion & Email tim",
    templateName: "Sales & Client Discovery Call",
    sampleMeeting: "Presentasi solusi enterprise & negosiasi ruang lingkup proyek",
    avatarInitials: "SC",
    accentBg: "bg-purple-100 text-purple-800",
  },
  {
    rank: 3,
    completions: "89%",
    metricUnit: "selesai",
    triggerTag: "Format: Feedback dua arah + Career goal + Komitmen 2 minggu",
    outcomeTag: "Histori komitmen 1-on-1 selalu terlacak tanpa dokumen tercecer",
    templateName: "Manager 1-on-1 & Coaching",
    sampleMeeting: "Evaluasi progres bulanan anggota tim & penghapusan blocker",
    avatarInitials: "1:1",
    accentBg: "bg-emerald-100 text-emerald-800",
  },
] as const;

export const TESTIMONIALS: readonly TestimonialItem[] = [
  {
    id: "t-1",
    companyName: "NusaCloud",
    quote:
      "“Dengan Minutly, kecepatan eksekusi hasil rapat lintas divisi kami meningkat drastis.\nBukan sekadar merangkum teks; ini sistem yang memastikan setiap komitmen rapat berubah menjadi To-Do yang benar-benar selesai.”",
    authorName: "Raina Sabira",
    authorTitle: "VP of Product Operations",
    authorInitials: "RS",
    meshVariant: "pink",
  },
  {
    id: "t-2",
    companyName: "Gradia",
    quote:
      "“Yang kami butuhkan adalah sistem yang memahami percakapan campur Bahasa Indonesia dan Inggris tanpa salah menangkap siapa PIC tugasnya — dan Minutly mengeksekusinya dengan mulus.”",
    authorName: "Kevin Firmansyah",
    authorTitle: "Head of Engineering",
    authorInitials: "KF",
    meshVariant: "purple",
  },
  {
    id: "t-3",
    companyName: "Arkana Studio",
    quote:
      "“Klien agensi kami kagum karena 3 menit setelah Google Meet selesai, notulen rapi beserta daftar Action Items sudah masuk ke Notion dan Slack mereka secara otomatis berkat workflow n8n Minutly.”",
    authorName: "Dinda Maharani",
    authorTitle: "Managing Partner & Client Lead",
    authorInitials: "DM",
    meshVariant: "orange",
  },
  {
    id: "t-4",
    companyName: "ZenithOps",
    quote:
      "“Fitur timestamp audio di setiap item To-Do menyelamatkan tim kami dari salah paham. Klik satu tugas di Kanban board, dan kami langsung mendengar detik rekaman saat keputusan itu disepakati.”",
    authorName: "Bagas Prasetyo",
    authorTitle: "Technical Program Manager",
    authorInitials: "BP",
    meshVariant: "blue",
  },
  {
    id: "t-5",
    companyName: "LingkarAI",
    quote:
      "“Minutly terasa seperti punya sekretaris eksekutif dan project manager di setiap rapat. Cron reminder jam 08:00 pagi membuat angka tugas overdue kami turun lebih dari 80%.”",
    authorName: "Vincent Kurniawan",
    authorTitle: "Lead AI Architect",
    authorInitials: "VK",
    meshVariant: "emerald",
  },
] as const;

export const FLOATING_WORKSPACE_BADGES: readonly FloatingWorkspaceBadge[] = [
  {
    id: "fb-1",
    label: "Notion Auto-Sync",
    roleTag: "Database Notulen & Action Items",
    initials: "N",
    avatarBg: "bg-ink-900 text-white",
    position: { top: "18%", left: "18%" },
    parallaxFactor: 1.2,
    visibility: "all",
  },
  {
    id: "fb-2",
    label: "Budi · Engineering",
    roleTag: "3 To-Do selesai hari ini",
    initials: "BS",
    avatarBg: "bg-orange-500 text-white",
    position: { top: "27%", left: "11%" },
    parallaxFactor: 0.9,
    visibility: "all",
  },
  {
    id: "fb-3",
    label: "Slack #weekly-sync",
    roleTag: "Ringkasan terkirim otomatis",
    initials: "SL",
    avatarBg: "bg-purple-600 text-white",
    position: { top: "18%", right: "26%" },
    parallaxFactor: 1.1,
    visibility: "all",
  },
  {
    id: "fb-4",
    label: "n8n Workflow Engine",
    roleTag: "4 Pipeline aktif · 99.8% sukses",
    initials: "n8",
    avatarBg: "bg-rose-500 text-white",
    position: { top: "13%", right: "9%" },
    parallaxFactor: 0.7,
    visibility: "md",
  },
  {
    id: "fb-5",
    label: "Google Docs Export",
    roleTag: "Folder Rapat Direksi",
    initials: "GD",
    avatarBg: "bg-sky-600 text-white",
    position: { top: "66%", left: "19%" },
    parallaxFactor: 1.0,
    visibility: "all",
  },
  {
    id: "fb-6",
    label: "Nadia · Product Lead",
    roleTag: "Speaker Diarization terverifikasi",
    initials: "NP",
    avatarBg: "bg-emerald-600 text-white",
    position: { top: "82%", left: "33%" },
    parallaxFactor: 0.85,
    visibility: "all",
  },
  {
    id: "fb-7",
    label: "Trello & Linear",
    roleTag: "8 Kartu tugas tersinkronisasi",
    initials: "TL",
    avatarBg: "bg-indigo-600 text-white",
    position: { top: "68%", right: "17%" },
    parallaxFactor: 1.15,
    visibility: "all",
  },
  {
    id: "fb-8",
    label: "Reminder 08:00 WIB",
    roleTag: "Cron pengingat due date aktif",
    initials: "08",
    avatarBg: "bg-amber-500 text-white",
    position: { top: "79%", right: "30%" },
    parallaxFactor: 0.75,
    visibility: "md",
  },
  {
    id: "fb-9",
    label: "Kanban Action Items",
    roleTag: "To Do -> In Progress -> Done",
    initials: "KB",
    avatarBg: "bg-teal-600 text-white",
    position: { top: "23%", left: "38%" },
    parallaxFactor: 0.95,
    visibility: "xl",
  },
  {
    id: "fb-10",
    label: "WhatsApp & Email",
    roleTag: "Notifikasi PIC H-1 tenggat",
    initials: "WA",
    avatarBg: "bg-green-600 text-white",
    position: { top: "45%", right: "16%" },
    parallaxFactor: 1.05,
    visibility: "xl",
  },
  {
    id: "fb-11",
    label: "Audio Timestamp",
    roleTag: "Lompat ke detik keputusan",
    initials: "14s",
    avatarBg: "bg-pink-600 text-white",
    position: { top: "70%", left: "57%" },
    parallaxFactor: 1.1,
    visibility: "xl",
  },
] as const;

export const CUSTOMER_STORIES: readonly CustomerStoryItem[] = [
  {
    id: "cs-nusa",
    companyName: "NusaCloud",
    meshVariant: "blue",
    statBadge: "10x Lebih Cepat",
    title: "Bagaimana NusaCloud memangkas waktu dokumentasi rapat engineering hingga 90%",
    description:
      "Dari catatan manual yang tercecer menjadi pipeline otomatis: setiap standup dan postmortem langsung terkonversi menjadi tiket Linear & halaman Notion.",
    href: "#customer-stories",
  },
  {
    id: "cs-arkana",
    companyName: "Arkana Studio",
    meshVariant: "orange",
    statBadge: "0 Tugas Terlewat",
    title: "Bagaimana Arkana memangkas serah-terima brief klien dari hitungan hari ke menit",
    description:
      "Menggunakan Custom Template Sales Call dan distribusi n8n Minutly untuk mengirim ringkasan keputusan & jadwal revisi ke 40+ klien aktif.",
    href: "#customer-stories",
  },
  {
    id: "cs-gradia",
    companyName: "Gradia",
    meshVariant: "purple",
    statBadge: "+94% Selesai Tepat Waktu",
    title: "Bagaimana Gradia menaikkan tingkat penyelesaian Action Items lintas divisi",
    description:
      "Kombinasi Kanban To-Do dengan bukti timestamp audio serta pengingat harian jam 08.00 menghilangkan bottleneck tindak lanjut mingguan.",
    href: "#customer-stories",
  },
] as const;

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "faq-1",
    question: "Apa itu Minutly?",
    answerParagraphs: [
      "Minutly adalah platform SaaS berbasis AI untuk mengubah rekaman audio/video maupun transkrip rapat menjadi notulen terstruktur (Ringkasan Eksekutif, Keputusan Rapat, dan Blocker) sekaligus mengekstrak daftar tugas (To-Do / Action Items) lengkap dengan PIC, tenggat waktu, dan distribusi otomatis melalui n8n.",
    ],
  },
  {
    id: "faq-2",
    question: "Bagaimana cara memasukkan rapat ke dalam Minutly?",
    answerParagraphs: [
      "Melalui tombol + New Meeting di dashboard, Anda memiliki 3 metode input fleksibel:",
    ],
    bullets: [
      {
        lead: "Upload Audio/Video:",
        text: "Unggah file .mp3, .wav, .m4a, .mp4, atau .webm langsung ke Object Storage menggunakan Presigned URL yang cepat dan aman.",
      },
      {
        lead: "Rekam Langsung di Browser:",
        text: "Rekam suara mikrofon atau audio tab rapat langsung dari browser tanpa perlu menginstal aplikasi tambahan.",
      },
      {
        lead: "Paste Transkrip Mentah:",
        text: "Tempel teks transkrip dari Zoom/Google Meet untuk langsung dirapikan menjadi notulen dan daftar To-Do terstruktur.",
      },
    ],
  },
  {
    id: "faq-3",
    question: "Apakah mendukung Bahasa Indonesia dan percakapan campur Inggris (code-switching)?",
    answerParagraphs: [
      "Ya, 100%. Pipeline Speech-to-Text + Speaker Diarization dan ekstraksi LLM Minutly dirancang khusus menangani rapat berbahasa Indonesia, Inggris, maupun percakapan campuran (bilingual code-switching) dengan pelabelan pembicara yang bisa di-rename massal ke nama asli anggota tim.",
    ],
  },
  {
    id: "faq-4",
    question: "Bagaimana cara kerja modul To-Do / Action Items dan pengingat otomatisnya?",
    answerParagraphs: [
      "Setiap kalimat komitmen di rapat otomatis diekstrak menjadi kartu To-Do berisi judul tugas, PIC/Assignee, konversi tanggal tenggat nyata, prioritas, serta link timestamp ke detik audio rapat asalnya. Anda dapat mengelolanya dalam tampilan List View atau Kanban Board, sementara workflow cron n8n mengirim pengingat otomatis setiap pukul 08.00 pagi untuk tugas yang jatuh tempo.",
    ],
  },
  {
    id: "faq-5",
    question: "Aplikasi apa saja yang terintegrasi otomatis melalui n8n?",
    answerParagraphs: [
      "Minutly mendukung sinkronisasi satu klik maupun Auto-Sync setelah rapat selesai ke Notion, Google Docs/Drive, Slack, Discord, Trello, Linear, Asana, serta notifikasi Email dan WhatsApp.",
    ],
  },
  {
    id: "faq-6",
    question: "Bagaimana keamanan rekaman dan token OAuth workspace kami?",
    answerParagraphs: [
      "Keamanan multi-tenant ditegakkan secara ketat di backend Golang MVC melalui isolasi workspace_id. Token OAuth aplikasi pihak ketiga tidak disimpan statis di kredensial global n8n, melainkan dienkripsi dengan standar AES-256 di PostgreSQL dan hanya didekripsi sementara saat eksekusi sinkronisasi berlangsung.",
    ],
  },
  {
    id: "faq-7",
    question: "Apa perbedaan akses Workspace User dan Superadmin?",
    answerParagraphs: [
      "Workspace Owner/Admin dan Member berfokus pada pengelolaan rapat, editor notulen, papan Kanban To-Do, template kustom, integrasi tim, serta kuota menit. Sementara panel Superadmin dirancang bagi operator platform untuk memantau metrik tenant, paket langganan, AI Cost Tracker, Master Prompts, serta Live Pipeline & n8n Monitor lengkap dengan fitur Retry Job.",
    ],
  },
  {
    id: "faq-8",
    question: "Bagaimana cara memulai menggunakan Minutly?",
    answerParagraphs: [
      "Buat akun workspace dalam hitungan detik dengan kuota paket Free setiap bulan, pilih preset template rapat seperti Weekly Standup atau Sales Call, dan unggah rekaman pertama Anda untuk melihat notulen beserta Action Items terbentuk secara otomatis.",
    ],
  },
] as const;

export const FOOTER_COLUMNS: readonly FooterColumn[] = [
  {
    id: "col-workspace",
    title: "Untuk Tim",
    links: [
      { label: "Meetings & Diarization", href: "#meet-minutly" },
      { label: "To-Do & Kanban Board", href: "#action-center", badge: "New" },
      { label: "Kisah Pelanggan", href: "#customer-stories" },
      { label: "Preset Templates", href: "#playbook-section" },
    ],
  },
  {
    id: "col-platform",
    title: "Automasi & Admin",
    links: [
      { label: "Integrasi n8n", href: "#meet-minutly" },
      { label: "Pipeline Monitor", href: "#action-center" },
      { label: "Paket & Kuota", href: "#faq-section" },
      { label: "Keamanan Multi-Tenant", href: "#faq-section" },
      { label: "Dokumentasi API", href: "#faq-section" },
    ],
  },
  {
    id: "col-company",
    title: "Perusahaan",
    links: [
      { label: "Karier", href: "#footer", badge: "Hiring" },
      { label: "Arsitektur Sistem", href: "#playbook-section" },
      { label: "Kebijakan Privasi", href: "#footer" },
      { label: "Ketentuan Layanan", href: "#footer" },
    ],
  },
] as const;
