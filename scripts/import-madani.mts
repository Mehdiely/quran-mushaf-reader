// Export des seules limites de lignes (QUL, KFGQPC V1, ressource 15).
// Usage : node scripts/import-madani.mts qpc-v1-15-lines.db hizbs.json
import { DatabaseSync } from "node:sqlite";
import { readFile, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";

const db = new DatabaseSync(process.argv[2], { readOnly: true });
const { hizbs } = JSON.parse(await readFile(process.argv[3], "utf8")) as {
  hizbs: { hizb_number: number; first_verse_id: number }[];
};
assert.equal(hizbs.length, 60);
const rows = db.prepare("SELECT * FROM pages ORDER BY page_number, line_number").all();
const pages: (string | number)[][] = [];
let cursor = 1;
for (const row of rows) {
  const page = pages[Number(row.page_number) - 1] ??= [];
  assert.equal(page.length + 1, row.line_number);
  if (row.line_type === "ayah") {
    assert.equal(row.first_word_id, cursor);
    const count = Number(row.last_word_id) - cursor + 1;
    assert.ok(count > 0);
    page.push(row.is_centered ? -count : count);
    cursor += count;
  } else if (row.line_type === "surah_name") {
    page.push("s" + row.surah_number);
  } else {
    assert.equal(row.line_type, "basmallah");
    page.push("b");
  }
}
db.close();
assert.equal(cursor - 1, 83668);
assert.equal(pages.length, 604);
pages.forEach((rows, i) => assert.equal(rows.length, i < 2 ? 8 : 15));
const hizbStarts = hizbs.map(({ first_verse_id }) => first_verse_id);
await writeFile("data/madani-1405.json", JSON.stringify({ pages, hizbStarts }) + "\n");
