import { getTranslationAccent } from "@/lib/translation-accents";
import type { NormalizedWord, ReaderZoomPreset } from "@/lib/quran-types";
import type { ReaderDisplayMode } from "@/lib/quran-types";

type QuranWordProps = {
  word: NormalizedWord;
  wordIndex: number;
  displayMode: ReaderDisplayMode;
  isTranslationActive?: boolean;
  onToggleTranslation?: (() => void) | null;
  zoom: ReaderZoomPreset;
  pageFontFamily: string | null;
  useQcfGlyphs: boolean;
};

export function QuranWord({
  word,
  wordIndex,
  displayMode,
  isTranslationActive = false,
  onToggleTranslation = null,
  zoom,
  pageFontFamily,
  useQcfGlyphs,
}: QuranWordProps) {
  if (word.charType === "end") {
    return (
      <span
        className="ayah-medallion"
        aria-label={`Fin du verset ${word.verseKey}`}
      >
        <span className="ayah-medallion__inner" lang="ar" dir="rtl">
          {word.arabic}
        </span>
      </span>
    );
  }

  if (!word.arabic) {
    return null;
  }

  const arabicLength = Array.from(word.arabic.replace(/\s+/g, "")).length;
  const translationLength = Array.from(word.translation ?? "").length;
  const translationAccent = getTranslationAccent(wordIndex);
  const classicArabicFontSize = `calc(${zoom.arabicFontSize} - 0.14rem)`;
  const translationWidthRem = Math.min(
    7.8,
    Math.max(
      2.9,
      1.95 + translationLength * 0.14 + zoom.index * 0.22,
      1.2 + arabicLength * 0.24,
    ),
  );
  const wordMinWidthRem = Math.max(1.8, 1 + arabicLength * 0.26);
  const hasTranslation = Boolean(word.translation);
  const canToggleTranslation = displayMode === "classic" && hasTranslation;

  if (displayMode === "classic") {
    return (
      <div
        className="mushaf-word mushaf-word--classic"
        style={{
          ["--translation-accent" as string]: translationAccent.color,
          ["--translation-accent-soft" as string]: translationAccent.tint,
        }}
        data-verse-key={word.verseKey}
      >
        <div className="mushaf-word__arabic-stack mushaf-word__arabic-stack--classic">
          {useQcfGlyphs && pageFontFamily && word.codeV2 ? null : word.tajweedHtml ? (
            <span
              className="leading-[1.02] text-foreground mushaf-arabic mushaf-arabic--tajweed"
              lang="ar"
              dir="rtl"
              style={{
                fontSize: classicArabicFontSize,
                fontFamily: `"UthmanicHafs", var(--font-arabic), serif`,
              }}
              dangerouslySetInnerHTML={{ __html: word.tajweedHtml }}
            />
          ) : (
            <span
              className="leading-[0.98] text-foreground mushaf-arabic"
              lang="ar"
              dir="rtl"
              style={{
                fontSize: classicArabicFontSize,
                fontFamily: `"UthmanicHafs", var(--font-arabic), serif`,
              }}
            >
              {word.arabic}
            </span>
          )}

          <button
            type="button"
            disabled={!canToggleTranslation}
            onClick={onToggleTranslation ?? undefined}
            className={`mushaf-word__dot ${isTranslationActive ? "mushaf-word__dot--active" : ""}`}
            aria-label={
              hasTranslation
                ? `Afficher la traduction de ${word.arabic}`
                : `Aucune traduction disponible pour ${word.arabic}`
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div
      className="mushaf-word mushaf-word--guided"
      style={{
        width: `${translationWidthRem}rem`,
        minWidth: `${wordMinWidthRem}rem`,
        ["--translation-accent" as string]: translationAccent.color,
        ["--translation-accent-soft" as string]: translationAccent.tint,
      }}
      data-verse-key={word.verseKey}
    >
      <div className="mushaf-word__arabic-stack">
        {useQcfGlyphs && pageFontFamily && word.codeV2 ? null : word.tajweedHtml ? (
          <span
            className="leading-[1.04] text-foreground mushaf-arabic mushaf-arabic--tajweed"
            lang="ar"
            dir="rtl"
            style={{
              fontSize: zoom.arabicFontSize,
              fontFamily: `"UthmanicHafs", var(--font-arabic), serif`,
            }}
            dangerouslySetInnerHTML={{ __html: word.tajweedHtml }}
          />
        ) : (
          <span
            className="leading-[1.01] text-foreground mushaf-arabic"
            lang="ar"
            dir="rtl"
            style={{
              fontSize: zoom.arabicFontSize,
              fontFamily: `"UthmanicHafs", var(--font-arabic), serif`,
            }}
          >
            {word.arabic}
          </span>
        )}

        <span
          className="mushaf-word__guide"
          aria-hidden="true"
        />
      </div>

      <span
        className="mushaf-word__translation font-display leading-[1.06]"
        style={{
          fontSize: zoom.translationFontSize,
          opacity: hasTranslation ? 1 : 0,
        }}
      >
        {word.translation ?? "\u00A0"}
      </span>
    </div>
  );
}
