"use client";

import { startTransition, useEffect, useState } from "react";
import { useSwipeable } from "react-swipeable";

import { QuranPage, QuranPageSkeleton } from "@/components/QuranPage";
import { ReaderToolbar } from "@/components/ReaderToolbar";
import type {
  NormalizedPage,
  ReaderDisplayMode,
  QuranNavigationData,
  ReaderZoomPreset,
} from "@/lib/quran-types";
import {
  DEFAULT_ZOOM_INDEX,
  READER_DEFAULT_PAGE,
  READER_MAX_PAGE,
  READER_MIN_PAGE,
  READER_STORAGE_KEY,
} from "@/lib/reader-config";

const ZOOM_PRESETS: ReaderZoomPreset[] = [
  {
    index: 0,
    label: "mushaf fin",
    arabicFontSize: "1.34rem",
    translationFontSize: "0.56rem",
    verseTranslationSize: "0.9rem",
    lineGap: "0.76rem",
    wordGap: "0.22rem",
    pagePadding: "0.98rem",
    lineMinHeight: "3.7rem",
    translationMinHeight: "1.28rem",
  },
  {
    index: 1,
    label: "compact",
    arabicFontSize: "1.52rem",
    translationFontSize: "0.6rem",
    verseTranslationSize: "0.94rem",
    lineGap: "0.88rem",
    wordGap: "0.28rem",
    pagePadding: "1.06rem",
    lineMinHeight: "4.05rem",
    translationMinHeight: "1.42rem",
  },
  {
    index: 2,
    label: "souple",
    arabicFontSize: "1.72rem",
    translationFontSize: "0.64rem",
    verseTranslationSize: "0.98rem",
    lineGap: "0.98rem",
    wordGap: "0.34rem",
    pagePadding: "1.14rem",
    lineMinHeight: "4.42rem",
    translationMinHeight: "1.56rem",
  },
  {
    index: 3,
    label: "équilibré",
    arabicFontSize: "1.92rem",
    translationFontSize: "0.68rem",
    verseTranslationSize: "1rem",
    lineGap: "1.08rem",
    wordGap: "0.4rem",
    pagePadding: "1.22rem",
    lineMinHeight: "4.8rem",
    translationMinHeight: "1.72rem",
  },
  {
    index: 4,
    label: "lecture",
    arabicFontSize: "2.12rem",
    translationFontSize: "0.74rem",
    verseTranslationSize: "1.04rem",
    lineGap: "1.2rem",
    wordGap: "0.48rem",
    pagePadding: "1.32rem",
    lineMinHeight: "5.18rem",
    translationMinHeight: "1.92rem",
  },
  {
    index: 5,
    label: "ample",
    arabicFontSize: "2.38rem",
    translationFontSize: "0.8rem",
    verseTranslationSize: "1.08rem",
    lineGap: "1.35rem",
    wordGap: "0.56rem",
    pagePadding: "1.46rem",
    lineMinHeight: "5.65rem",
    translationMinHeight: "2.12rem",
  },
  {
    index: 6,
    label: "très ample",
    arabicFontSize: "2.62rem",
    translationFontSize: "0.86rem",
    verseTranslationSize: "1.12rem",
    lineGap: "1.52rem",
    wordGap: "0.66rem",
    pagePadding: "1.58rem",
    lineMinHeight: "6.1rem",
    translationMinHeight: "2.32rem",
  },
];

type ReaderStorage = {
  page?: number;
  zoomIndex?: number;
};

type QuranReaderProps = {
  initialPageData: NormalizedPage | null;
  navigationData: QuranNavigationData | null;
};

const clampPage = (page: number, maxPage: number) =>
  Math.min(maxPage, Math.max(READER_MIN_PAGE, page));

const clampZoomIndex = (value: number) =>
  Math.min(ZOOM_PRESETS.length - 1, Math.max(0, value));

