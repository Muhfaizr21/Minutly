import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Minutly — Sistem AI Pembuat Notulen Rapat & Action Items Otomatis",
  description:
    "Ubah rekaman dan transkrip rapat menjadi notulen terstruktur, Action Items lengkap dengan PIC & due date, serta distribusi otomatis via n8n ke Notion, Slack, Google Docs, dan Trello.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@600&family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Nunito+Sans:wght@300;400;500;600;700;800&display=swap"
        />
        <link rel="stylesheet" href="https://use.typekit.net/iur2yej.css" />
      </head>
      <body className="bg-foundation text-primary min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
