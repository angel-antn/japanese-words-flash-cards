---
name: add-level
description: Add or update a JLPT level (N5, N4, N3…) of Japan Flashcards — uploads the level's word gist and registers/activates it in the manifest gist, with no code change or redeploy. Use it when the user wants to "add/activate a level", "upload the N4 words", "update the N5 words" or "register a new level" (also when asked in Spanish, e.g. "añadir un nivel", "subir las palabras de N4").
allowed-tools: Bash, Read, Edit, Write
---

# Add or update a level (Japan Flashcards)

The app loads its data **live from gists**: a *manifest* gist lists the levels, and each level points to a gist with all of its words (every word carries a `category`, which the app uses for the filter chips). A level with `url: ""` shows as a disabled "Próximamente".

## Prerequisites

1. Run from the project root.
2. `gh auth status` with the `gist` scope. If it is missing: `! gh auth login -s gist` and stop.
3. `MANIFEST_URL` is in `src/data/manifest.ts`; the manifest id is the `<ID>` in `.../<user>/<ID>/raw`.

## Step 1 — Level data

- **id**: `n5`, `n4`, `n3`.
- **words**: a JSON array. Save it to `scratchpad/<id>.json`.

```json
{ "id": 1, "word": "あかい", "kanji": "赤い", "meaning": "Rojo", "category": "colores" }
```
`id` is a number unique within the level, `word` is in kana, `kanji` is a string or `null`, `meaning` is not empty (in Spanish), `category` is lowercase (the app capitalizes it for display; a word with no category falls under `variados`).

## Step 2 — Validate (required, stop if it fails)

```bash
node --input-type=module -e '
import { readFileSync, writeFileSync } from "node:fs";
const p = process.argv[1]; const d = JSON.parse(readFileSync(p,"utf8"));
if(!Array.isArray(d)){ console.error("The root must be an array"); process.exit(1); }
const problems=[], seen=new Set(), out=[];
d.forEach((w,i)=>{
  const id=Number(w.id), word=(w.word??"").trim(), meaning=(w.meaning??"").trim();
  const kanji=typeof w.kanji==="string"?w.kanji.trim():"", category=(w.category??"").trim().toLowerCase();
  if(Number.isNaN(id)) problems.push(`#${i}: invalid id`); else if(seen.has(id)) problems.push(`duplicate id ${id}`); else seen.add(id);
  if(!word) problems.push(`${id}: missing word`); if(!meaning) problems.push(`${id}: missing meaning`); if(!category) problems.push(`${id}: missing category`);
  if(/[a-zA-Z가-힣]/.test(word)) problems.push(`${id}: latin characters in word "${word}"`);
  if(kanji && /[a-zA-Z가-힣]/.test(kanji)) problems.push(`${id}: latin characters in kanji "${kanji}"`);
  out.push({ id, word, kanji: kanji||null, meaning, category });
});
if(problems.length){ console.error("PROBLEMS:\n- "+problems.join("\n- ")); process.exit(1); }
writeFileSync(p, JSON.stringify(out,null,2)+"\n"); console.log("OK", out.length, "words");
' scratchpad/<id>.json
```

## Step 3 — Upload the word gist

- **New level**: `gh gist create scratchpad/<id>.json --public --filename <id>.json --desc "Japan Flashcards — <NAME>"`. It prints the page URL (`https://gist.github.com/<user>/<ID>`): use it as is for `url` (the app converts it to raw, so it always serves the latest version).
- **Existing level**: take its gist id from the `url` in the manifest and PATCH it:
  ```bash
  jq -n --arg fn "<id>.json" --rawfile c scratchpad/<id>.json '{files: {($fn): {content: $c}}}' | gh api -X PATCH gists/<GIST_ID> --input -
  ```
  Then finish: the manifest does not change.

## Step 4 — Register/activate in the manifest

```bash
M=<MANIFEST_ID>; MFILE=$(gh api gists/$M --jq '.files | keys[0]')
gh api gists/$M --jq ".files[\"$MFILE\"].content" > scratchpad/manifest.json
```
With node: if an entry with that `id` already exists (e.g. `n4` with `url: ""`), set its `url`; otherwise push `{ id, name, description, url }`. An entry may also carry `categoryNotes`, an object mapping a category (spelled exactly as in the words) to a short note in Spanish that the app shows as a tooltip; keep it when editing an entry. A kanji deck is a level with `kind: "kanji"`: its words have the reading in `word` and the written form in `kanji`, which must not be `null`. Its categories are the kanji alone (`日`); the meaning and the readings of each go in `categoryNotes` (`"日": "Día, sol · Kun: ひ, か · On: ニチ, ジツ"`). A word belongs to one kanji deck only. `glyph` is one Japanese character shown as the card's emblem on the home; give a new entry one. The same goes for `hideKanjiInQuestion`, a boolean that hides the kanji while the Japanese side is the question. Then:
```bash
jq -n --arg fn "$MFILE" --rawfile c scratchpad/manifest.json '{files: {($fn): {content: $c}}}' | gh api -X PATCH gists/$M --input -
```

## Step 5 — Verify

```bash
curl -s "$(grep -oE "https://[^'\"]+" src/data/manifest.ts)?$(date +%s)" | jq -c '[.[] | {id, url}]'
curl -s "<gist-url>/raw" | jq 'length'
```
Remind the user to reload the app. No rebuild or deploy is needed: the app skips GitHub's 5-minute cache, so the change shows on the next load.
