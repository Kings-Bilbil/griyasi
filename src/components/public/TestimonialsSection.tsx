"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface PublicTestimonial {
  id: number;
  authorName: string;
  authorRole: string;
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

function TestimonialCard({ item }: { item: PublicTestimonial }) {
  const hasContent = item.content.trim().length > 0;
  const stars = "★".repeat(Math.max(1, Math.min(5, item.rating)));

  return (
    <article className="bg-[#F4F4F2] rounded-[24px] p-[28px] w-[320px] sm:w-[400px] shrink-0 flex flex-col gap-[20px] select-none">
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

      <div className="flex items-center gap-[12px] w-full">
        <div className="size-[44px] rounded-full bg-[#F26A1B] text-white font-afacad font-semibold text-[16px] flex items-center justify-center shrink-0">
          {getInitials(item.authorName)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-afacad font-semibold text-[18px] leading-tight text-[#1A1A1A] truncate">
            {item.authorName}
          </p>
          <p className="font-flux text-[15px] leading-tight text-[#5E5D59] truncate mt-0.5">
            {item.authorRole || "Ulasan Google"}
          </p>
        </div>
        <span className="font-afacad text-[17px] text-[#F26A1B] shrink-0 tracking-wide">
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
  keyPrefix,
}: {
  items: PublicTestimonial[];
  direction: "left" | "right";
  speedPxPerSec?: number;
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

    pausedRef.current = false;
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
        } else if (!pausedRef.current) {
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

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      clearResumeTimer();
    };
  }, [applyTransform, clearResumeTimer, direction, items.length, speedPxPerSec, wrapOffset]);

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
            <TestimonialCard key={`${keyPrefix}a-${item.id}-${idx}`} item={item} />
          ))}
        </div>
        <div className="flex gap-[20px] pr-[20px] shrink-0">
          {items.map((item, idx) => (
            <TestimonialCard key={`${keyPrefix}b-${item.id}-${idx}`} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function TestimonialsSection({
  testimonials,
}: {
  testimonials: PublicTestimonial[];
}) {
  if (testimonials.length === 0) return null;

  const avgRating = (
    testimonials.reduce((acc, t) => acc + t.rating, 0) / testimonials.length
  )
    .toFixed(1)
    .replace(".", ",");

  const half = Math.ceil(testimonials.length / 2);
  const firstHalf = testimonials.slice(0, half);
  const secondHalf =
    testimonials.slice(half).length > 0 ? testimonials.slice(half) : testimonials;

  const row1 = ensureMarqueeItems(firstHalf);
  const row2 = ensureMarqueeItems(secondHalf);

  return (
    <section
      id="ulasan"
      className="scroll-mt-[76px] md:scroll-mt-[88px] min-h-[calc(100svh-76px)] md:min-h-[calc(100svh-88px)] flex flex-col justify-center bg-white py-14 md:py-[72px] overflow-hidden"
    >
      {/* Header */}
      <div className="w-full max-w-[1440px] mx-auto px-6 text-center space-y-3">
        <h2 className="font-afacad font-bold text-[38px] sm:text-[52px] tracking-[-0.52px] leading-tight text-[#1A1A1A]">
          Apa Kata Penghuni
        </h2>
        <p className="font-flux text-[18px] text-[#5E5D59]">
          Rating {avgRating} dari {testimonials.length} ulasan di Google
        </p>
      </div>

      {/* 2 Baris Kartu Ulasan Otomatis + Bisa Digeser Manual */}
      <div className="mt-10 md:mt-12 space-y-5 w-full">
        <InteractiveMarqueeRow
          items={row1}
          direction="left"
          speedPxPerSec={42}
          keyPrefix="r1"
        />
        <InteractiveMarqueeRow
          items={row2}
          direction="right"
          speedPxPerSec={38}
          keyPrefix="r2"
        />
      </div>
    </section>
  );
}
