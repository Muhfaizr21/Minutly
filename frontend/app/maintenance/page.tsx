import { SpaceStatusView } from "@/components/ui/SpaceStatusView";

export default function MaintenancePage() {
  return (
    <SpaceStatusView
      eyebrow="Sebentar ya!"
      code="503"
      description="Platform Minutly sedang dalam pemeliharaan terjadwal untuk peningkatan performa dan workflow n8n."
      primaryHref="/"
      primaryLabel="Kembali ke Beranda"
    />
  );
}
