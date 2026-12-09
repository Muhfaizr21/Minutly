import React from "react";
import { SCENIC_ASSETS } from "@/lib/landing-data";
import type { MeshVariant } from "@/types/landing";

interface MeshGradientProps {
  readonly variant: MeshVariant;
  readonly isHovered?: boolean;
  readonly grainOpacityClass?: string;
  readonly className?: string;
}

const MESH_PALETTES: Record<
  MeshVariant,
  {
    readonly base: string;
    readonly orbA: string;
    readonly orbB: string;
    readonly orbC: string;
  }
> = {
  pink: {
    base: "bg-[#FDF2F4]",
    orbA: "bg-[#FF9E80]/60 -top-12 -left-10",
    orbB: "bg-[#F48FB1]/65 top-1/3 -right-12",
    orbC: "bg-[#FFE0B2]/75 -bottom-10 left-1/4",
  },
  purple: {
    base: "bg-[#F6F1FE]",
    orbA: "bg-[#CE93D8]/65 -top-12 right-0",
    orbB: "bg-[#B39DDB]/65 bottom-0 -left-10",
    orbC: "bg-[#FFCCBC]/70 top-1/2 left-1/3",
  },
  orange: {
    base: "bg-[#FFF6EE]",
    orbA: "bg-[#FFAB73]/70 -top-10 -left-8",
    orbB: "bg-[#FFD180]/70 bottom-0 right-0",
    orbC: "bg-[#FF8A80]/50 top-1/3 right-1/4",
  },
  blue: {
    base: "bg-[#EFF7FE]",
    orbA: "bg-[#90CAF9]/70 -top-10 left-0",
    orbB: "bg-[#A5D6A7]/50 bottom-0 -right-8",
    orbC: "bg-[#CE93D8]/55 top-1/3 right-1/4",
  },
  emerald: {
    base: "bg-[#EFFBF5]",
    orbA: "bg-[#80CBC4]/65 -top-12 right-4",
    orbB: "bg-[#A5D6A7]/70 -bottom-10 -left-8",
    orbC: "bg-[#FFE082]/55 top-1/2 left-1/3",
  },
};

export function MeshGradient({
  variant,
  isHovered = false,
  grainOpacityClass = "opacity-45",
  className = "",
}: MeshGradientProps) {
  const palette = MESH_PALETTES[variant];

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${palette.base} ${className}`}
      aria-hidden="true"
    >
      <div
        className={`absolute h-56 w-56 rounded-full blur-3xl transition-transform duration-700 ease-out ${palette.orbA} ${
          isHovered ? "scale-125 translate-x-4 translate-y-2" : "scale-100"
        }`}
      />
      <div
        className={`absolute h-60 w-60 rounded-full blur-3xl transition-transform duration-700 ease-out ${palette.orbB} ${
          isHovered ? "scale-125 -translate-x-4 -translate-y-2" : "scale-100"
        }`}
      />
      <div
        className={`absolute h-52 w-52 rounded-full blur-3xl transition-transform duration-700 ease-out ${palette.orbC} ${
          isHovered ? "scale-115 translate-y-3" : "scale-100"
        }`}
      />
      <div
        className={`absolute inset-0 bg-repeat mix-blend-overlay ${grainOpacityClass}`}
        style={{ backgroundImage: `url(${SCENIC_ASSETS.grainTexture})` }}
      />
    </div>
  );
}
