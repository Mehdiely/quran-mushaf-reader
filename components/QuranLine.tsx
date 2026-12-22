import { QuranWord } from "@/components/QuranWord";
import type { NormalizedLine, NormalizedWord } from "@/lib/quran-types";

type QuranLineProps = {
  line: NormalizedLine;
  activeId?: string;
  onSelect: (word: NormalizedWord, element: HTMLButtonElement) => void;
};

export function QuranLine({ line, activeId, onSelect }: QuranLineProps) {
  return (
    <div
      dir="rtl"
      className="mushaf-line"
      data-line-number={line.lineNumber}
      data-centered={line.centered || undefined}
    >
      {line.words.map((word) => (
        <QuranWord
          key={word.id}
          word={word}
          active={activeId === word.id}
          onSelect={(element) => onSelect(word, element)}
        />
      ))}
    </div>
  );
}
