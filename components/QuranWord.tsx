import type { NormalizedWord, ReaderZoomPreset } from "@/lib/quran-types";

type QuranWordProps = {
  word: NormalizedWord;
  zoom: ReaderZoomPreset;
  pageFontFamily: string | null;
  useQcfGlyphs: boolean;
};

export function QuranWord({
  word,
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

  return (
    <div
      className="mushaf-word flex min-w-0 flex-col items-center justify-start text-center"
      style={{ minWidth: "1.9rem", maxWidth: "6.4rem" }}
      data-verse-key={word.verseKey}
    >
      {useQcfGlyphs && pageFontFamily && word.codeV2 ? null : word.tajweedHtml ? (
        <span
          className="leading-[1.06] text-foreground mushaf-arabic mushaf-arabic--tajweed"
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
          className="leading-[1.02] text-foreground mushaf-arabic"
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
        className="mt-[0.22rem] max-w-[6.4rem] font-display text-stone-700 leading-[1.08]"
        style={{
          fontSize: zoom.translationFontSize,
          minHeight: zoom.translationMinHeight,
        }}
      >
        {word.translation ?? "\u00A0"}
      </span>
    </div>
  );
}
