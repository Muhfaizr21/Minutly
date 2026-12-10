import { SpaceStatusView } from "@/components/ui/SpaceStatusView";

export default function NotFoundPage() {
  return (
    <SpaceStatusView
      eyebrow="Oops!"
      code="404"
      description="Halaman yang Anda cari tidak ditemukan atau tautan sudah dipindahkan."
      autoRedirectSeconds={10}
      primaryHref="/"
      primaryLabel="Kembali ke Beranda"
    />
  );
}
