"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ScrollReveal from "./ScrollReveal";

export interface PublicTestimonial {
  id: number;
  authorName: string;
  authorRole: string;
  source?: string;
  rating: number;
  content: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] || ""}${parts[1][0] || ""}`.toUpperCase();
  }
  return (name.slice(0, 2) || "GS").toUpperCase();
}

function ensureMarqueeItems(items: PublicTestimonial[]): PublicTestimonial[] {
  if (items.length === 0) return [];
  const result = [...items];
  while (result.length < 6) {
    result.push(...items);
  }
  return result;
}

function TestimonialCard({
  item,
  compact = false,
}: {
  item: PublicTestimonial;
  compact?: boolean;
}) {
  const hasContent = item.content.trim().length > 0;
  const stars = "★".repeat(Math.max(1, Math.min(5, item.rating)));
  const subLabel = item.authorRole.trim()
    ? `${item.source || "Ulasan Google"} · ${item.authorRole}`
    : item.source || "Ulasan Google";

  return (
    <article className="bg-[#F6F2E8] rounded-[24px] p-[28px] w-[320px] sm:w-[400px] shrink-0 flex flex-col gap-[20px] select-none">
      {!compact && (
        <>
          <div className="min-h-[120px] flex flex-col justify-start">
            {hasContent ? (
              <p className="font-afacad text-[18px] sm:text-[20px] leading-[1.5] text-[#1A1A1A] whitespace-pre-line">
                &ldquo;{item.content}&rdquo;
              </p>
            ) : (
              <p className="font-flux text-[15px] text-[#5E5D59]">
                Tanpa ulasan tertulis
              </p>
            )}
          </div>
          <div className="h-px w-full bg-[#E1E1DD]" />
        </>
      )}

      <div className="flex items-center gap-[12px] w-full">
        <div className="size-[44px] rounded-full bg-[#E07A1F] text-[#1A1A1A] font-afacad font-semibold text-[16px] flex items-center justify-center shrink-0">
          {getInitials(item.authorName)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-afacad font-semibold text-[18px] leading-tight text-[#1A1A1A] truncate">
            {item.authorName}
          </p>
          <p className="font-flux text-[15px] leading-tight text-[#5E5D59] truncate mt-0.5">
            {subLabel}
          </p>
        </div>
        <span className="font-afacad text-[17px] text-[#E07A1F] shrink-0 tracking-wide">
          {stars}
        </span>
      </div>
    </article>
  );
}

function InteractiveMarqueeRow({
  items,
  direction,
  speedPxPerSec = 42,
  compactCards = false,
  keyPrefix,
}: {
  items: PublicTestimonial[];
  direction: "left" | "right";
  speedPxPerSec?: number;
  compactCards?: boolean;
  keyPrefix: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const draggingRef = useRef(false);
  const touchDraggingRef = useRef(false);
  const touchAxisLockedRef = useRef<"x" | "y" | null>(null);
  const initializedRef = useRef(false);
  const offsetRef = useRef(0);
  const startXRef = useRef(0);
  const startYRef = useRef(0);
  const startOffsetRef = useRef(0);
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [dragging, setDragging] = useState(false);

  const wrapOffset = useCallback((val: number, halfWidth: number) => {
    if (halfWidth <= 0) return 0;
    let next = val % halfWidth;
    if (next < 0) next += halfWidth;
    return next;
  }, []);

  const applyTransform = useCallback((offset: number) => {
    const track = trackRef.current;
    if (track) {
      track.style.transform = `translate3d(${-offset}px, 0, 0)`;
    }
  }, []);

  const clearResumeTimer = useCallback(() => {
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  }, []);

  const scheduleResume = useCallback(
    (delayMs = 600) => {
      clearResumeTimer();
      resumeTimerRef.current = setTimeout(() => {
        if (!draggingRef.current && !touchDraggingRef.current) {
          pausedRef.current = false;
        }
      }, delayMs);
    },
    [clearResumeTimer]
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    pausedRef.current = prefersReducedMotion;
    initializedRef.current = false;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      const halfWidth = track.scrollWidth / 2;
      if (halfWidth > 0) {
        if (!initializedRef.current) {
          const initialOffset = direction === "right" ? halfWidth / 2 : 0;
          offsetRef.current = initialOffset;
          applyTransform(initialOffset);
          initializedRef.current = true;
        } else if (!pausedRef.current && !prefersReducedMotion) {
          const delta = speedPxPerSec * dt;
          const rawNext =
            direction === "left"
              ? offsetRef.current + delta
              : offsetRef.current - delta;
          const wrapped = wrapOffset(rawNext, halfWidth);
          offsetRef.current = wrapped;
          applyTransform(wrapped);
        }
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      clearResumeTimer();
    };
  }, [
    applyTransform,
    clearResumeTimer,
    direction,
    items.length,
    speedPxPerSec,
    wrapOffset,
  ]);

  useEffect(() => {
    function handleWindowPointerMove(e: PointerEvent) {
      if (!draggingRef.current) return;
      const track = trackRef.current;
      if (!track) return;
      const halfWidth = track.scrollWidth / 2;
      if (halfWidth <= 0) return;

      const dx = e.clientX - startXRef.current;
      const next = wrapOffset(startOffsetRef.current - dx, halfWidth);
      offsetRef.current = next;
      applyTransform(next);
    }

    function handleWindowPointerUp() {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      setDragging(false);
      scheduleResume(600);
    }

    window.addEventListener("pointermove", handleWindowPointerMove);
    window.addEventListener("pointerup", handleWindowPointerUp);
    window.addEventListener("pointercancel", handleWindowPointerUp);

    return () => {
      window.removeEventListener("pointermove", handleWindowPointerMove);
      window.removeEventListener("pointerup", handleWindowPointerUp);
      window.removeEventListener("pointercancel", handleWindowPointerUp);
    };
  }, [applyTransform, scheduleResume, wrapOffset]);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    clearResumeTimer();
    draggingRef.current = true;
    pausedRef.current = true;
    setDragging(true);
    startXRef.current = e.clientX;
    startOffsetRef.current = offsetRef.current;
  }

  function handleTouchStart(e: React.TouchEvent<HTMLDivElement>) {
    const touch = e.touches[0];
    if (!touch) return;
    clearResumeTimer();
    touchDraggingRef.current = true;
    touchAxisLockedRef.current = null;
    pausedRef.current = true;
    startXRef.current = touch.clientX;
    startYRef.current = touch.clientY;
    startOffsetRef.current = offsetRef.current;
  }

  function handleTouchMove(e: React.TouchEvent<HTMLDivElement>) {
    if (!touchDraggingRef.current) return;
    const touch = e.touches[0];
    if (!touch) return;

    const dx = touch.clientX - startXRef.current;
    const dy = touch.clientY - startYRef.current;

    if (touchAxisLockedRef.current === null) {
      if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
        touchAxisLockedRef.current = "x";
      } else if (Math.abs(dy) > 6) {
        touchAxisLockedRef.current = "y";
      }
    }

    if (touchAxisLockedRef.current !== "x") return;

    const track = trackRef.current;
    if (!track) return;
    const halfWidth = track.scrollWidth / 2;
    if (halfWidth <= 0) return;

    const next = wrapOffset(startOffsetRef.current - dx, halfWidth);
    offsetRef.current = next;
    applyTransform(next);
  }

  function handleTouchEnd() {
    touchDraggingRef.current = false;
    touchAxisLockedRef.current = null;
    scheduleResume(600);
  }

  function handleWheel(e: React.WheelEvent<HTMLDivElement>) {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) === 0) {
      return;
    }
    const track = trackRef.current;
    if (!track) return;
    const halfWidth = track.scrollWidth / 2;
    if (halfWidth <= 0) return;

    clearResumeTimer();
    pausedRef.current = true;
    const next = wrapOffset(offsetRef.current + e.deltaX, halfWidth);
    offsetRef.current = next;
    applyTransform(next);
    scheduleResume(800);
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
      onWheel={handleWheel}
      className={`overflow-hidden touch-pan-y select-none ${
        dragging ? "cursor-grabbing" : "cursor-grab"
      }`}
    >
      <div ref={trackRef} className="flex w-max will-change-transform">
        <div className="flex gap-[20px] pr-[20px] shrink-0">
          {items.map((item, idx) => (
            <TestimonialCard
              key={`${keyPrefix}a-${item.id}-${idx}`}
              item={item}
              compact={compactCards}
            />
          ))}
        </div>
        <div className="flex gap-[20px] pr-[20px] shrink-0">
          {items.map((item, idx) => (
            <TestimonialCard
              key={`${keyPrefix}b-${item.id}-${idx}`}
              item={item}
              compact={compactCards}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function TestimonialsSection({
  testimonials,
  showRating = true,
  googleRating,
  googleReviewCount,
}: {
  testimonials: PublicTestimonial[];
  showRating?: boolean;
  googleRating?: string;
  googleReviewCount?: number;
}) {
  if (testimonials.length === 0) return null;

  const fallbackRating = (
    testimonials.reduce((acc, t) => acc + t.rating, 0) / testimonials.length
  )
    .toFixed(1)
    .replace(".", ",");

  const displayRating = googleRating || fallbackRating;
  const displayCount =
    googleReviewCount !== undefined ? googleReviewCount : testimonials.length;

  const withComment = testimonials.filter((t) => t.content.trim().length > 0);
  const withoutComment = testimonials.filter(
    (t) => t.content.trim().length === 0
  );

  let row1Source: PublicTestimonial[];
  let row2Source: PublicTestimonial[];
  let row1Compact = false;
  let row2Compact = false;

  if (withComment.length > 0 && withoutComment.length > 0) {
    row1Source = withComment;
    row2Source = withoutComment;
    row2Compact = true;
  } else {
    const half = Math.ceil(testimonials.length / 2);
    row1Source = testimonials.slice(0, half);
    row2Source =
      testimonials.slice(half).length > 0
        ? testimonials.slice(half)
        : testimonials;
    if (withComment.length === 0 && withoutComment.length > 0) {
      row1Compact = true;
      row2Compact = true;
    }
  }

  const row1 = ensureMarqueeItems(row1Source);
  const row2 = ensureMarqueeItems(row2Source);

  return (
    <section
      id="ulasan"
      className="scroll-mt-[84px] md:scroll-mt-[96px] bg-white py-14 md:py-[72px] overflow-hidden"
    >
      {/* Header */}
      <ScrollReveal>
        <div className="w-full max-w-[1440px] mx-auto px-6 text-center space-y-3">
          <h2 className="font-afacad font-bold text-[40px] sm:text-[56px] lg:text-[64px] tracking-[-0.01em] leading-tight text-[#1A1A1A]">
            Apa Kata <span className="text-[#E07A1F]">Penghuni</span>
          </h2>
          {showRating && (
            <p className="font-flux text-[18px] sm:text-[24px] text-[#5E5D59]">
              Rating {displayRating} dari {displayCount} ulasan Google
            </p>
          )}
        </div>
      </ScrollReveal>

      {/* 2 Baris Kartu Ulasan Otomatis + Bisa Digeser Manual */}
      <ScrollReveal delay={120}>
        <div className="mt-10 md:mt-12 space-y-5 w-full">
          <InteractiveMarqueeRow
            items={row1}
            direction="left"
            speedPxPerSec={42}
            compactCards={row1Compact}
            keyPrefix="r1"
          />
          <InteractiveMarqueeRow
            items={row2}
            direction="right"
            speedPxPerSec={38}
            compactCards={row2Compact}
            keyPrefix="r2"
          />
        </div>
      </ScrollReveal>
    </section>
  );
}
