"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { QuranLine } from "@/components/QuranLine";
import { TajweedText } from "@/components/QuranWord";
import { BASMALA } from "@/lib/tajweed";
import type { NormalizedPage, NormalizedWord, SurahNavigation } from "@/lib/quran-types";

type QuranPageProps = {
  pageData: NormalizedPage;
  surahs: SurahNavigation[];
  zoom: number;
  hideFrench: boolean;
};

// Mesurer uniquement l'encre arabe à sa largeur naturelle. Ni les traductions,
// ni la fiche ouverte ne participent au calcul des largeurs de la ligne.
function fitLines(sheet: HTMLElement) {
  const measurements = Array.from(sheet.querySelectorAll<HTMLElement>(".mushaf-line"), (row) => {
    const ink = Array.from(row.querySelectorAll<HTMLElement>(".word-ink"));
    const widths = ink.map((span) => parseFloat(getComputedStyle(span).width));
    const total = widths.reduce((sum, width) => sum + width, 0);
    const ratio = row.getBoundingClientRect().width / total;
    const gloss = parseFloat(getComputedStyle(row.querySelector(".word-gloss") ?? row).fontSize);
    const fit = row.dataset.centered ? Math.min(ratio, 1.04) : ratio;
    return { row, ink, widths, total, fit, gloss };
  });

  for (const { row, ink, widths, total, fit, gloss } of measurements) {
    if (!total || !fit) continue;
    row.style.setProperty("--fit", String(fit));
    ink.forEach((span, i) => {
      const slot = span.parentElement!;
      const width = widths[i] * fit;
      slot.style.setProperty("--slot", `${width}px`);
      const translation = slot.querySelector(".word-gloss")?.textContent;
      if (translation) {
        slot.toggleAttribute("data-compact", width < 3.2 * gloss);
        slot.toggleAttribute("data-shortcut", width < 1.85 * gloss && translation.length > 2);
      }
    });
  }
}

function ChapterHeading({ surah }: { surah?: SurahNavigation }) {
  return (
    <h2 className="chapter-band" data-chapter={surah?.id} dir="rtl" lang="ar">
      <span aria-hidden="true" />
      {surah && <strong>سُورَةُ {surah.nameArabic}</strong>}
      <span aria-hidden="true" />
    </h2>
  );
}

export function QuranPage({ pageData, surahs, zoom, hideFrench }: QuranPageProps) {
  const [detailAbove, setDetailAbove] = useState(false);
  const sheetRef = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState<NormalizedWord | null>(null);

  useLayoutEffect(() => {
    const sheet = sheetRef.current!;
    const measure = () => fitLines(sheet);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(sheet);
    document.fonts.addEventListener("loadingdone", measure);
    return () => {
      observer.disconnect();
      document.fonts.removeEventListener("loadingdone", measure);
    };
  }, [pageData, zoom]);

  useEffect(() => {
    if (!selected) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    const dismiss = (e: PointerEvent) => {
      if (e.target instanceof Element && !e.target.closest(".mushaf-word, .word-detail")) {
        setSelected(null);
      }
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", dismiss);
    return () => {
      document.removeEventListener("keydown", close);
      document.removeEventListener("pointerdown", dismiss);
    };
  }, [selected]);

  return (
    <>
      <div className="sheet-scroll" dir="rtl" data-zoomed={zoom > 1 || undefined}>
        <section
          className="madani-sheet"
          ref={sheetRef}
          aria-label={`Page ${pageData.page} du Mushaf Madani`}
          style={{ width: `${zoom * 100}%` }}
          data-opening={pageData.page <= 2 || undefined}
          data-hide-french={hideFrench || undefined}
        >
          {pageData.lines.map((line) => {
            if (line.type === "surah_name") {
              return (
                <div key={line.lineNumber} data-line-number={line.lineNumber}>
                  <ChapterHeading surah={surahs.find((s) => s.id === line.surahNumber)} />
                </div>
              );
            }
            if (line.type === "basmallah") {
              return (
                <div key={line.lineNumber} data-line-number={line.lineNumber} className="basmala">
                  <span lang="ar"><TajweedText segments={BASMALA} /></span>
                  <span dir="ltr" className="basmala-fr">
                    Au nom d&apos;Allah, le Tout Miséricordieux, le Très Miséricordieux
                  </span>
                </div>
              );
            }
            return (
              <QuranLine
                key={line.lineNumber}
                line={line}
                activeId={selected?.id}
                onSelect={(word, element) => {
                  setDetailAbove(element.getBoundingClientRect().top > window.innerHeight * 0.53);
                  setSelected(selected?.id === word.id ? null : word);
                }}
              />
            );
          })}
          <div className="folio" aria-hidden="true">{pageData.page}</div>
        </section>
      </div>
      {selected && (
        <aside className="word-detail" data-above={detailAbove || undefined} aria-live="polite" aria-label="Traduction du mot">
          <div className="word-detail__meta">
            <span>Verset {selected.verseKey}</span>
            <button type="button" onClick={() => setSelected(null)} aria-label="Fermer la traduction">×</button>
          </div>
          <div lang="ar" dir="rtl">{selected.arabic}</div>
          <p>{selected.translation}</p>
        </aside>
      )}
    </>
  );
}

export function QuranPageSkeleton() {
  return (
    <section className="sheet-loading" aria-label="Chargement de la page">
      {Array.from({ length: 15 }, (_, index) => (
        <div key={index} className="reader-shimmer" />
      ))}
    </section>
  );
}
