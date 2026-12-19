"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Certification } from "@/content/profile";

/**
 * Certification list. Rows with a certificate image open a full-screen viewer
 * that shows every certificate in one scrollable column, starting at the one
 * that was clicked.
 */
export default function CertificatesSection({ items }: { items: Certification[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const viewable = items.filter((c) => c.image);

  const open = (index: number) => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    setCurrent(index);
    // Jump straight to the clicked certificate, then the visitor scrolls freely.
    requestAnimationFrame(() => {
      const target = scrollerRef.current?.querySelector<HTMLElement>(`[data-cert="${index}"]`);
      target?.scrollIntoView({ block: "start", behavior: "instant" });
    });
  };

  const close = () => dialogRef.current?.close();

  // Keep the "n / total" counter in step with whichever certificate is in view.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setCurrent(Number((e.target as HTMLElement).dataset.cert));
        }
      },
      { root: scroller, rootMargin: "-45% 0px -45% 0px" },
    );
    scroller.querySelectorAll("[data-cert]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-mono text-xs tracking-widest text-muted uppercase">Certifications</h3>
        {viewable.length > 0 && (
          <button
            type="button"
            onClick={() => open(0)}
            className="font-mono text-xs tracking-widest text-phosphor uppercase transition-colors hover:text-signal"
          >
            View all ({viewable.length}) →
          </button>
        )}
      </div>

      <ul className="mt-6 divide-y divide-line rounded-2xl border border-line bg-ink-2/60">
        {items.map((c) => {
          const index = viewable.indexOf(c);
          const body = (
            <>
              <span className="min-w-0">
                <span className="block">{c.title}</span>
                {c.issuer && <span className="mt-1 block font-mono text-xs text-phosphor">{c.issuer}</span>}
              </span>
              {index >= 0 && (
                <span className="shrink-0 rounded-full border border-paper/20 px-3 py-1 font-mono text-[11px] text-paper/70 transition-colors group-hover:border-signal group-hover:text-signal">
                  View
                </span>
              )}
            </>
          );
          return (
            <li key={c.title}>
              {index >= 0 ? (
                <button
                  type="button"
                  onClick={() => open(index)}
                  className="group flex w-full items-center justify-between gap-4 px-6 py-4 text-left transition-colors hover:bg-paper/[0.03]"
                >
                  {body}
                </button>
              ) : (
                <div className="flex items-center justify-between gap-4 px-6 py-4">{body}</div>
              )}
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label="Certificates"
        onClose={() => (document.documentElement.style.overflow = "")}
        onClick={(e) => e.target === e.currentTarget && close()}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-ink/95 p-0 text-paper backdrop:bg-ink/80 backdrop:backdrop-blur-sm"
      >
        <div ref={scrollerRef} className="h-full snap-y snap-proximity overflow-y-auto overscroll-contain">
          <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-ink/90 px-6 py-4 backdrop-blur sm:px-12">
            <p className="font-mono text-xs tracking-widest text-muted uppercase">
              Certificates <span className="text-phosphor">{String(current + 1).padStart(2, "0")}</span> /{" "}
              {String(viewable.length).padStart(2, "0")}
            </p>
            <button
              type="button"
              onClick={close}
              autoFocus
              className="rounded-full border border-paper/25 px-4 py-1.5 text-sm font-semibold transition-colors hover:border-signal hover:text-signal"
            >
              Close ✕
            </button>
          </div>

          <div className="mx-auto max-w-5xl space-y-16 px-6 py-10 sm:px-12 sm:py-14">
            {viewable.map((c, i) => (
              <figure key={c.title} data-cert={i} className="snap-start scroll-mt-20">
                <Image
                  src={c.image!}
                  alt={`${c.title} certificate`}
                  sizes="(min-width: 1024px) 960px, 100vw"
                  placeholder="blur"
                  className="h-auto w-full rounded-xl border border-line bg-paper"
                />
                <figcaption className="mt-4 flex flex-wrap items-start justify-between gap-4">
                  <span>
                    <span className="block text-lg font-semibold">{c.title}</span>
                    {c.issuer && <span className="mt-1 block font-mono text-xs text-phosphor">{c.issuer}</span>}
                  </span>
                  {c.verify && (
                    <a
                      href={c.verify}
                      target="_blank"
                      rel="noreferrer"
                      className="shrink-0 rounded-full border border-paper/25 px-4 py-2 text-sm font-semibold transition-colors hover:border-signal hover:text-signal"
                    >
                      Verify ↗
                    </a>
                  )}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </dialog>
    </div>
  );
}
