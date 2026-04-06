"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { TAJWEED_LEGEND_ITEMS } from "@/lib/tajweed";
import type {
  QuranNavigationData,
  ReaderDisplayMode,
} from "@/lib/quran-types";

type ReaderToolbarProps = {
  page: number;
  totalPages: number;
  displayMode: ReaderDisplayMode;
  canGoPrevious: boolean;
  canGoNext: boolean;
  canZoomOut: boolean;
  canZoomIn: boolean;
  isFetching: boolean;
  isVisible: boolean;
  navigationData: QuranNavigationData | null;
  currentVerseKey: string | null;
  onPrevious: () => void;
  onNext: () => void;
  onZoomOut: () => void;
  onZoomIn: () => void;
  onZoomReset: () => void;
  onDisplayModeChange: (mode: ReaderDisplayMode) => void;
  onJumpToPage: (page: number) => void;
  onJumpToVerse: (verseKey: string) => void;
};

function ToolbarButton({
  children,
  disabled = false,
  onClick,
}: {
  children: ReactNode;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="reader-toolbar-button rounded-full border border-[rgba(166,132,76,0.14)] bg-[rgba(255,251,242,0.82)] px-3.5 py-2 text-[0.8rem] font-medium text-foreground shadow-[0_8px_24px_rgba(92,68,34,0.08)] backdrop-blur-sm transition hover:-translate-y-px hover:border-accent/50 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
    >
      {children}
    </button>
  );
}

