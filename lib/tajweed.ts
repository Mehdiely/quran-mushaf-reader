export const TAJWEED_LEGEND_ITEMS = [
  { id: "madd-necessary", label: "Madd nécessaire", description: "6 temps" },
  { id: "madd-obligatory", label: "Madd obligatoire", description: "4 ou 5 temps" },
  { id: "madd-permissible", label: "Madd permis", description: "2, 4 ou 6 temps" },
  { id: "madd", label: "Madd naturel", description: "2 temps" },
  { id: "ghunnah", label: "Ghunnah", description: "nasalisation" },
  { id: "qalqalah", label: "Qalqalah", description: "rebond sonore" },
  { id: "tafkhim", label: "Tafkhim", description: "son emphatique" },
  { id: "silent", label: "Lettre muette", description: "non prononcée" },
] as const;

type Tone = (typeof TAJWEED_LEGEND_ITEMS)[number]["id"];
export type TajweedSegment = { text: string; tone?: Tone };

// La basmala hors verset n’a pas de balisage dans les pages Madani.
export const BASMALA: TajweedSegment[] = [
  { text: "بِسْمِ " },
  { text: "ا", tone: "silent" },
  { text: "للَّهِ " },
  { text: "ال", tone: "silent" },
  { text: "ر", tone: "tafkhim" },
  { text: "َّحْمَ" },
  { text: "ٰ", tone: "madd" },
  { text: "نِ " },
  { text: "ال", tone: "silent" },
  { text: "ر", tone: "tafkhim" },
  { text: "َّح" },
  { text: "ِي", tone: "madd-permissible" },
  { text: "مِ" },
];

const tones = new Map<string, Tone>([
  ["madda_necessary", "madd-necessary"],
  ["madda_obligatory", "madd-obligatory"],
  ["madda_obligatory_mottasel", "madd-obligatory"],
  ["madda_obligatory_monfasel", "madd-obligatory"],
  ["madda_permissible", "madd-permissible"],
  ["madda_normal", "madd"],
  ["ghunnah", "ghunnah"],
  ["qalaqah", "qalqalah"],
  ["qalqalah", "qalqalah"],
  ["tafkheem", "tafkhim"],
  ["tafkhim", "tafkhim"],
  ["ham_wasl", "silent"],
  ["laam_shamsiyah", "silent"],
  ["slnt", "silent"],
  ["silent", "silent"],
]);

const nasalRules = new Set([
  "ikhafa", "ikhfa", "ikhafa_shafawi", "ikhfa_shafawi",
  "idgham_ghunnah", "idgham_shafawi", "iqlab",
]);

// Le balisage local ne donne pas le tafkhim. Pour le ra en lecture liée,
// distinguer la voyelle portée du soukoun précédé d’une kasra.
function heavyRa(text: string, index: number) {
  const following = text.slice(index + 1);
  if (/^ّ?[ًٌَُٰ]/u.test(following)) return true;
  if (!/^[ْۡ]/u.test(following)) return false;
  return /[َُٱ]/u.test(text[index - 1]) ||
    (text[index - 1] === "ِ" && /^[ْۡ][خصضغطقظ]َ/u.test(following));
}

// Les balises de Quran.com peuvent être imbriquées ou couvrir deux lettres
// (ex. نك). On garde les indices du texte, sans injecter de HTML dans la page.
export function tajweedSegments(arabic: string, html: string | null): TajweedSegment[] {
  const rules: string[] = [];
  const stack: string[] = [];
  const text = html?.replace(
    /<span class="tajweed-rule tajweed-([\w-]+)">|<\/span>|[^<]+/g,
    (part, rule) => {
      if (part === "</span>") stack.pop();
      else if (rule) {
        // Le petit alif hérite du type de madd qui l’entoure.
        stack.push(rule === "custom-alef-maksora" ? stack.at(-1) ?? "" : rule);
      } else {
        const current = stack.at(-1) ?? "";
        for (let i = 0; i < part.length; i++) rules.push(current);
        return part;
      }
      return "";
    },
  ) ?? arabic;
  // Un fragment mal formé (ex. 32:3) ne doit pas introduire de signe dans le texte.
  if (!text || stack.length || /[<>&]/.test(text)) return [{ text: arabic }];

  const result: TajweedSegment[] = [];
  for (let i = 0; i < text.length; i++) {
    const letter = text[i];
    const rule = rules[i];
    let tone = tones.get(rule);
    if (!tone && (/[خصضغطقظ]/u.test(letter) || (letter === "ر" && heavyRa(text, i)))) {
      tone = "tafkhim";
    }
    const nasalLetter = /[نم]/u.test(letter) && !/[ًٌٍَُِ]/u.test(text[i + 1]);
    if (nasalRules.has(rule) && (nasalLetter || /[ًٌٍۭۢ]/u.test(letter))) tone = "ghunnah";
    if (rule === "idgham_wo_ghunnah" && nasalLetter && letter === "ن") tone = "silent";

    const previous = result.at(-1);
    if (previous && previous.tone === tone) previous.text += letter;
    else result.push({ text: letter, tone });
  }
  return result;
}
