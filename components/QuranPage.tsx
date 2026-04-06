import { QuranLine } from "@/components/QuranLine";
import type {
  NormalizedPage,
  ReaderDisplayMode,
  ReaderZoomPreset,
} from "@/lib/quran-types";

type QuranPageProps = {
  pageData: NormalizedPage;
  displayMode: ReaderDisplayMode;
  zoom: ReaderZoomPreset;
  isFetching: boolean;
  motionClass: string;
  pageFontFamily: string | null;
  useQcfGlyphs: boolean;
};

export function QuranPage({
  pageData,
  displayMode,
  zoom,
  isFetching,
  motionClass,
  pageFontFamily,
  useQcfGlyphs,
}: QuranPageProps) {
  const isClassic = displayMode === "classic";
  const firstVerse = pageData.verses[0] ?? null;
  const firstSurahNumber = Number.parseInt(
    firstVerse?.verseKey.split(":")[0] ?? "",
    10,
  );
  const firstVerseContainsBasmala = /بِسْمِ|بسم/i.test(firstVerse?.arabic ?? "");
  const shouldShowBasmala =
    firstVerse?.verseNumber === 1 &&
    Number.isInteger(firstSurahNumber) &&
    firstSurahNumber !== 9 &&
    !firstVerseContainsBasmala;
  const pageMinHeight = isClassic
    ? Math.max(124, 98 + pageData.lines.length * 3.15 + zoom.index * 5.5)
    : Math.max(150, 102 + pageData.lines.length * 4 + zoom.index * 10);
  const lineStackMinHeight = isClassic
    ? `calc(${pageMinHeight}svh - 8.2rem)`
    : undefined;

  return (
    <section
      className={`reader-surface mushaf-page relative overflow-hidden rounded-[0.9rem] ${motionClass} ${
        isClassic ? "mushaf-page--classic" : ""
      }`}
      style={{ minHeight: `${pageMinHeight}svh` }}
    >
      <div className="mushaf-corner mushaf-corner--left" />
      <div className="mushaf-corner mushaf-corner--right" />
      <div className="pointer-events-none absolute inset-[12px] rounded-[1rem] border border-[rgba(166,132,76,0.32)]" />
      <div className="pointer-events-none absolute inset-[22px] rounded-[0.8rem] border border-[rgba(166,132,76,0.16)]" />

      <div
        className="relative"
        style={{
          paddingBlock: isClassic
            ? `calc(${zoom.pagePadding} * 0.82)`
            : zoom.pagePadding,
          paddingInline: isClassic
            ? `calc(${zoom.pagePadding} * 0.55)`
            : zoom.pagePadding,
          minHeight: `calc(${pageMinHeight}svh - 2rem)`,
        }}
      >
        {isClassic ? (
          <div className="mushaf-page__classic-header mb-3">
            <div className="mushaf-page__classic-tab" aria-hidden="true" />
            <div className="mushaf-page__classic-title">Mushaf</div>
            <div
              className="mushaf-page__classic-tab mushaf-page__classic-tab--right"
              aria-hidden="true"
            />
          </div>
        ) : (
          <div className="mb-3 flex items-center justify-center gap-3">
            <div className="text-[0.68rem] uppercase tracking-[0.32em] text-ink-soft/70">
              Mushaf
            </div>
          </div>
        )}

        {shouldShowBasmala ? (
          <div className="mushaf-basmala mb-4">
            <div className="mushaf-basmala__line" />
            <div className="mushaf-basmala__inner">
              <span
                className="mushaf-basmala__arabic"
                lang="ar"
                dir="rtl"
              >
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </span>
            </div>
            <p className="mushaf-basmala__translation">
              Au nom d&apos;Allah, le Tout Miséricordieux, le Très Miséricordieux
            </p>
          </div>
        ) : null}

        <div
          className={`relative rounded-[0.65rem] bg-[rgba(255,252,245,0.52)] px-2.5 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] ${
            isClassic ? "mushaf-page__inner--classic" : ""
          }`}
          style={
            isClassic
              ? {
                  paddingBlock: `calc(${zoom.pagePadding} * 0.72)`,
                  paddingInline: `calc(${zoom.pagePadding} * 0.42)`,
                }
              : undefined
          }
        >
          <div
            className={`flex flex-col ${isClassic ? "mushaf-page__lines--classic" : ""}`}
            style={
              isClassic
                ? {
                    rowGap: `calc(${zoom.lineGap} * 0.35)`,
                    minHeight: lineStackMinHeight,
                  }
                : { rowGap: zoom.lineGap }
            }
          >
            {pageData.lines.map((line) => (
              <QuranLine
                key={`${pageData.page}-${displayMode}-${line.lineNumber}`}
                line={line}
                displayMode={displayMode}
                zoom={zoom}
                pageFontFamily={pageFontFamily}
                useQcfGlyphs={useQcfGlyphs}
              />
            ))}
          </div>

          {isFetching ? (
            <div className="absolute inset-0 rounded-[0.65rem] bg-[#f8efdc]/75 backdrop-blur-[2px]" />
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function QuranPageSkeleton({ zoom }: { zoom: ReaderZoomPreset }) {
  return (
    <section className="reader-surface mushaf-page overflow-hidden rounded-[0.9rem]">
      <div style={{ padding: zoom.pagePadding }}>
        <div className="mb-6 flex items-center justify-between">
          <div className="space-y-3">
            <div className="reader-shimmer h-8 w-32 rounded-full" />
            <div className="reader-shimmer h-3 w-44 rounded-full" />
          </div>
          <div className="reader-shimmer h-8 w-24 rounded-full" />
        </div>

        <div className="mb-5 space-y-2">
          <div className="reader-shimmer mx-auto h-10 w-52 rounded-full" />
          <div className="reader-shimmer mx-auto h-3 w-80 max-w-[90%] rounded-full" />
        </div>

        <div className="space-y-3 rounded-[0.9rem] bg-white/35 px-3 py-4">
          {Array.from({ length: 15 }).map((_, index) => (
            <div
              key={`skeleton-line-${index + 1}`}
              className="reader-shimmer rounded-full"
              style={{
                height: "1.2rem",
                width: `${88 - (index % 4) * 8}%`,
                marginInlineStart: index % 2 === 0 ? "auto" : "0",
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
