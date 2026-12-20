"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { SparklesCore } from "./ui/sparkles";
import MarqueeBanner from "./MarqueeBanner";
import SafeImage from "./SafeImage";
import { SANGAM_HERO_ATHLETE, SANGAM_HERO_LOGO } from "./brand";
import { useReduceMotion } from "./a11y/settings";



export default function Hero2() {
  const reduceMotion = useReduceMotion();

  return (
    <section className="relative w-full h-screen overflow-hidden bg-black" aria-labelledby="hero-heading">
      {/* Dynamic Background */}


      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.6 }} // Reduced opacity to let stars show through
        transition={{ duration: 1.5 }}
        className="a11y-decor absolute inset-0 z-0" // Changed z-index
      >
        <Image
          src="/backgrounds/hero_night.png"
          alt=""
          fill
          className="object-cover mix-blend-overlay" // Added mix-blend-mode
          priority
        />
      </motion.div>


      <div className="absolute bg-transparent inset-0 z-20 flex flex-col items-center justify-center pointer-events-none">
        <motion.div
          initial={{ scale: 0.8, opacity: 0, y: 50 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
          className="relative z-30 w-[82%] max-w-[600px] pointer-events-auto"
        >
          <h1 id="hero-heading" className="relative mx-auto w-full aspect-[1400/490] max-h-[34vh]">
            <SafeImage
              src={SANGAM_HERO_LOGO}
              alt="Sangam 27: National Inclusive Sports Fest, conducted by IIT Delhi"
              fill
              sizes="(max-width: 732px) 82vw, 600px"
              className="object-contain drop-shadow-4xl transition-all duration-500 ease-in-out hover:scale-105 hover:drop-shadow-[0_0_25px_rgba(169,123,240,0.35)]"
              priority
              fallback={
                <span className="flex h-full w-full flex-col items-center justify-center text-center">
                  <span className="font-ethnocentric text-5xl md:text-8xl tracking-widest text-white drop-shadow-[0_0_25px_rgba(56,189,248,0.6)]">
                    SANGAM
                  </span>
                  <span className="mt-4 text-base md:text-xl text-white/90 tracking-wide">
                    IIT Delhi&apos;s inclusive sports fest for athletes with disabilities
                  </span>
                </span>
              }
            />
          </h1>
        </motion.div>

        {/* Sparkles Effect */}
        <div className="a11y-decor w-[82%] max-w-[600px] h-24 md:h-40 relative mt-1" aria-hidden="true">
          {/* Gradient lines, centred under the logo */}
          <div className="absolute inset-x-[4%] top-0 bg-gradient-to-r from-transparent via-indigo-400 to-transparent h-[2px] md:h-[3px] blur-[1px] drop-shadow-[0_0_10px_rgba(129,140,248,0.8)]" />
          <div className="absolute inset-x-[4%] top-0 bg-gradient-to-r from-transparent via-indigo-300 to-transparent h-px md:h-[2px]" />
          <div className="absolute inset-x-[32%] top-0 bg-gradient-to-r from-transparent via-sky-400 to-transparent h-[4px] md:h-[6px] blur-[1px] drop-shadow-[0_0_12px_rgba(56,189,248,0.9)]" />
          <div className="absolute inset-x-[32%] top-0 bg-gradient-to-r from-transparent via-sky-300 to-transparent h-px md:h-[2px]" />

          {/* Core component (skipped when motion is reduced) */}
          {!reduceMotion && (
            <div data-motion-heavy className="w-full h-full">
              <SparklesCore
                background="transparent"
                minSize={0.4}
                maxSize={1}
                particleDensity={1500}
                className="w-full h-full opacity-20 [mask-image:radial-gradient(ellipse_at_center,white_30%,transparent_80%)]"
                particleColor="#FFFFFF"
              />
            </div>
          )}

          {/* Radial Gradient to prevent sharp edges */}
          <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-black/30 to-transparent [mask-image:radial-gradient(350px_200px_at_top,transparent_20%,white)]"></div>
        </div>
      </div>


      {/* Waves and the wheelchair javelin thrower. Both share one box that ends at the top of the
          marquee banner and are anchored bottom-right, so the athlete's wheels sit on the banner
          and the raised hand meets the waves at every screen size. They float together as one. */}
      <motion.div
        initial={{ opacity: 0, scale: 1 }}
        animate={reduceMotion ? { opacity: 0.3 } : {
          opacity: 0.3,
          scale: [1, 1.05, 1],
          y: [0, -15, 0],
        }}
        transition={{
          opacity: { duration: 1.5, ease: "easeOut", delay: 0.5 },
          scale: { duration: 12, repeat: Infinity, ease: "easeInOut" },
          y: { duration: 10, repeat: Infinity, ease: "easeInOut" },
        }}
        className="a11y-decor hidden md:block absolute inset-x-0 top-0 bottom-[60px] md:bottom-[68px] z-10 pointer-events-none origin-bottom-right"
      >
        <Image
          src="/heroes/waves_only.png"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-right-bottom"
          priority
        />
        <Image
          src={SANGAM_HERO_ATHLETE}
          alt=""
          fill
          sizes="100vw"
          unoptimized
          className="object-cover object-right-bottom"
        />
      </motion.div>

      {/* Marquee Banner - fades at edges, full opacity in center */}
      <div
        className="absolute bottom-0 left-0 right-0 z-40 md:[-webkit-mask-image:linear-gradient(to_right,transparent_10%,black_50%,black_50%,transparent_85%)] md:[mask-image:linear-gradient(to_right,transparent_15%,black_50%,black_50%,transparent_85%)]"
      >
        <MarqueeBanner />
      </div>
    </section>
  );
}
