"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { FAQ_ITEMS } from "@/lib/landing-data";
import { Button } from "@/components/ui/Button";

export function FaqSection() {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  return (
    <section
      id="faq-section"
      className="w-full flex flex-col max-w-[1280px] py-16 md:py-24 lg:py-32 mx-auto rounded-lg overflow-visible"
    >
      <div className="w-full max-w-[1280px] px-6 md:px-8 lg:px-12 mx-auto grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-16">
        {/* Left Sticky Header */}
        <header className="flex flex-col gap-4 lg:sticky lg:top-28 lg:self-start">
          <h2 className="font-heading font-medium text-h2 text-primary text-balance">
            Pertanyaan yang Sering Diajukan
          </h2>
          <p className="font-body text-base text-muted">
            Belum menemukan jawaban yang Anda cari?{" "}
            <a
              href="#bottom-cta"
              className="text-secondary underline underline-offset-4 hover:text-primary transition-colors duration-200 font-semibold"
            >
              Hubungi tim kami
            </a>
          </p>
        </header>

        {/* Right Accordion List */}
        <div className="flex flex-col gap-2">
          <div className="divide-y divide-border-default rounded-2xl bg-page px-2 py-1 shadow-border-default">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <h3 className="m-0">
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? null : item.id)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-3 lg:px-4 py-4 text-left text-primary cursor-pointer hover:bg-hovered/70 rounded-xl transition-colors"
                    >
                      <span className="font-heading font-medium text-h5 text-primary">
                        {item.question}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 text-secondary transition-transform duration-200 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </h3>

                  <AnimatePresence initial={false}>
                    {isOpen ? (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-3 lg:px-4 pb-4 pt-0.5 flex flex-col gap-2.5 font-body text-sm md:text-base text-secondary leading-relaxed">
                          {item.answerParagraphs.map((paragraph) => (
                            <p key={paragraph}>{paragraph}</p>
                          ))}

                          {item.bullets ? (
                            <ul className="list-disc pl-5 flex flex-col gap-1.5">
                              {item.bullets.map((bullet) => (
                                <li key={bullet.lead}>
                                  <strong className="font-bold text-primary">
                                    {bullet.lead}
                                  </strong>{" "}
                                  {bullet.text}
                                </li>
                              ))}
                            </ul>
                          ) : null}
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Ready Banner Strip */}
          <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-page px-5 py-4 shadow-border-default">
            <p className="font-heading text-lg font-medium text-primary">
              Siap mengotomatiskan notulen & eksekusi rapat tim Anda?
            </p>
            <Button href="#hero-section" variant="primary" size="md">
              Mulai sekarang
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