const readStorage = (): ReaderStorage => {
  try {
    const rawValue = window.localStorage.getItem(READER_STORAGE_KEY);

    if (!rawValue) {
      return {};
    }

    return JSON.parse(rawValue) as ReaderStorage;
  } catch {
    return {};
  }
};

const writeStorage = (value: ReaderStorage) => {
  try {
    window.localStorage.setItem(READER_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Ignore les erreurs de stockage local.
  }
};

async function requestPage(page: number) {
  const response = await fetch(`/api/pages/${page}`, {
    method: "GET",
    cache: "no-store",
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;

    throw new Error(
      payload?.error || "Impossible de charger cette page pour le moment.",
    );
  }

  return (await response.json()) as NormalizedPage;
}

export function QuranReader({
  initialPageData,
  navigationData,
}: QuranReaderProps) {
  const [displayMode, setDisplayMode] = useState<ReaderDisplayMode>("classic");
  const totalPages = navigationData?.totalPages ?? READER_MAX_PAGE;
  const [selectedPage, setSelectedPage] = useState(
    initialPageData?.page ?? READER_DEFAULT_PAGE,
  );
  const [pageData, setPageData] = useState<NormalizedPage | null>(
    initialPageData,
  );
  const [zoomIndex, setZoomIndex] = useState(DEFAULT_ZOOM_INDEX);
  const [isFetching, setIsFetching] = useState(!initialPageData);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryTick, setRetryTick] = useState(0);
  const [motionDirection, setMotionDirection] = useState<"next" | "prev">(
    "next",
  );
  const [hasHydrated, setHasHydrated] = useState(false);
  const [isToolbarVisible, setIsToolbarVisible] = useState(true);
  const [pendingVerseKey, setPendingVerseKey] = useState<string | null>(null);
  const [currentVerseKey, setCurrentVerseKey] = useState<string | null>(
    initialPageData?.verses[0]?.verseKey ?? null,
  );

  const zoom = ZOOM_PRESETS[clampZoomIndex(zoomIndex)];
  const hasPageData = pageData !== null;
  const loadedPage = pageData?.page ?? null;
  const visiblePage = pageData?.page ?? selectedPage;
  const motionClass =
    motionDirection === "next" ? "reader-enter-next" : "reader-enter-prev";

  useEffect(() => {
    const storedState = readStorage();
    const frame = window.requestAnimationFrame(() => {
      if (typeof storedState.zoomIndex === "number") {
        setZoomIndex(clampZoomIndex(storedState.zoomIndex));
      }

      if (typeof storedState.page === "number") {
        const storedPage = clampPage(storedState.page, totalPages);
        const initialPage = initialPageData?.page ?? READER_DEFAULT_PAGE;

        if (storedPage !== initialPage) {
          setMotionDirection(storedPage > initialPage ? "next" : "prev");
          setErrorMessage(null);
          setIsFetching(true);
          startTransition(() => {
            setSelectedPage(storedPage);
          });
        }
      }

      setHasHydrated(true);
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [initialPageData?.page, totalPages]);

  useEffect(() => {
    if (!hasHydrated) {
      return;
    }

    writeStorage({
      page: pageData?.page ?? READER_DEFAULT_PAGE,
      zoomIndex,
    });
  }, [hasHydrated, pageData?.page, zoomIndex]);

  useEffect(() => {
    const shouldFetch = !hasPageData || loadedPage !== selectedPage;

    if (!shouldFetch) {
      return;
    }

    const controller = new AbortController();

    requestPage(selectedPage)
      .then((nextPage) => {
        if (controller.signal.aborted) {
          return;
        }

        setPageData(nextPage);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Une erreur inconnue est survenue.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsFetching(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [hasPageData, loadedPage, retryTick, selectedPage]);

  useEffect(() => {
    if (!loadedPage) {
      return;
    }

    const neighbors = [loadedPage - 1, loadedPage + 1].filter(
      (page) => page >= READER_MIN_PAGE && page <= totalPages,
    );

    neighbors.forEach((page) => {
      void fetch(`/api/pages/${page}`);
    });
  }, [loadedPage, totalPages]);

  useEffect(() => {
    if (!pendingVerseKey || !pageData) {
      return;
    }

    const pageContainsVerse = pageData.lines.some((line) =>
      line.words.some((word) => word.verseKey === pendingVerseKey),
    );

    if (!pageContainsVerse) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      const selector = `[data-verse-key="${pendingVerseKey}"]`;
      const target = document.querySelector<HTMLElement>(selector);

      if (target) {
        const targetTop =
          window.scrollY + target.getBoundingClientRect().top - 148;

        window.scrollTo({
          top: Math.max(0, targetTop),
          behavior: "smooth",
        });
      }

      setPendingVerseKey(null);
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [pageData, pendingVerseKey]);

  useEffect(() => {
    if (!pageData?.verses.length) {
      const frameId = window.requestAnimationFrame(() => {
        setCurrentVerseKey(null);
      });

      return () => {
        window.cancelAnimationFrame(frameId);
      };
    }

    let frameId = 0;
    const toolbarOffset = 126;

    const updateCurrentVerse = () => {
      const verseNodes = Array.from(
        document.querySelectorAll<HTMLElement>("[data-verse-key]"),
      );
      const seenVerseKeys = new Set<string>();
      let firstBelowViewport: { verseKey: string; top: number } | null = null;
      let lastAboveViewport: { verseKey: string; top: number } | null = null;

      for (const node of verseNodes) {
        const verseKey = node.dataset.verseKey;

        if (!verseKey || seenVerseKeys.has(verseKey)) {
          continue;
        }

        seenVerseKeys.add(verseKey);

        const top = node.getBoundingClientRect().top;

        if (top >= toolbarOffset) {
          if (!firstBelowViewport || top < firstBelowViewport.top) {
            firstBelowViewport = { verseKey, top };
          }
        } else if (!lastAboveViewport || top > lastAboveViewport.top) {
          lastAboveViewport = { verseKey, top };
        }
      }

      const nextVerseKey =
        firstBelowViewport?.verseKey ??
        lastAboveViewport?.verseKey ??
        pageData.verses[0]?.verseKey ??
        null;

      setCurrentVerseKey((current) =>
        current === nextVerseKey ? current : nextVerseKey,
      );
      frameId = 0;
    };

    const handleViewportChange = () => {
      if (frameId !== 0) {
        return;
      }

      frameId = window.requestAnimationFrame(updateCurrentVerse);
    };

    handleViewportChange();
    window.addEventListener("scroll", handleViewportChange, { passive: true });
    window.addEventListener("resize", handleViewportChange);

    return () => {
      window.removeEventListener("scroll", handleViewportChange);
      window.removeEventListener("resize", handleViewportChange);

      if (frameId !== 0) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [pageData]);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let frameId = 0;

    const updateToolbarVisibility = () => {
      const currentScrollY = window.scrollY;
      const scrollDelta = currentScrollY - lastScrollY;

      if (currentScrollY <= 36) {
        setIsToolbarVisible(true);
      } else if (scrollDelta >= 10) {
        setIsToolbarVisible(false);
      } else if (scrollDelta <= -10) {
        setIsToolbarVisible(true);
      }

      lastScrollY = currentScrollY;
      frameId = 0;
    };

    const handleScroll = () => {
      if (frameId !== 0) {
        return;
      }

      frameId = window.requestAnimationFrame(updateToolbarVisibility);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);

      if (frameId !== 0) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  const handlers = useSwipeable({
    delta: 20,
    preventScrollOnSwipe: true,
    trackTouch: true,
    onSwipedLeft: () => {
      if (selectedPage < totalPages) {
        setMotionDirection("next");
        setErrorMessage(null);
        setIsFetching(true);
        startTransition(() => {
          setSelectedPage(selectedPage + 1);
        });
      }
    },
    onSwipedRight: () => {
      if (selectedPage > READER_MIN_PAGE) {
        setMotionDirection("prev");
        setErrorMessage(null);
        setIsFetching(true);
        startTransition(() => {
          setSelectedPage(selectedPage - 1);
        });
      }
    },
  });

  const summaryLabel = pageData
    ? pageData.meta.frenchWordCoverage === 1
      ? null
      : `Couverture mot-à-mot française: ${Math.round(
          pageData.meta.frenchWordCoverage * 100,
        )}%`
    : null;

  const goToPage = (
    targetPage: number,
    options?: {
      verseKey?: string | null;
    },
  ) => {
    const nextPage = clampPage(targetPage, totalPages);
    const nextVerseKey = options?.verseKey ?? null;

    if (nextPage === selectedPage) {
      setPendingVerseKey(nextVerseKey);

      if (!nextVerseKey) {
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
      }

      return;
    }

    setMotionDirection(nextPage > selectedPage ? "next" : "prev");
    setErrorMessage(null);
    setIsFetching(true);
    setPendingVerseKey(nextVerseKey);
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
    startTransition(() => {
      setSelectedPage(nextPage);
    });
  };

  return (
    <main className="min-h-screen pb-10">
      <ReaderToolbar
        page={selectedPage}
        totalPages={totalPages}
        displayMode={displayMode}
        canGoPrevious={selectedPage > READER_MIN_PAGE}
        canGoNext={selectedPage < totalPages}
        canZoomOut={zoom.index > 0}
        canZoomIn={zoom.index < ZOOM_PRESETS.length - 1}
        isFetching={isFetching}
        isVisible={isToolbarVisible}
        navigationData={navigationData}
        currentVerseKey={currentVerseKey}
        onPrevious={() => goToPage(selectedPage - 1)}
        onNext={() => goToPage(selectedPage + 1)}
        onZoomOut={() => setZoomIndex((current) => clampZoomIndex(current - 1))}
        onZoomIn={() => setZoomIndex((current) => clampZoomIndex(current + 1))}
        onZoomReset={() => setZoomIndex(DEFAULT_ZOOM_INDEX)}
        onDisplayModeChange={setDisplayMode}
        onJumpToPage={(page) => goToPage(page)}
        onJumpToVerse={(verseKey) => {
          const targetPage = navigationData?.verseToPage[verseKey];

          if (!targetPage) {
            return;
          }

          goToPage(targetPage, { verseKey });
        }}
      />

      <div className="mushaf-reader-shell mx-auto mt-3 w-full max-w-[34rem] px-3 sm:px-4">
        {errorMessage ? (
          <div className="mb-4 rounded-[1.4rem] border border-danger/20 bg-[#fff7f5] px-4 py-4 text-danger shadow-sm">
            <p className="font-display text-2xl font-semibold">
              Impossible de charger la page {selectedPage}
            </p>
            <p className="mt-1 text-sm leading-6 text-danger/85">{errorMessage}</p>
            <button
              type="button"
              onClick={() => {
                setErrorMessage(null);
                setIsFetching(true);
                setRetryTick((value) => value + 1);
              }}
              className="mt-3 rounded-full border border-danger/25 bg-white px-4 py-2 text-sm font-medium text-danger transition hover:bg-danger hover:text-white"
            >
              Réessayer
            </button>
          </div>
        ) : null}

        {summaryLabel ? (
          <p className="mb-4 text-center text-sm text-ink-soft">{summaryLabel}</p>
        ) : null}

        <div {...handlers}>
          {pageData ? (
            <QuranPage
              pageData={pageData}
              displayMode={displayMode}
              zoom={zoom}
              isFetching={isFetching && visiblePage !== selectedPage}
              motionClass={motionClass}
              pageFontFamily={null}
              useQcfGlyphs={false}
            />
          ) : (
            <QuranPageSkeleton zoom={zoom} />
          )}
        </div>
      </div>
    </main>
  );
}
