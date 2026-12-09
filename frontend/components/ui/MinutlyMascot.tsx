"use client";

import React from "react";
import { motion } from "framer-motion";

interface MinutlyMascotProps {
  readonly pose?: "hero" | "bench";
  readonly className?: string;
}

export function MinutlyMascot({
  pose = "hero",
  className = "",
}: MinutlyMascotProps) {
  const isHero = pose === "hero";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, y: 20 }}
      animate={
        isHero
          ? { opacity: 1, scale: 1, y: [0, -14, 0] }
          : { opacity: 1, scale: 1, y: [0, -4, 0] }
      }
      transition={
        isHero
          ? {
              opacity: { duration: 0.6 },
              scale: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
              y: { duration: 4.6, repeat: Infinity, ease: "easeInOut" },
            }
          : {
              opacity: { duration: 0.6 },
              y: { duration: 5.2, repeat: Infinity, ease: "easeInOut" },
            }
      }
      whileHover={{ scale: 1.06, rotate: isHero ? -2 : 0 }}
      className={`relative select-none ${className}`}
      aria-label="Minutly AI Mascot"
    >
      {/* Ambient Warm Aura Behind Mascot */}
      <motion.div
        animate={{ opacity: [0.45, 0.8, 0.45], scale: [0.95, 1.08, 0.95] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-4 rounded-full bg-gradient-to-tr from-[#FF9147]/45 via-[#EE5968]/35 to-[#B26BF5]/45 blur-2xl"
      />

      <svg
        viewBox="0 0 220 220"
        fill="none"
        className="relative h-full w-full drop-shadow-[0_18px_32px_rgba(25,9,34,0.38)]"
      >
        <defs>
          <radialGradient id="minuBody" cx="38%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#FFB884" />
            <stop offset="48%" stopColor="#F06A82" />
            <stop offset="100%" stopColor="#9A54DF" />
          </radialGradient>

          <linearGradient id="minuVisor" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#26143A" />
            <stop offset="100%" stopColor="#160924" />
          </linearGradient>

          <linearGradient id="minuWing" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFA770" />
            <stop offset="100%" stopColor="#B86BF5" />
          </linearGradient>

          <radialGradient id="minuGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="100%" stopColor="#FF9147" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground / Bench Soft Shadow */}
        <motion.ellipse
          cx="110"
          cy={isHero ? 202 : 196}
          rx={isHero ? 48 : 54}
          ry="8"
          fill="#12061E"
          fillOpacity={isHero ? 0.25 : 0.42}
          animate={
            isHero
              ? { rx: [48, 38, 48], opacity: [0.28, 0.16, 0.28] }
              : { rx: [54, 52, 54], opacity: [0.42, 0.36, 0.42] }
          }
          transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Antenna / Soundwave Beacon on Top */}
        <motion.g
          animate={{ rotate: [-4, 4, -4] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "110px 56px" }}
        >
          <path
            d="M110 56V34"
            stroke="#FDBA74"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="110" cy="27" r="11" fill="url(#minuGlow)" />
          <motion.circle
            cx="110"
            cy="27"
            r="6.5"
            fill="#FDE68A"
            animate={{ scale: [1, 1.25, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
          {/* Floating Acoustic Arcs */}
          <motion.path
            d="M94 23C97 17 103 14 110 14C117 14 123 17 126 23"
            stroke="#FDE68A"
            strokeWidth="2.5"
            strokeLinecap="round"
            animate={{ opacity: [0.2, 0.9, 0.2], y: [2, -2, 2] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.g>

        {/* Left Wing / Hand (Waving in Hero, Resting on Bench) */}
        <motion.g
          animate={
            isHero
              ? { rotate: [-14, 16, -14] }
              : { rotate: [-3, 3, -3] }
          }
          transition={{
            duration: isHero ? 1.8 : 4.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ transformOrigin: "54px 124px" }}
        >
          <rect
            x="24"
            y="108"
            width="36"
            height="22"
            rx="11"
            transform="rotate(-24 42 119)"
            fill="url(#minuWing)"
          />
        </motion.g>

        {/* Right Wing / Hand */}
        <motion.g
          animate={
            isHero
              ? { rotate: [16, -16, 16] }
              : { rotate: [3, -3, 3] }
          }
          transition={{
            duration: isHero ? 2.1 : 4.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ transformOrigin: "166px 124px" }}
        >
          <rect
            x="160"
            y="108"
            width="36"
            height="22"
            rx="11"
            transform="rotate(24 178 119)"
            fill="url(#minuWing)"
          />
        </motion.g>

        {/* Cute Feet */}
        <motion.g
          animate={
            isHero
              ? { y: [0, 3, 0] }
              : { rotate: [-2, 2, -2] }
          }
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          style={{ transformOrigin: "110px 175px" }}
        >
          <rect x="78" y="168" width="22" height="17" rx="8.5" fill="#7E3AF2" />
          <rect x="120" y="168" width="22" height="17" rx="8.5" fill="#7E3AF2" />
        </motion.g>

        {/* Main 3D Capsule Bot Body */}
        <rect
          x="50"
          y="54"
          width="120"
          height="122"
          rx="54"
          fill="url(#minuBody)"
        />

        {/* Soft Top Specular Highlight */}
        <ellipse
          cx="88"
          cy="72"
          rx="26"
          ry="10"
          transform="rotate(-14 88 72)"
          fill="white"
          fillOpacity="0.24"
        />

        {/* Headphone Ear Cups */}
        <rect x="40" y="88" width="14" height="36" rx="7" fill="#4C1D95" />
        <rect x="166" y="88" width="14" height="36" rx="7" fill="#4C1D95" />
        <rect x="44" y="96" width="5" height="20" rx="2.5" fill="#FDBA74" />
        <rect x="171" y="96" width="5" height="20" rx="2.5" fill="#FDBA74" />

        {/* Dark Glass Visor Screen */}
        <rect
          x="64"
          y="80"
          width="92"
          height="52"
          rx="24"
          fill="url(#minuVisor)"
          stroke="#FFFFFF"
          strokeOpacity="0.22"
          strokeWidth="2"
        />

        {/* Blinking Expressive Eyes */}
        <motion.g
          animate={{ scaleY: [1, 1, 0.1, 1, 1] }}
          transition={{
            duration: 4.2,
            repeat: Infinity,
            times: [0, 0.44, 0.48, 0.52, 1],
          }}
          style={{ transformOrigin: "110px 102px" }}
        >
          <ellipse cx="90" cy="102" rx="7" ry="9" fill="#FDE68A" />
          <ellipse cx="130" cy="102" rx="7" ry="9" fill="#FDE68A" />
          <circle cx="88" cy="99" r="2.6" fill="white" />
          <circle cx="128" cy="99" r="2.6" fill="white" />
        </motion.g>

        {/* Happy Smile Curve */}
        <path
          d="M101 116C105 121 115 121 119 116"
          stroke="#FDBA74"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Animated Chest Voice Equalizer Bars */}
        <g>
          {[
            { x: 89, minH: 8, maxH: 18, dur: 0.9, delay: 0 },
            { x: 99, minH: 12, maxH: 24, dur: 0.75, delay: 0.15 },
            { x: 109, minH: 10, maxH: 26, dur: 0.85, delay: 0.3 },
            { x: 119, minH: 12, maxH: 22, dur: 0.7, delay: 0.1 },
            { x: 129, minH: 8, maxH: 16, dur: 0.95, delay: 0.25 },
          ].map((bar) => (
            <motion.rect
              key={bar.x}
              x={bar.x}
              width="5"
              rx="2.5"
              fill="white"
              fillOpacity="0.88"
              animate={{
                height: [bar.minH, bar.maxH, bar.minH],
                y: [
                  156 - bar.minH / 2,
                  156 - bar.maxH / 2,
                  156 - bar.minH / 2,
                ],
              }}
              transition={{
                duration: bar.dur,
                repeat: Infinity,
                delay: bar.delay,
                ease: "easeInOut",
              }}
            />
          ))}
        </g>
      </svg>
    </motion.div>
  );
}
