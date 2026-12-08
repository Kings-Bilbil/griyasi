"use client";

import { useEffect, useState } from "react";

function markIntroReady() {
  document.documentElement.dataset.introReady = "true";
  window.dispatchEvent(new CustomEvent("griyasi:intro-ready"));
}

export default function IntroSplash() {
  const [phase, setPhase] = useState<"active" | "exiting" | "done">("active");

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      const immediateTimer = window.setTimeout(() => {
        markIntroReady();
        setPhase("done");
      }, 0);
      return () => {
        window.clearTimeout(immediateTimer);
        delete document.documentElement.dataset.introReady;
      };
    }

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const exitTimer = window.setTimeout(() => {
      setPhase("exiting");
    }, 760);

    const readyTimer = window.setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      markIntroReady();
    }, 840);

    const doneTimer = window.setTimeout(() => {
      setPhase("done");
    }, 1320);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(readyTimer);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = prevOverflow;
      delete document.documentElement.dataset.introReady;
    };
  }, []);

  if (phase === "done") return null;

  const isExiting = phase === "exiting";

  return (
    <div
      aria-hidden="true"
      className={`intro-splash-curtain fixed inset-0 z-[100] bg-[#F6F2E8] flex flex-col items-center justify-center px-6 transition-transform duration-[520ms] ease-[cubic-bezier(0.76,0,0.24,1)] will-change-transform ${
        isExiting
          ? "-translate-y-full pointer-events-none"
          : "translate-y-0"
      }`}
    >
      <div
        className={`flex flex-col items-center gap-4 transition-all duration-300 ease-out ${
          isExiting ? "-translate-y-4 opacity-0" : "translate-y-0 opacity-100"
        }`}
      >
        <img
          src="/figma/logo-griya-si.png"
          alt="Griya SI Kost dan Homestay"
          className="w-[152px] sm:w-[186px] h-auto object-contain intro-logo-enter select-none"
        />

        <p className="font-afacad font-medium text-[15px] sm:text-[17px] tracking-wide text-[#555555] intro-logo-enter">
          Kost &amp; Homestay Pontianak
        </p>

        <div className="w-[124px] h-[3px] rounded-full bg-[#E07A1F]/20 overflow-hidden mt-1">
          <div className="h-full w-full rounded-full bg-[#E07A1F] intro-bar-fill" />
        </div>
      </div>
    </div>
  );
}
