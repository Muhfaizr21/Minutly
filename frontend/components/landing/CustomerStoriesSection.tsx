"use client";

import React, { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { CUSTOMER_STORIES } from "@/lib/landing-data";
import type { CustomerStoryItem } from "@/types/landing";
import { MeshGradient } from "@/components/ui/MeshGradient";

function StoryCard({ story }: { readonly story: CustomerStoryItem }) {
  const [hovered, setHovered] = useState(false);

  return (
    <a
      href={story.href}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group flex w-full md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] flex-col gap-4 rounded-xl bg-white p-3 shadow-border-default transition-all duration-300 hover:shadow-border-vstrong hover:-translate-y-0.5"
    >
      <div className="relative h-[200px] w-full overflow-hidden rounded-lg isolate">
        <MeshGradient variant={story.meshVariant} isHovered={hovered} />

        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
          <span className="font-heading text-3xl font-medium tracking-tight text-ink-900">
            {story.companyName}
          </span>
          <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-[11px] font-bold text-ink-800 shadow-border-subtle backdrop-blur-sm">
            {story.statBadge}
          </span>
        </div>

        <span className="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/75 text-secondary opacity-0 translate-y-1 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0">
          <ArrowUpRight size={17} />
        </span>
      </div>

      <div className="flex flex-col gap-2 px-2 pb-2">
        <h4 className="font-heading font-medium text-h4 text-primary">
          {story.title}
        </h4>
        <p className="font-body text-sm md:text-base text-secondary line-clamp-3 leading-relaxed">
          {story.description}
        </p>
      </div>
    </a>
  );
}

export function CustomerStoriesSection() {
  return (
    <section
      id="customer-stories"
      className="w-full flex flex-col max-w-[1440px] py-12 md:py-16 lg:py-24 mx-auto rounded-lg overflow-hidden gap-9"
    >
      <div className="w-full flex flex-col max-w-[1280px] px-6 md:px-8 lg:px-12 mx-auto">
        <h2 className="font-heading font-medium text-h2 text-primary mb-6 text-center lg:mb-9">
          Kisah sukses pelanggan
        </h2>

        <div className="flex flex-wrap justify-center gap-6">
          {CUSTOMER_STORIES.map((story) => (
            <StoryCard key={story.id} story={story} />
          ))}
        </div>
      </div>
    </section>
  );
}
