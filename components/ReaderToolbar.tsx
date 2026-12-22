"use client";

import { useRef, useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TAJWEED_LEGEND_ITEMS } from "@/lib/tajweed";
import type { QuranNavigationData } from "@/lib/quran-types";

type ReaderToolbarProps = {
  page: number;
  totalPages: number;
  navigationData: QuranNavigationData | null;
  currentVerseKey: string | null;
  hizb: number;
  zoom: number;
  hideFrench: boolean;
  onZoom: (value: number) => void;
  onHideFrench: (hide: boolean) => void;
  onJumpToPage: (page: number) => void;
  onJumpToVerse: (verseKey: string) => void;
};

export function BookIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 36 36" width="36" height="36" strokeWidth="1.55" stroke="currentColor" fill="none" strokeLinejoin="round" strokeLinecap="round">
      <path d="M18 29C15 25 11 23 5 23V7c5 0 9 2 13 6 4-4 8-6 13-6v16c-6 0-10 2-13 6Zm0-16v16"/>
      <path d="M2 11v16c5 0 11 .5 16 4 5-3.5 11-4 16-4V11M18 2l1.2 3.2L22 6.5 19.2 8 18 11l-1.2-3L14 6.5l2.8-1.3Z"/>
    </svg>
  );
}

export function Chevron({ direction }: { direction: "left" | "right" | "down" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={direction === "left" ? "M15 5l-7 7 7 7" : direction === "right" ? "M9 5l7 7-7 7" : "M6 9l6 6 6-6"} />
    </svg>
  );
}

export function ReaderToolbar({
  page, totalPages, navigationData, currentVerseKey, hizb,
  zoom, onZoom, onJumpToPage, onJumpToVerse, hideFrench, onHideFrench,
}: ReaderToolbarProps) {
  const panel = useRef<HTMLDialogElement>(null);
  const [settings, setSettings] = useState(false);
  const [chapterId, verse] = (currentVerseKey ?? "1:1").split(":").map(Number);
  const chapters = navigationData?.surahs ?? [];
  const chapter = chapters.find((item) => item.id === chapterId);

  function open(showSettings: boolean) {
    setSettings(showSettings);
    panel.current?.showModal();
  }

  return (
    <header className="reading-header">
      <div className="reading-header__inner">
        <button type="button" className="book-brand" onClick={() => open(false)} aria-label="Ouvrir la navigation">
          <BookIcon />
          <span>Mushaf <em>mot à mot</em></span>
        </button>
        <button type="button" className="reading-location" onClick={() => open(false)} aria-label="Choisir la page, la sourate ou le verset">
          <span>
            <strong>{chapter?.nameSimple ?? "Mushaf"}</strong>
            <small>Page {page} <i /> Juz {Math.ceil(hizb / 2)} <i /> Hizb {hizb}</small>
          </span>
          <Chevron direction="down" />
        </button>
        <div className="reading-actions">
          <button
            type="button"
            className="french-toggle"
            role="switch"
            aria-checked={!hideFrench}
            aria-label="Traduction française sous les mots"
            title={hideFrench ? "Afficher la traduction" : "Masquer la traduction"}
            onClick={() => onHideFrench(!hideFrench)}
          >
            <span className="french-toggle__short">FR</span>
            <span className="french-toggle__long">Traduction</span>
            <span className="french-toggle__track" aria-hidden="true" />
          </button>
          <ThemeToggle />
          <button type="button" className="reading-settings" onClick={() => open(true)} aria-label="Réglages de lecture">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.65">
              <path d="M3 7h3m5 0h10M3 17h10m5 0h3" />
              <circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>
            </svg>
            <span>Réglages</span>
          </button>
        </div>
      </div>
      <dialog ref={panel} className="reader-dialog" aria-labelledby="reader-dialog-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) panel.current?.close();
        }}
      >
        <div className="dialog-content">
          <div className="dialog-head">
            <h2 id="reader-dialog-title">{settings ? "Réglages de lecture" : "Aller à"}</h2>
            <button type="button" aria-label="Fermer" onClick={() => panel.current?.close()}>×</button>
          </div>
          {settings ? (
            <>
              <div className="setting-label">
                <label htmlFor="reading-zoom">Zoom de la page · {Math.round(zoom * 100)} %</label>
                <button type="button" onClick={() => onZoom(100)}>Réinitialiser</button>
              </div>
              <input id="reading-zoom" type="range" min="85" max="175" step="5" value={Math.round(zoom * 100)} onChange={(e) => onZoom(e.target.valueAsNumber)} />
              <p>Au-delà de 100 %, fais glisser la feuille pour lire toute la ligne.</p>
              <p>Touche un mot pour lire sa traduction en entier.</p>
              <details>
                <summary>Couleurs du tajweed</summary>
                {TAJWEED_LEGEND_ITEMS.map((item) => (
                  <div className="legend-item" key={item.id}>
                    <i style={{ backgroundColor: `var(--tajweed-${item.id})` }} />
                    {item.label} <span>{item.description}</span>
                  </div>
                ))}
              </details>
            </>
          ) : (
            <>
              <form className="page-form" onSubmit={(event) => {
                event.preventDefault();
                const target = Number(new FormData(event.currentTarget).get("page"));
                panel.current?.close();
                onJumpToPage(target);
              }}>
                <label htmlFor="page-number">Page</label>
                <input key={page} id="page-number" name="page" type="number" inputMode="numeric" min={1} max={totalPages} defaultValue={page} onFocus={(event) => event.target.select()} required />
                <span>/ {totalPages}</span>
                <button type="submit">Aller</button>
              </form>
              {chapter && (
                <div className="verse-form">
                  <label>Sourate
                    <select value={chapter.id} onChange={(event) => {
                      panel.current?.close();
                      onJumpToVerse(event.target.value + ":1");
                    }}>
                      {chapters.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.id}. {item.nameSimple}{item.translatedName && " · " + item.translatedName}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>Verset
                    <select value={verse} onChange={(event) => {
                      panel.current?.close();
                      onJumpToVerse(chapter.id + ":" + event.target.value);
                    }}>
                      {Array.from({ length: chapter.versesCount }, (_, i) => <option key={i}>{i + 1}</option>)}
                    </select>
                  </label>
                </div>
              )}
              <p>Mushaf Madani 1405 · {totalPages} pages</p>
            </>
          )}
        </div>
      </dialog>
    </header>
  );
}
