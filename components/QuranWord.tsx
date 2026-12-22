import type { NormalizedWord } from "@/lib/quran-types";
import { tajweedSegments, type TajweedSegment } from "@/lib/tajweed";

export function TajweedText({ segments }: { segments: TajweedSegment[] }) {
  return segments.map(({ text, tone }, index) =>
    tone ? (
      <span key={index} style={{ color: `var(--tajweed-${tone})` }}>{text}</span>
    ) : text,
  );
}

type QuranWordProps = {
  word: NormalizedWord;
  active: boolean;
  onSelect: (element: HTMLButtonElement) => void;
};

export function QuranWord({ word, active, onSelect }: QuranWordProps) {
  if (word.charType === "end") {
    return (
      <span className="verse-end" aria-label={`Fin du verset ${word.verseKey}`}>
        <span className="word-ink" lang="ar">
          <span className="verse-seal">{word.arabic}</span>
        </span>
      </span>
    );
  }

  return (
    <button
      type="button"
      className="mushaf-word"
      data-verse-key={word.verseKey}
      data-position={word.position}
      aria-expanded={active}
      aria-label={word.translation ? `${word.arabic} : ${word.translation}` : word.arabic}
      disabled={!word.translation}
      onClick={(event) => onSelect(event.currentTarget)}
    >
      <span lang="ar" className="word-ink mushaf-arabic">
        <TajweedText segments={tajweedSegments(word.arabic, word.tajweedHtml)} />
      </span>
      {word.translation && (
        <span className="word-gloss" dir="ltr">
          <span>{word.translation}</span>
        </span>
      )}
    </button>
  );
}
