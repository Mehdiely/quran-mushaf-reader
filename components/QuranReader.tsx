"use client";

import { useEffect, useRef, useState } from "react";
import { useSwipeable } from "react-swipeable";
import { QuranPage, QuranPageSkeleton } from "@/components/QuranPage";
import { Chevron, ReaderToolbar } from "@/components/ReaderToolbar";
import type { NormalizedPage, QuranNavigationData } from "@/lib/quran-types";
import {
  READER_DEFAULT_PAGE,
  READER_MAX_PAGE,
  READER_MIN_PAGE,
  READER_STORAGE_KEY,
} from "@/lib/reader-config";
import { hizbStarts } from "@/data/madani-1405.json";

type ReaderStorage = {
  page?: number;
  edition?: string;
  zoom?: number;
  hideFrench?: boolean;
};

type QuranReaderProps = {
  initialPageData: NormalizedPage | null;
  navigationData: QuranNavigationData | null;
};

const clampPage = (page: number, maxPage: number) =>
  Math.min(maxPage, Math.max(READER_MIN_PAGE, page));

const readStorage = (): ReaderStorage => {
  try {
    const rawValue = window.localStorage.getItem(READER_STORAGE_KEY);

    if (!rawValue) {
      return {};
    }

    return (JSON.parse(rawValue) as ReaderStorage | null) ?? {};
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

async function requestPage(page: number, signal: AbortSignal) {
  const response = await fetch(`/api/pages/${page}`, {
    signal,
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
  const totalPages = Math.min(navigationData?.totalPages ?? 604, READER_MAX_PAGE);
  const [page, setPage] = useState(initialPageData?.page ?? READER_DEFAULT_PAGE);
  const [loaded, setLoaded] = useState(initialPageData);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const [ready, setReady] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [hideFrench, setHideFrench] = useState(false);
  const [target, setTarget] = useState<string | null>(null);
  const jumpPosition = useRef<{ key: string; top: number } | null>(null);
  const [visibleVerse, setVisibleVerse] = useState<string | null>(null);
  const data = loaded?.page === page ? loaded : null;
  const currentVerse = visibleVerse ?? data?.verses[0]?.verseKey ?? null;
  const [chapterId, verse] = (currentVerse ?? "1:1").split(":").map(Number);
  const verseIndex = (navigationData?.surahs ?? [])
    .filter((chapter) => chapter.id < chapterId)
    .reduce((n, chapter) => n + chapter.versesCount, verse);
  const hizb = hizbStarts.filter((start) => start <= verseIndex).length;

  useEffect(() => {
    const saved = readStorage();
    const frame = requestAnimationFrame(() => {
      if (saved.page && Number.isInteger(saved.page)) {
        const migrated = saved.edition === "1405" ? saved.page : navigationData?.legacyPages?.[saved.page - 1];
        setPage(clampPage(migrated ?? saved.page, totalPages));
        if (saved.edition !== "1405" && migrated && navigationData) {
          const index = saved.page - 1;
          const part = index - navigationData.legacyPages.indexOf(migrated);
          const starts = navigationData.surahs.filter((s) => s.startPage === migrated);
          const offset = navigationData.legacyPages.lastIndexOf(migrated)
            - navigationData.legacyPages.indexOf(migrated) + 1 - starts.length;
          const chapter = starts[part - offset];
          if (part > 0 && chapter) setTarget(`${chapter.id}:1`);
        }
      }
      if (typeof saved.zoom === "number" && saved.zoom >= 85 && saved.zoom <= 175) {
        setZoom(saved.zoom);
      }
      setHideFrench(saved.hideFrench === true);
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, [navigationData, totalPages]);

  useEffect(() => {
    if (ready && data) writeStorage({ page, edition: "1405", zoom, hideFrench });
  }, [ready, page, data, zoom, hideFrench]);

  useEffect(() => {
    if (data || !ready) return;
    const controller = new AbortController();
    requestPage(page, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setLoaded(result);
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted) {
          setError(reason instanceof Error ? reason.message : "Page indisponible.");
        }
      });
    return () => controller.abort();
  }, [page, data, ready, retry]);

  useEffect(() => {
    if (!data) return;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>(".mushaf-word[data-verse-key]"));
    let frame = 0;
    function update() {
      // En bas de page, le navigateur ne peut pas toujours aligner le verset
      // sur le haut. Garder la cible tant que le lecteur n'a pas défilé.
      const jump = jumpPosition.current;
      if (jump && Math.abs(window.scrollY - jump.top) <= 1) {
        setVisibleVerse(jump.key);
        frame = 0;
        return;
      }
      jumpPosition.current = null;
      const first = nodes.find((node) => node.getBoundingClientRect().bottom > 90);
      setVisibleVerse(first?.dataset.verseKey ?? nodes.at(-1)?.dataset.verseKey ?? null);
      frame = 0;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [data, zoom]);

  useEffect(() => {
    if (!data || !target) return;
    const frame = requestAnimationFrame(() => {
      const word = document.querySelector<HTMLElement>(`.mushaf-word[data-verse-key="${target}"]`);
      if (word) {
        const [chapter, number] = target.split(":");
        const heading = document.querySelector<HTMLElement>(`[data-chapter="${chapter}"]`);
        const first = target === data.verses[0].verseKey;
        if (!first) {
          const anchor = number === "1" && heading ? heading : word;
          anchor.scrollIntoView({ block: "start", inline: "nearest", behavior: "instant" });
        }
        word.focus({ preventScroll: true });
        document.querySelectorAll<HTMLElement>(`[data-verse-key="${target}"]`).forEach((node) => {
          node.animate(
            [{ backgroundColor: "var(--reader-hint)" }, { backgroundColor: "transparent" }],
            { duration: 2200, easing: "ease-in" },
          );
        });
        jumpPosition.current = { key: target, top: window.scrollY };
        setVisibleVerse(target);
      }
      setTarget(null);
    });
    return () => cancelAnimationFrame(frame);
  }, [data, target]);

  function goTo(next: number, verseKey: string | null = null) {
    if (next < READER_MIN_PAGE || next > totalPages) return;
    setError(null);
    jumpPosition.current = null;
    setVisibleVerse(null);
    setTarget(verseKey);
    setPage(next);
    window.scrollTo({ top: 0, behavior: "instant" });
    document.querySelector(".sheet-scroll")?.scrollTo({ left: 0, behavior: "instant" });
  }

  const handlers = useSwipeable({
    delta: 45,
    onSwipedLeft: () => { if (zoom <= 100) goTo(page + 1); },
    onSwipedRight: () => { if (zoom <= 100) goTo(page - 1); },
  });

  return (
    <main className="reading-view">
      <ReaderToolbar
        page={page}
        totalPages={totalPages}
        navigationData={navigationData}
        currentVerseKey={currentVerse}
        hizb={hizb}
        zoom={zoom / 100}
        onZoom={setZoom}
        hideFrench={hideFrench}
        onHideFrench={setHideFrench}
        onJumpToPage={goTo}
        onJumpToVerse={(key) => {
          const destination = navigationData?.verseToPage[key];
          if (destination) goTo(destination, key);
        }}
      />
      <div className="reader-stage">
        <div {...handlers} className="reader-leaf">
          {error ? (
            <div className="reading-error" role="alert">
              <h2>Impossible de charger la page {page}</h2>
              <p>{error}</p>
              <button onClick={() => { setError(null); setRetry(retry + 1); }}>Réessayer</button>
            </div>
          ) : data ? (
            <QuranPage
              key={page}
              pageData={data}
              surahs={navigationData?.surahs ?? []}
              zoom={zoom / 100}
              hideFrench={hideFrench}
            />
          ) : <QuranPageSkeleton />}
        </div>
        <nav className="page-turn" aria-label="Pagination">
          <button type="button" aria-label="Page précédente" disabled={page <= READER_MIN_PAGE} onClick={() => goTo(page - 1)}>
            <Chevron direction="left" />
          </button>
          <span aria-live="polite">Page {page} <span>/ {totalPages}</span></span>
          <button type="button" aria-label="Page suivante" disabled={page >= totalPages} onClick={() => goTo(page + 1)}>
            <Chevron direction="right" />
          </button>
        </nav>
      </div>
    </main>
  );
}
