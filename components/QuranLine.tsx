"use client";

import { useMemo, useState } from "react";

import { QuranWord } from "@/components/QuranWord";
import { getTranslationAccent } from "@/lib/translation-accents";
import type {
  NormalizedLine,
  ReaderDisplayMode,
  ReaderZoomPreset,
} from "@/lib/quran-types";

type QuranLineProps = {
  line: NormalizedLine;
  displayMode: ReaderDisplayMode;
  zoom: ReaderZoomPreset;
  pageFontFamily: string | null;
  useQcfGlyphs: boolean;
};

export function QuranLine({
  line,
  displayMode,
  zoom,
  pageFontFamily,
  useQcfGlyphs,
}: QuranLineProps) {
  const [activeWordId, setActiveWordId] = useState<string | null>(null);

  const activeWordIndex = useMemo(
    () => line.words.findIndex((word) => word.id === activeWordId),
    [activeWordId, line.words],
  );
  const activeWord =
    activeWordIndex >= 0 ? line.words[activeWordIndex] ?? null : null;
  const activeAccent =
    activeWordIndex >= 0 ? getTranslationAccent(activeWordIndex) : null;

  return (
    <div
      className={`mushaf-line w-full ${
        displayMode === "classic" ? "mushaf-line--classic" : ""
      }`}
      style={{
        minHeight:
          displayMode === "classic"
            ? `calc(${zoom.lineMinHeight} - 1.2rem)`
            : `calc(${zoom.lineMinHeight} + 1.15rem)`,
      }}
      data-line-number={line.lineNumber}
    >
      <div
        dir="rtl"
        className={`flex w-full flex-wrap content-start ${
          displayMode === "classic"
            ? "items-end justify-start"
            : "items-start justify-start"
        }`}
        style={{
          columnGap:
            displayMode === "classic"
              ? `calc(${zoom.wordGap} * 0.01)`
              : `calc(${zoom.wordGap} * 0.9 + 0.2rem)`,
          rowGap:
            displayMode === "classic"
              ? `calc(${zoom.wordGap} * 0.16)`
              : `calc(${zoom.wordGap} * 1.65 + 0.3rem)`,
        }}
      >
        {line.words.length === 0 ? (
          <div className="h-full w-full" aria-hidden="true" />
        ) : (
          line.words.map((word, index) => (
            <QuranWord
              key={word.id}
              word={word}
              wordIndex={index}
              displayMode={displayMode}
              isTranslationActive={word.id === activeWordId}
              onToggleTranslation={
                word.charType === "word" && word.translation
                  ? () =>
                      setActiveWordId((current) =>
                        current === word.id ? null : word.id,
                      )
                  : null
              }
              zoom={zoom}
              pageFontFamily={pageFontFamily}
              useQcfGlyphs={useQcfGlyphs}
            />
          ))
        )}
      </div>

      {displayMode === "classic" && activeWord && activeWord.translation && activeAccent ? (
        <div
          className="mushaf-line__translation-panel"
          style={{
            ["--translation-accent" as string]: activeAccent.color,
            ["--translation-accent-soft" as string]: activeAccent.tint,
          }}
        >
          <div className="mushaf-line__translation-chip">
            <span lang="ar" dir="rtl" className="mushaf-line__translation-chip-ar">
              {activeWord.arabic}
            </span>
          </div>
          <p
            className="mushaf-line__translation-text font-display"
            style={{ fontSize: `calc(${zoom.translationFontSize} + 0.2rem)` }}
          >
            {activeWord.translation}
          </p>
        </div>
      ) : null}
    </div>
  );
}
