"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CheckSquare,
  ChevronDown,
  CreditCard,
  FileText,
  Layers,
  Menu,
  Mic,
  Shield,
  Sparkles,
  Workflow,
  X,
} from "lucide-react";
import { NAV_DROPDOWNS } from "@/lib/landing-data";
import type { NavDropdownConfig, NavMenuItem } from "@/types/landing";
import { Button } from "@/components/ui/Button";
import { MinutlyLogo } from "@/components/ui/MinutlyLogo";

function MenuItemIcon({ name }: { readonly name: NavMenuItem["iconName"] }) {
  const iconProps = { size: 17, strokeWidth: 2 };
  switch (name) {
    case "mic":
      return <Mic {...iconProps} />;
    case "checkSquare":
      return <CheckSquare {...iconProps} />;
    case "workflow":
      return <Workflow {...iconProps} />;
    case "fileText":
      return <FileText {...iconProps} />;
    case "shield":
      return <Shield {...iconProps} />;
    case "layers":
      return <Layers {...iconProps} />;
    case "creditCard":
      return <CreditCard {...iconProps} />;
    case "bookOpen":
      return <BookOpen {...iconProps} />;
    default:
      return <Sparkles {...iconProps} />;
  }
}

function DropdownCard({ config }: { readonly config: NavDropdownConfig }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 6, scale: 0.96 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="w-[380px] rounded-xl bg-white p-2 shadow-overlay"
    >
      <div className="flex flex-col gap-0.5">
        {config.mainItems.map((item) => (
          <a
            key={item.id}
            href={item.href}
            className="group flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors duration-150 hover:bg-hovered"
          >
            <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-100 text-ink-600 transition-colors group-hover:bg-white group-hover:text-ink-900 shadow-border-subtle">
              <MenuItemIcon name={item.iconName} />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="flex items-center gap-2 text-sm font-bold text-primary">
                {item.label}
                {item.badge ? (
                  <span className="inline-flex items-center rounded-full bg-ink-100 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink-700 ring-1 ring-inset ring-ink-900/10">
                    {item.badge}
                  </span>
                ) : null}
              </span>
              {item.description ? (
                <span className="text-xs leading-relaxed text-secondary">
                  {item.description}
                </span>
              ) : null}
            </span>
          </a>
        ))}
      </div>

      <div className="mt-1.5 border-t border-border-default pt-1.5 flex items-center justify-between px-1">
        {config.resourceItems.map((res) => (
          <a
            key={res.id}
            href={res.href}
            className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold text-secondary transition-colors hover:bg-hovered hover:text-primary"
          >
            <MenuItemIcon name={res.iconName} />
            <span>{res.label}</span>
          </a>
        ))}
      </div>
    </motion.div>
  );
}

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const updateScrollState = () => {
      const hero = document.querySelector("[data-nav-hero]");
      if (!hero) {
        setIsScrolled(window.scrollY > window.innerHeight * 0.75);
        return;
      }
      const rect = hero.getBoundingClientRect();
      const threshold = Math.max(
        rect.top + window.scrollY + rect.height - window.innerHeight * 0.3,
        140,
      );
      setIsScrolled(window.scrollY > threshold);
    };

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    window.addEventListener("resize", updateScrollState);
    return () => {
      window.removeEventListener("scroll", updateScrollState);
      window.removeEventListener("resize", updateScrollState);
    };
  }, []);

  const surfaceClass = isScrolled
    ? "bg-white shadow-border-default"
    : "bg-gradient-to-b from-white/12 to-white/6 backdrop-blur-md ring-1 ring-white/12 ring-inset shadow-[0_1px_1px_rgba(255,255,255,0.05)_inset,0_2px_8px_rgba(0,0,0,0.12)]";

  const triggerClass = [
    "flex items-center gap-1.5 px-3 py-2 rounded-md transition-colors cursor-pointer",
    "font-body font-semibold text-[15px] leading-5 tracking-[-0.18px]",
    isScrolled
      ? "text-primary hover:bg-ink-100"
      : "text-inverse hover:bg-white/10",
  ].join(" ");

  const dividerClass = `h-4 w-px transition-colors duration-300 ${
    isScrolled ? "bg-ink-200" : "bg-white/30"
  }`;

  return (
    <header className="fixed top-2 lg:top-5 left-1/2 -translate-x-1/2 z-50 w-[1320px] max-w-[calc(100%-16px)] lg:max-w-[calc(100%-32px)]">
      {/* Desktop Split Floating Pill Navigation */}
      <nav aria-label="Main navigation" className="hidden lg:block">
        <ul className="flex items-center justify-between">
          {/* Left Pill */}
          <li
            className="relative"
            onMouseLeave={() => setOpenDropdown(null)}
          >
            <div
              className={`flex items-center gap-2 rounded-xl p-1.25 pr-2 transition-all duration-300 ${surfaceClass}`}
            >
              <a
                href="#hero-section"
                aria-label="Minutly Home"
                className="flex h-9 items-center justify-center px-2"
              >
                <MinutlyLogo tone={isScrolled ? "primary" : "inverse"} size="md" />
              </a>

              <div className={dividerClass} />

              <div className="flex items-center gap-0.5">
                {NAV_DROPDOWNS.map((group) => {
                  const isOpen = openDropdown === group.id;
                  return (
                    <div
                      key={group.id}
                      className="relative"
                      onMouseEnter={() => setOpenDropdown(group.id)}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOpenDropdown(isOpen ? null : group.id)
                        }
                        className={triggerClass}
                        aria-expanded={isOpen}
                      >
                        <span>{group.triggerLabel}</span>
                        <ChevronDown
                          size={15}
                          className={`transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>

                      <AnimatePresence>
                        {isOpen ? (
                          <div className="absolute left-0 top-full pt-3 z-50">
                            <DropdownCard config={group} />
                          </div>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </div>
          </li>

          {/* Right Pill */}
          <li className="relative">
            <div
              className={`flex items-center rounded-xl p-1.25 transition-all duration-300 ${surfaceClass}`}
            >
              <Button
                href="/login?mode=signup"
                size="md"
                variant={isScrolled ? "primary" : "glass"}
              >
                <span>Mulai gratis</span>
                <ArrowRight size={15} />
              </Button>
            </div>
          </li>
        </ul>
      </nav>

      {/* Mobile Navigation Bar */}
      <div className="lg:hidden">
        <div
          className={`flex items-center justify-between rounded-xl px-2 py-1.5 transition-all duration-300 ${surfaceClass}`}
        >
          <a
            href="#hero-section"
            className="flex h-9 items-center justify-center px-1.5"
          >
            <MinutlyLogo tone={isScrolled ? "primary" : "inverse"} size="sm" />
          </a>

          <div className="flex items-center gap-1.5">
            <Button
              href="#bottom-cta"
              size="sm"
              variant={isScrolled ? "primary" : "glass"}
            >
              Daftar
            </Button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle menu"
              className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                isScrolled
                  ? "text-primary hover:bg-ink-100"
                  : "text-inverse hover:bg-white/10"
              }`}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen ? (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="mt-2 rounded-2xl bg-white p-4 shadow-overlay"
            >
              <div className="flex flex-col gap-4">
                {NAV_DROPDOWNS.map((group) => (
                  <div key={group.id} className="flex flex-col gap-1.5">
                    <span className="px-2 text-xs font-bold uppercase tracking-wider text-muted">
                      {group.triggerLabel}
                    </span>
                    {group.mainItems.map((item) => (
                      <a
                        key={item.id}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm font-bold text-primary hover:bg-hovered"
                      >
                        <MenuItemIcon name={item.iconName} />
                        <span>{item.label}</span>
                      </a>
                    ))}
                  </div>
                ))}

                <div className="border-t border-border-default pt-3 flex items-center gap-2">
                  <Button
                    href="/login"
                    variant="secondary"
                    size="md"
                    className="flex-1"
                    onClick={() => setMobileOpen(false)}
                  >
                    Masuk Workspace
                  </Button>
                  <Button
                    href="/login?mode=signup"
                    variant="primary"
                    size="md"
                    className="flex-1"
                    onClick={() => setMobileOpen(false)}
                  >
                    Mulai gratis
                  </Button>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </header>
  );
}
