"use client";

import React, { useState } from "react";
import { SCENIC_ASSETS } from "@/lib/landing-data";
import { Navbar } from "@/components/landing/Navbar";
import { HeroWithStickyQuote } from "@/components/landing/HeroWithStickyQuote";
import { FeatureBannerSection } from "@/components/landing/FeatureBannerSection";
import {
  MeetingTemplatePromptVisual,
  N8nDistributionReviewVisual,
  PlatformsIntegrationStrip,
  SpeakerDiarizationVisual,
} from "@/components/landing/MeetMinutlyVisuals";
import {
  ActionCenterOverdueVisual,
  QuotaAndPipelineWalletVisual,
  TimestampedResponseVisual,
} from "@/components/landing/ScaleExecutionVisuals";
import { EditorialQuoteSection } from "@/components/landing/EditorialQuoteSection";
import {
  SprintInsightsVisual,
  TopProductiveTemplatesVisual,
  WorkspaceAnalyticsDashboardVisual,
} from "@/components/landing/PlaybookAnalyticsVisuals";
import { TestimonialsCarousel } from "@/components/landing/TestimonialsCarousel";
import { BottomParallaxCTA } from "@/components/landing/BottomParallaxCTA";
import { CustomerStoriesSection } from "@/components/landing/CustomerStoriesSection";
import { FaqSection } from "@/components/landing/FaqSection";
import {
  FloatingTrailerPill,
  TrailerModal,
} from "@/components/landing/FloatingTrailerPill";
import { Footer } from "@/components/landing/Footer";

export function LandingPageClient() {
  const [trailerOpen, setTrailerOpen] = useState(false);

  return (
    <div id="main-layout" className="bg-foundation mx-0 flex min-h-screen flex-col">
      <Navbar />

      <main id="main-content" className="mx-auto w-full flex-1">
        {/* 1. Curtain Hero + Underlying Sticky Scroll-Scrubbed Quote */}
        <HeroWithStickyQuote onOpenTrailer={() => setTrailerOpen(true)} />

        {/* 2. Section 1 — Meet Minutly AI (1:1 with Meet Zest) */}
        <FeatureBannerSection
          id="meet-minutly"
          backgroundImage={SCENIC_ASSETS.bannerStrategy}
          blurredBackgroundImage={SCENIC_ASSETS.bannerStrategyBlur}
          backgroundPosition="center bottom"
          bannerTitleLines={[
            "Kenali Minutly AI,",
            "Notulen rapat, akhirnya otomatis.",
          ]}
          features={[
            {
              title:
                "Dari rekaman mentah ke notulen terstruktur — dalam satu klik",
              description:
                "Pilih preset rapat atau instruksi kustom, dan Minutly menyusun Ringkasan Eksekutif, Keputusan Rapat, serta daftar Action Items dalam hitungan detik.",
              visual: <MeetingTemplatePromptVisual />,
            },
            {
              title: "Kenali setiap komitmen lewat Speaker Diarization",
              description:
                "Minutly memisahkan pembicara secara otomatis pada percakapan Bahasa Indonesia maupun Inggris — lengkap fitur rename massal dan penanda detik audio.",
              visual: <SpeakerDiarizationVisual />,
            },
            {
              title: "Delegasikan distribusi sambil tetap memegang kendali",
              description:
                "Workflow n8n memformat notulen dan kartu tugas untuk setiap aplikasi kerja tim. Tinjau, sesuaikan bila perlu, atau aktifkan Auto-Sync sekali klik.",
              visual: <N8nDistributionReviewVisual />,
            },
          ]}
          footerContent={<PlatformsIntegrationStrip />}
        />

        {/* 3. Section 2 — Run Action Items at Scale (1:1 with Run campaigns at scale) */}
        <FeatureBannerSection
          id="action-center"
          backgroundImage={SCENIC_ASSETS.bannerMountain}
          blurredBackgroundImage={SCENIC_ASSETS.bannerMountainBlur}
          bannerTitleLines={[
            "Eksekusi hasil rapat berskala tim,",
            "bukan di chat yang tenggelam.",
          ]}
          features={[
            {
              title: "Action items dengan bukti konteks audio yang nyata",
              description:
                "Catatan manual sering memicu salah tafsir. Setiap To-Do di Minutly tertaut langsung ke detik rekaman saat keputusan disepakati bersama.",
              visual: <TimestampedResponseVisual />,
            },
            {
              title: "Jaga progres tugas tetap bergerak tanpa kejar manual",
              description:
                "Action Center menampilkan tugas yang mendekati due date, overdue, atau butuh konfirmasi — lengkap cron reminder n8n otomatis setiap pukul 08.00.",
              visual: <ActionCenterOverdueVisual />,
            },
            {
              title: "Sinkronisasi cepat & kontrol kuota — berapa pun rapatnya",
              description:
                "Pantau pemakaian menit transkripsi Workspace, status antrean pipeline n8n, dan dorong puluhan Action Items ke papan kerja tim tanpa hambatan.",
              visual: <QuotaAndPipelineWalletVisual />,
            },
          ]}
        />

        {/* 4. Mid-Page Editorial Quote Highlight */}
        <EditorialQuoteSection />

        {/* 5. Section 3 — Build a Repeatable Meeting Playbook */}
        <FeatureBannerSection
          id="playbook-section"
          backgroundImage={SCENIC_ASSETS.bannerPlaybook}
          blurredBackgroundImage={SCENIC_ASSETS.bannerPlaybookBlur}
          bannerTitleLines={["Bangun budaya rapat yang selalu tereksekusi"]}
          features={[
            {
              title: "Lacak setiap rapat dan penyelesaian tugas lintas divisi, otomatis",
              description:
                "Pantau durasi, jumlah keputusan, rasio penyelesaian To-Do, hingga efisiensi biaya AI dari seluruh rapat internal maupun eksternal tanpa spreadsheet.",
              visual: <WorkspaceAnalyticsDashboardVisual />,
            },
            {
              title: "Temukan format rapat mana yang paling efektif",
              description:
                "Minutly menganalisis pola template dan durasi rapat yang menghasilkan tingkat penyelesaian Action Items tertinggi bagi tim Anda.",
              visual: <TopProductiveTemplatesVisual />,
            },
            {
              title: "Ubah evaluasi sprint menjadi standar rapat berikutnya",
              description:
                "Dapatkan rekomendasi otomatis dari riwayat rapat sebelumnya agar setiap diskusi minggu depan semakin ringkas, fokus, dan terukur.",
              visual: <SprintInsightsVisual />,
            },
          ]}
        />

        {/* 6. Draggable Spring Testimonials Carousel */}
        <TestimonialsCarousel />

        {/* 7. Sticky Scroll-Scrubbed Radial Mesh & Floating Pills Finale CTA */}
        <BottomParallaxCTA />

        {/* 8. Customer Stories 3-Card Mesh Grid */}
        <CustomerStoriesSection />

        {/* 9. Asymmetric 2-Column FAQ Accordion */}
        <FaqSection />
      </main>

      {/* Floating Scroll-Triggered Demo Pill & Modal */}
      <FloatingTrailerPill onOpen={() => setTrailerOpen(true)} />
      <TrailerModal
        isOpen={trailerOpen}
        onClose={() => setTrailerOpen(false)}
      />

      {/* 10. Full-Bleed Scenic Parallax Footer */}
      <Footer />
    </div>
  );
}
