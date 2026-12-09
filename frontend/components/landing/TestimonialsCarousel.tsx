"use client";

import React, { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { TESTIMONIALS } from "@/lib/landing-data";
import { Button } from "@/components/ui/Button";
import { MeshGradient } from "@/components/ui/MeshGradient";

export function TestimonialsCarousel() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [hoveredCardId, setHoveredCardId] = useState<string | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const parallaxX = useTransform(scrollYProgress, [0, 1], [30, -130]);

  const maxIndex = Math.max(0, TESTIMONIALS.length - 2);
  const stepPx = 496;

  const handlePrev = () => {
    setActiveIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setActiveIndex((prev) => Math.min(maxIndex, prev + 1));
  };

  return (
    <div ref={sectionRef} className="py-12 md:py-16 lg:py-20">
      <section className="w-full flex flex-col max-w-full mx-auto overflow-hidden gap-8">
        {/* Header */}
        <div className="w-full max-w-[1280px] mx-auto px-6 md:px-8 lg:px-12">
          <h2 className="font-heading font-medium text-h2 text-primary text-balance max-w-[680px]">
            Tim produk & operasional terbaik berjalan di atas Minutly
          </h2>
        </div>

        {/* Carousel Track */}
        <div className="w-full overflow-hidden pl-6 md:pl-12 lg:pl-[max(3rem,calc((100vw-1280px)/2+3rem))]">
          <motion.div style={{ x: parallaxX }}>
            <motion.div
              animate={{ x: -(activeIndex * stepPx) }}
              transition={{ type: "spring", stiffness: 280, damping: 30 }}
              drag="x"
              dragConstraints={{ left: -(maxIndex * stepPx), right: 0 }}
              className="flex items-stretch gap-4 cursor-grab active:cursor-grabbing select-none"
            >
              {TESTIMONIALS.map((item) => {
                const isHovered = hoveredCardId === item.id;
                return (
                  <article
                    key={item.id}
                    onMouseEnter={() => setHoveredCardId(item.id)}
                    onMouseLeave={() => setHoveredCardId(null)}
                    className="group relative shrink-0 w-[310px] sm:w-[360px] md:w-[480px] h-[470px] md:h-[450px] rounded-xl overflow-hidden bg-clickable shadow-border-default"
                  >
                    <MeshGradient
                      variant={item.meshVariant}
                      isHovered={isHovered}
                      grainOpacityClass="opacity-55"
                    />

                    <div className="relative z-10 flex h-full flex-col justify-between p-6 md:p-8">
                      {/* Company Wordmark */}
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/85 font-heading text-base font-medium text-ink-900 shadow-border-subtle transition-transform duration-300 group-hover:scale-105">
                          {item.companyName.slice(0, 1)}
                        </span>
                        <span className="font-heading text-xl font-medium text-primary">
                          {item.companyName}
                        </span>
                      </div>

                      {/* Quote */}
                      <div className="flex-1 flex flex-col justify-center py-5">
                        <p className="font-heading font-normal text-lg md:text-xl leading-[1.45] text-primary whitespace-pre-line">
                          {item.quote}
                        </p>
                      </div>

                      {/* Author */}
                      <div className="flex items-center gap-3 pt-2">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink-800 text-xs font-extrabold text-white shadow-border-subtle">
                          {item.authorInitials}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-primary">
                            {item.authorName}
                          </p>
                          <p className="text-xs text-secondary">
                            {item.authorTitle}
                          </p>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
              <div className="w-8 shrink-0" aria-hidden="true" />
            </motion.div>
          </motion.div>
        </div>

        {/* Navigation Controls */}
        <div className="w-full max-w-[1280px] mx-auto px-6 md:px-8 lg:px-12 flex justify-end">
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="lgIcon"
              onClick={handlePrev}
              disabled={activeIndex === 0}
              aria-label="Testimoni sebelumnya"
            >
              <ChevronLeft size={18} />
            </Button>
            <Button
              variant="secondary"
              size="lgIcon"
              onClick={handleNext}
              disabled={activeIndex >= maxIndex}
              aria-label="Testimoni berikutnya"
            >
              <ChevronRight size={18} />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