export function ReaderToolbar({
  page,
  totalPages,
  displayMode,
  canGoPrevious,
  canGoNext,
  canZoomOut,
  canZoomIn,
  isFetching,
  isVisible,
  navigationData,
  currentVerseKey,
  onPrevious,
  onNext,
  onZoomOut,
  onZoomIn,
  onZoomReset,
  onDisplayModeChange,
  onJumpToPage,
  onJumpToVerse,
}: ReaderToolbarProps) {
  const [hasMounted, setHasMounted] = useState(false);
  const [pageInput, setPageInput] = useState(page.toString());
  const [isPageInputOpen, setIsPageInputOpen] = useState(false);
  const [selectedSurahId, setSelectedSurahId] = useState(
    navigationData?.surahs[0]?.id ?? 1,
  );
  const [selectedVerseNumber, setSelectedVerseNumber] = useState(1);
  const [isTajweedLegendOpen, setIsTajweedLegendOpen] = useState(false);
  const pageInputRef = useRef<HTMLInputElement | null>(null);

  const currentVerseParts = currentVerseKey?.split(":") ?? [];
  const currentSurahId = Number.parseInt(currentVerseParts[0] ?? "", 10);
  const currentVerseNumber = Number.parseInt(currentVerseParts[1] ?? "", 10);

  const activeSurah =
    navigationData?.surahs.find((surah) => surah.id === selectedSurahId) ?? null;

  useEffect(() => {
    setHasMounted(true);
  }, []);

  useEffect(() => {
    setPageInput(page.toString());
  }, [page]);

  useEffect(() => {
    if (!isPageInputOpen) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      pageInputRef.current?.focus();
      pageInputRef.current?.select();
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [isPageInputOpen]);

  useEffect(() => {
    if (!navigationData?.surahs.length) {
      return;
    }

    if (!navigationData.surahs.some((surah) => surah.id === selectedSurahId)) {
      setSelectedSurahId(navigationData.surahs[0].id);
    }
  }, [navigationData, selectedSurahId]);

  useEffect(() => {
    if (!activeSurah) {
      return;
    }

    setSelectedVerseNumber((current) =>
      Math.min(Math.max(current, 1), activeSurah.versesCount),
    );
  }, [activeSurah]);

  useEffect(() => {
    if (!Number.isInteger(currentSurahId) || !Number.isInteger(currentVerseNumber)) {
      return;
    }

    setSelectedSurahId(currentSurahId);
    setSelectedVerseNumber(currentVerseNumber);
  }, [currentSurahId, currentVerseNumber]);

  const handlePageSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextPage = Number.parseInt(pageInput, 10);

    if (Number.isInteger(nextPage)) {
      onJumpToPage(nextPage);
    }

    setIsPageInputOpen(false);
  };

  const handlePageButtonClick = () => {
    if (!hasMounted) {
      return;
    }

    setIsPageInputOpen(true);
  };

  return (
    <div className="pointer-events-none sticky top-0 z-20 mx-auto w-full max-w-[34rem] px-3 pt-3 sm:px-4">
      <div
        className={`reader-toolbar-shell rounded-[1.25rem] px-3.5 py-3 backdrop-blur-md transition-all duration-300 ease-out ${
          isVisible
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-5 opacity-0"
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          {hasMounted && isPageInputOpen ? (
            <form
              onSubmit={handlePageSubmit}
              className="reader-toolbar-badge flex items-center gap-2 rounded-full border border-[rgba(166,132,76,0.14)] bg-[rgba(255,251,242,0.76)] px-3 py-1.5 text-[0.68rem] uppercase tracking-[0.18em] text-ink-soft shadow-[inset_0_1px_0_rgba(255,255,255,0.72)]"
            >
              <span>Page</span>
              <input
                ref={pageInputRef}
                type="number"
                min={1}
                max={totalPages}
                inputMode="numeric"
                value={pageInput}
                onChange={(event) => setPageInput(event.target.value)}
                onBlur={() => setIsPageInputOpen(false)}
                className="w-16 border-none bg-transparent text-center text-sm font-semibold text-foreground outline-none"
              />
              <span>/ {totalPages}</span>
            </form>
          ) : (
            <button
              type="button"
              onClick={handlePageButtonClick}
              className="reader-toolbar-badge rounded-full border border-[rgba(166,132,76,0.14)] bg-[rgba(255,251,242,0.76)] px-3 py-1.5 text-[0.68rem] uppercase tracking-[0.2em] text-ink-soft shadow-[inset_0_1px_0_rgba(255,255,255,0.72)] transition hover:border-accent/45 hover:text-accent"
            >
              Page {page}/{totalPages}
            </button>
          )}
          <div className="text-right">
            <p className="font-display text-[1.1rem] font-semibold leading-none text-[rgba(84,60,31,0.96)]">
              Mushaf mot à mot
            </p>
            <p className="mt-1 text-[0.64rem] uppercase tracking-[0.22em] text-ink-soft/75">
              Lecture mobile
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2.5">
          <div className="reader-mode-switch inline-flex items-center gap-1 rounded-full p-1">
            <button
              type="button"
              onClick={() => onDisplayModeChange("classic")}
              className={`reader-mode-switch__button ${
                displayMode === "classic" ? "reader-mode-switch__button--active" : ""
              }`}
            >
              <span aria-hidden="true" className="reader-mode-switch__icon">
                •
              </span>
              Coran classique
            </button>
            <button
              type="button"
              onClick={() => onDisplayModeChange("guided")}
              className={`reader-mode-switch__button ${
                displayMode === "guided" ? "reader-mode-switch__button--active" : ""
              }`}
            >
              <span aria-hidden="true" className="reader-mode-switch__icon">
                ✦
              </span>
              Lecture guidée
            </button>
          </div>

          <ToolbarButton disabled={!canGoPrevious} onClick={onPrevious}>
            Préc.
          </ToolbarButton>
          <ToolbarButton disabled={!canGoNext} onClick={onNext}>
            Suiv.
          </ToolbarButton>

          <div className="ml-auto flex items-center gap-2">
            <ToolbarButton disabled={!canZoomOut} onClick={onZoomOut}>
              A-
            </ToolbarButton>
            <ToolbarButton onClick={onZoomReset}>Reset</ToolbarButton>
            <ToolbarButton disabled={!canZoomIn} onClick={onZoomIn}>
              A+
            </ToolbarButton>
          </div>
        </div>

        <div className="mt-3 grid gap-2.5">
          {navigationData?.surahs.length ? (
            <div className="grid grid-cols-[minmax(0,1fr)_5.5rem] items-center gap-2">
              <select
                value={selectedSurahId}
                onChange={(event) => {
                  const nextSurahId = Number(event.target.value);

                  setSelectedSurahId(nextSurahId);
                  setSelectedVerseNumber(1);
                  onJumpToVerse(`${nextSurahId}:1`);
                }}
                className="reader-toolbar-field min-w-0 rounded-full border border-[rgba(166,132,76,0.14)] bg-[rgba(255,251,242,0.82)] px-3 py-2 text-sm text-foreground shadow-[0_8px_24px_rgba(92,68,34,0.05)] outline-none transition focus:border-accent/55"
              >
                {navigationData.surahs.map((surah) => (
                  <option key={surah.id} value={surah.id}>
                    {surah.id}. {surah.nameSimple}
                    {surah.translatedName ? ` - ${surah.translatedName}` : ""}
                  </option>
                ))}
              </select>

              <select
                value={selectedVerseNumber}
                onChange={(event) => {
                  const nextVerseNumber = Number(event.target.value);

                  setSelectedVerseNumber(nextVerseNumber);

                  if (!activeSurah) {
                    return;
                  }

                  onJumpToVerse(`${activeSurah.id}:${nextVerseNumber}`);
                }}
                className="reader-toolbar-field min-w-0 rounded-full border border-[rgba(166,132,76,0.14)] bg-[rgba(255,251,242,0.82)] px-3 py-2 text-sm text-foreground shadow-[0_8px_24px_rgba(92,68,34,0.05)] outline-none transition focus:border-accent/55"
              >
                {Array.from({ length: activeSurah?.versesCount ?? 0 }, (_, index) => (
                  <option key={index + 1} value={index + 1}>
                    {index + 1}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>

        <div className="mt-3">
          <button
            type="button"
            onClick={() => setIsTajweedLegendOpen((current) => !current)}
            className="reader-toolbar-button rounded-full border border-[rgba(166,132,76,0.14)] bg-[rgba(255,251,242,0.72)] px-3 py-2 text-[0.8rem] font-medium text-foreground shadow-[0_8px_24px_rgba(92,68,34,0.05)] transition hover:border-accent/55 hover:text-accent"
          >
            {isTajweedLegendOpen
              ? "Masquer la légende tajweed"
              : "Afficher la légende tajweed"}
          </button>

          {isTajweedLegendOpen ? (
            <div className="mt-3 rounded-[1.1rem] border border-[rgba(166,132,76,0.12)] bg-[rgba(255,250,241,0.7)] px-3 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
              <p className="text-[0.64rem] uppercase tracking-[0.24em] text-ink-soft/75">
                Code couleur tajweed
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {TAJWEED_LEGEND_ITEMS.map((item) => (
                  <div
                    key={item.id}
                    className="inline-flex items-center gap-2 rounded-full border border-[rgba(166,132,76,0.12)] bg-[rgba(255,253,250,0.9)] px-2.5 py-1.5 text-[0.72rem] text-foreground shadow-[0_6px_18px_rgba(92,68,34,0.04)]"
                  >
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-full border border-black/10"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-medium">{item.label}</span>
                    <span className="text-ink-soft/80">{item.description}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {isFetching ? (
          <p className="mt-2 text-[0.68rem] uppercase tracking-[0.18em] text-ink-soft/65">
            Chargement
          </p>
        ) : null}
      </div>
    </div>
  );
}
