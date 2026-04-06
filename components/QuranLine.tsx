import { QuranWord } from "@/components/QuranWord";
import type { NormalizedLine, ReaderZoomPreset } from "@/lib/quran-types";

type QuranLineProps = {
  line: NormalizedLine;
  zoom: ReaderZoomPreset;
  pageFontFamily: string | null;
  useQcfGlyphs: boolean;
};

export function QuranLine({
  line,
  zoom,
  pageFontFamily,
  useQcfGlyphs,
}: QuranLineProps) {
  return (
    <div
      className="mushaf-line w-full px-1"
      style={{ minHeight: zoom.lineMinHeight }}
      data-line-number={line.lineNumber}
    >
      <div
        dir="rtl"
        className="flex w-full flex-wrap items-end justify-start content-start"
        style={{
          columnGap: zoom.wordGap,
          rowGap: `calc(${zoom.wordGap} * 1.2)`,
        }}
      >
        {line.words.length === 0 ? (
          <div className="h-full w-full" aria-hidden="true" />
        ) : (
          line.words.map((word) => (
            <QuranWord
              key={word.id}
              word={word}
              zoom={zoom}
              pageFontFamily={pageFontFamily}
              useQcfGlyphs={useQcfGlyphs}
            />
          ))
        )}
      </div>
    </div>
  );
}
