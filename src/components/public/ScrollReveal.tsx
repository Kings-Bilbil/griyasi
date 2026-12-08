"use client";

import { useEffect, useRef, useState } from "react";

type RevealDirection = "up" | "down" | "left" | "right" | "scale" | "none";

const HIDDEN_TRANSFORMS: Record<RevealDirection, string> = {
  up: "translate3d(0, 22px, 0)",
  down: "translate3d(0, -18px, 0)",
  left: "translate3d(24px, 0, 0)",
  right: "translate3d(-24px, 0, 0)",
  scale: "scale(0.96)",
  none: "none",
};

export default function ScrollReveal({
  children,
  className = "",
  delay = 0,
  duration = 620,
  direction = "up",
  waitForIntro = false,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  direction?: RevealDirection;
  waitForIntro?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (waitForIntro) {
      if (document.documentElement.dataset.introReady === "true") {
        const raf = window.requestAnimationFrame(() => setVisible(true));
        return () => window.cancelAnimationFrame(raf);
      }

      const handleReady = () => setVisible(true);
      window.addEventListener("griyasi:intro-ready", handleReady, {
        once: true,
      });

      const failsafe = window.setTimeout(() => {
        setVisible(true);
      }, 1200);

      return () => {
        window.removeEventListener("griyasi:intro-ready", handleReady);
        window.clearTimeout(failsafe);
      };
    }

    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      const raf = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
            break;
          }
        }
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -36px 0px",
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [waitForIntro]);

  const hiddenTransform = HIDDEN_TRANSFORMS[direction];

  return (
    <div
      ref={ref}
      style={{
        transitionDuration: `${duration}ms`,
        transitionDelay: visible ? `${delay}ms` : "0ms",
        ...(visible ? {} : { opacity: 0, transform: hiddenTransform }),
      }}
      className={`scroll-reveal ${
        visible ? "scroll-reveal-visible" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
