"use client";

import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export interface BentoFeatureSlot {
  readonly subtitle?: string;
  readonly title: string;
  readonly description: string;
  readonly visual: React.ReactNode;
}

interface FeatureBannerSectionProps {
  readonly id?: string;
  readonly backgroundImage: string;
  readonly blurredBackgroundImage: string;
  readonly backgroundPosition?: string;
  readonly bannerTitleLines: readonly string[];
  readonly headerVisual?: React.ReactNode;
  readonly features: readonly [
    BentoFeatureSlot,
    BentoFeatureSlot,
    BentoFeatureSlot,
  ];
  readonly footerContent?: React.ReactNode;
  readonly spacingClassName?: string;
}

function FeatureItemBlock({
  slot,
  variant,
  delay = 0,
}: {
  readonly slot: BentoFeatureSlot;
  readonly variant: "full" | "half";
  readonly delay?: number;
}) {
  const isFull = variant === "full";

  return (
    <div className="relative flex flex-col gap-5 md:gap-7">
      <motion.div
        initial={{ opacity: 0, y: 26 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{
          duration: 0.5,
          delay,
          ease: [0.25, 0.46, 0.45, 0.94],
        }}
        className={`flex flex-col gap-1.5 px-3 lg:px-0 ${
          isFull ? "text-left md:text-center md:items-center" : "text-left"
        }`}
      >
        {slot.subtitle ? (
          <p className="font-heading font-medium text-h4 text-secondary">
            {slot.subtitle}
          </p>
        ) : null}
        <h3 className="font-heading font-medium text-h3 text-primary text-balance">
          {slot.title}
        </h3>
        <p className="font-body text-base md:text-lg text-secondary max-w-[62ch] mt-1 leading-relaxed">
          {slot.description}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{
          duration: 0.55,
          delay: delay + 0.12,
          ease: [0.25, 0.46, 0.45, 0.94],
        }}
        className={`w-full ${
          isFull ? "min-h-[430px] md:min-h-[480px]" : "min-h-[370px]"
        }`}
      >
        {slot.visual}
      </motion.div>
    </div>
  );
}

export function FeatureBannerSection({
  id,
  backgroundImage,
  blurredBackgroundImage,
  backgroundPosition = "center bottom",
  bannerTitleLines,
  headerVisual,
  features,
  footerContent,
  spacingClassName = "py-8 md:py-14 lg:py-20",
}: FeatureBannerSectionProps) {
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const ambientRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress: bannerProgress } = useScroll({
    target: bannerRef,
    offset: ["start end", "end start"],
  });
  const bannerY = useTransform(bannerProgress, [0, 1], [70, -70]);

  const { scrollYProgress: ambientProgress } = useScroll({
    target: ambientRef,
    offset: ["start end", "end start"],
  });
  const ambientY = useTransform(ambientProgress, [0, 1], [-40, 40]);

  return (
    <section
      id={id}
      className={`w-full flex flex-col mx-auto overflow-hidden px-3 sm:px-5 lg:px-8 ${spacingClassName}`}
    >
      <div className="w-full flex flex-col max-w-[1440px] mx-auto gap-0 overflow-visible">
        {/* Top Scenic Parallax Banner */}
        <div
          ref={bannerRef}
          className="h-[340px] md:h-[450px] lg:h-[600px] pt-8 pl-6 pr-6 md:pt-12 md:pl-10 lg:pt-16 lg:pl-16 relative overflow-visible z-20"
        >
          <div
            className="absolute inset-0 overflow-hidden rounded-t-xl bg-[#1f132b]"
            style={{
              maskImage:
                "linear-gradient(to bottom, black 42%, black 54%, transparent 99%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, black 42%, black 54%, transparent 99%)",
            }}
          >
            <motion.div
              style={{
                backgroundImage: `url(${backgroundImage})`,
                backgroundSize: "cover",
                backgroundPosition,
                y: bannerY,
              }}
              className="absolute -top-[18%] inset-x-0 h-[132%] w-full"
            />
            <div
              className="absolute inset-0 bg-gradient-to-br from-black/38 via-black/15 to-transparent"
              aria-hidden="true"
            />
          </div>

          <h2 className="font-heading font-medium text-h1 text-inverse relative z-10 max-w-[780px] drop-shadow-[0_2px_18px_rgba(0,0,0,0.28)]">
            {bannerTitleLines.map((line, idx) => (
              <React.Fragment key={line}>
                <span>{line}</span>
                {idx < bannerTitleLines.length - 1 ? <br /> : null}
              </React.Fragment>
            ))}
          </h2>

          {headerVisual ? (
            <div className="absolute z-10 top-4 right-4 md:top-6 md:right-8 lg:top-8 lg:right-12">
              {headerVisual}
            </div>
          ) : null}
        </div>

        {/* Overlapping Bento Card Container with Ambient Blurred Scenic Reflection */}
        <div
          ref={ambientRef}
          className="relative -mt-44 md:-mt-56 lg:-mt-76 pt-24 md:pt-32 lg:pt-52 px-3 sm:px-4 lg:px-8 pb-6 lg:pb-8 rounded-b-xl overflow-hidden"
        >
          <div
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl"
            aria-hidden="true"
          >
            <motion.div
              style={{
                backgroundImage: `url(${blurredBackgroundImage})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                y: ambientY,
              }}
              className="absolute inset-0 -top-[20%] h-[145%] w-full scale-y-[-1] blur-2xl opacity-85"
            />
          </div>

          <div className="relative z-30 bg-foundation rounded-xl px-3 py-7 md:px-8 md:py-10 lg:px-12 lg:py-12 flex flex-col shadow-border-default">
            {/* Full-Width Top Feature */}
            <div className="pb-8 md:pb-14 lg:pb-16">
              <FeatureItemBlock slot={features[0]} variant="full" delay={0} />
            </div>

            {/* Horizontal Divider */}
            <div className="bg-border-default h-px w-full" />

            {/* Two-Column Bottom Features */}
            <div className="grid grid-cols-1 md:grid-cols-[1fr_1px_1fr] gap-8 md:gap-10 lg:gap-12">
              <div className="pt-8 md:pt-14 lg:pt-16 min-w-0">
                <FeatureItemBlock
                  slot={features[1]}
                  variant="half"
                  delay={0.1}
                />
              </div>

              <div className="bg-border-default hidden md:block" />

              <div className="pt-2 md:pt-14 lg:pt-16 min-w-0">
                <FeatureItemBlock
                  slot={features[2]}
                  variant="half"
                  delay={0.2}
                />
              </div>
            </div>

            {footerContent ? <div className="mt-10">{footerContent}</div> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
