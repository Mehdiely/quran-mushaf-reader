import assert from "node:assert/strict";
import { readLocalNavigationData, readLocalSourcePage } from "../lib/quran-local.ts";
import { madaniPage } from "../lib/reader-pages.ts";
import { BASMALA, TAJWEED_LEGEND_ITEMS, tajweedSegments } from "../lib/tajweed.ts";

assert.equal(BASMALA.map((part) => part.text).join(""), "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ");
const tones = new Set<string>();
const navigation = await readLocalNavigationData();
assert.ok(navigation);
assert.equal(navigation.totalPages, 604);
assert.equal(navigation.legacyPages.length, 662);
assert.equal(navigation.legacyPages.at(-1), 604);
const verseKeys = navigation.surahs.flatMap(({ id, versesCount }) =>
  Array.from({ length: versesCount }, (_, index) => `${id}:${index + 1}`),
);
let rows = 0;
let position = 1;
let verse = 0;
let translated = 0;
const headers: number[] = [];
const basmalas: number[] = [];
for (let page = 1; page <= 604; page++) {
  const source = await readLocalSourcePage(page);
  assert.ok(source);
  const result = madaniPage(source);
  assert.equal(result.page, page);
  assert.equal(result.lines.length, page <= 2 ? 8 : 15);
  for (const [index, line] of result.lines.entries()) {
    rows++;
    assert.equal(line.lineNumber, index + 1);
    if (line.type === "surah_name") {
      assert.ok(line.surahNumber);
      headers.push(line.surahNumber);
    }
    if (line.type === "basmallah") basmalas.push(headers.at(-1)!);
    for (const word of line.words) {
      assert.equal(word.verseKey, verseKeys[verse]);
      assert.equal(word.position, position++);
      assert.equal(word.lineNumber, index + 1);
      assert.equal(word.pageNumber, page);
      assert.equal(navigation.verseToPage[word.verseKey], page);
      assert.ok(word.arabic);
      if (word.charType === "end") {
        verse++;
        position = 1;
      } else {
        assert.ok(word.translation, word.id);
        const parts = tajweedSegments(word.arabic, word.tajweedHtml);
        const text = parts.map((part) => part.text).join("");
        const original = word.tajweedHtml?.replace(/<[^>]+>/g, "") ?? word.arabic;
        // Le fragment de 32:3:3 contient « &gt; » : retour au mot arabe brut.
        assert.equal(text, word.id === "32:3:3:word" ? word.arabic : original, word.id);
        for (const part of parts) {
          if (part.tone) tones.add(part.tone);
        }
        if (word.id === "2:234:3:word") {
          assert.equal(parts.find((part) => part.tone === "ghunnah")?.text, "ن");
        }
        if (word.id === "2:235:8:word") {
          assert.equal(parts.find((part) => part.text.includes("خ"))?.tone, "tafkhim");
          assert.equal(parts.find((part) => part.text.includes("ط"))?.tone, "qalqalah");
        }
        if (word.id === "2:235:29:word") {
          assert.equal(parts.find((part) => part.text.includes("ق"))?.tone, "qalqalah");
        }
        translated++;
      }
    }
  }
  if (page === 38) {
    // Référence visuelle Madani 1405 : le marqueur 234 ouvre la ligne 4,
    // le marqueur 236 la ligne 12 (et non la fin de la ligne précédente).
    assert.deepEqual(result.lines.map((l) => l.words.at(-1)?.id.split(":").slice(1, 3).join(":")), [
      "234:7", "234:16", "234:25", "235:9", "235:17", "235:26", "235:34",
      "235:43", "236:6", "236:16", "236:25", "237:8", "237:18", "237:26", "237:36",
    ]);
  }
}
assert.equal(verse, 6236);
assert.equal(rows, 9046);
assert.equal(translated, 77429);
assert.deepEqual(tones, new Set(TAJWEED_LEGEND_ITEMS.map((item) => item.id)));
assert.equal(tajweedSegments("رَ", null)[0].tone, "tafkhim");
assert.equal(tajweedSegments("رِ", null)[0].tone, undefined);
assert.equal(tajweedSegments("فِرْعَوْنَ", null).some((part) => part.tone), false);
assert.deepEqual(headers, Array.from({ length: 114 }, (_, i) => i + 1));
assert.deepEqual(basmalas, headers.filter((s) => s !== 1 && s !== 9));
console.log(`604 pages Madani : ${rows} lignes, ${verse} versets, ${translated} traductions mot à mot.`);
