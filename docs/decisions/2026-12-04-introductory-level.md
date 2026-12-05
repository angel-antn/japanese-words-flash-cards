# Introductory level: kanji deck, theory and no repeats across kanji decks

- **Date:** 2026-12-04
- **Status:** active

## Context
The course has a level before level 1, "Introductorio" (`Introductorio_pdf.pdf`, seven classes plus the exam). Its slides teach ten kanji, each with a list of words built from it, which is what the user had in mind when asking for "the words that derive from a kanji". Adding it would repeat kanji and words already in "Kanji nivel 1".

## Decision

**Kanji introductorio** (`kanji-intro`, gist `ca614b8961b0c39a6f358f6be578672b`), listed before level 1 in the manifest.

- Ten kanji, one category each: 日 月 木 山 川 田 人 口 車 門. 68 cards.
- Every word of the slides is included. Each kanji also has itself as a word (日 ひ, 月 つき…), and a few common words were kept from the old level 1 deck where that kanji used to live (毎日, 何日, 富士山, 田んぼ, 田中, 日本人, 電車, 自転車, 月曜日).
- **Readings and meanings were corrected where the slides are wrong or loose**: 小川 is おがわ (not こがわ); 人通り is ひとどおり, "tránsito de gente" (not "paso peatonal"); 田園 is "campo, zona rural" (not "provincia"); 口止め is "imponer silencio"; 人並 is written 人並み.
- Surnames are written as in the slides, without さん, and marked "(apellido)".

**No repeats across the kanji decks.** There are now three: introductorio, nivel 1 and verbos. "Kanji nivel 1" went from 95 to 66 cards and from 40 to 33 kanji:

- The seven kanji now taught in the introductory deck left with all their cards: 日 山 川 田 人 車 門.
- Three words that are also in the introductory deck were removed: 日本, 山下さん, 木下さん.
- Six verbs that are also in "Kanji de verbos" were removed: 行きます, 来ます, 食べます, 話します, 勉強します, 生まれます.
- Ids of the remaining cards did not change, so progress on them is kept. Nine kanji are left with a single card (生 本 行 下 食 勉 強 東 京).

**Teoría introductorio** (`intro`, gist `85d28f48de82e06a4a36a5b9c12d03fb`), listed before level 1 in the theory index.

- 15 topics and 330 questions, 22 per topic, in the same format as level 1. Topic ids, in order: `sentence-order`, `greetings-and-introductions`, `honorifics`, `writing-systems`, `pronouns`, `desu-and-wa`, `questions-with-ka`, `demonstratives`, `numbers`, `mo-nationality-age`, `possession-no`, `family`, `classroom-phrases-and-names`, `masu-verbs-and-wo`, `kanji-basics`.
- **A topic only uses grammar taught in it or earlier.** The learner is a beginner, so for example there are no verbs other than です before `masu-verbs-and-wo`, and the particles に, で, と and へ are left to level 1.
- **Kana, not rōmaji.** The slides write most Japanese in rōmaji; the content is in kana and the app draws the rōmaji above it.
- **`allowKanji`.** The topic `kanji-basics` is about kanji, so it carries `"allowKanji": true` and may show kanji (only 日 月 木 山 川 田 人 口 車 門 水 心 手, always with the reading next to them). Every other topic stays kana only. `scripts/validate-theory.mjs` reads the flag.
- Standard grammar is taught where the slides differ: じゅっさい (the slides say "juusai"), は with どれ and どの instead of が, which is not taught at this level.

As with level 1, the questions were drafted by five parallel agents from one brief and all pass the validator. The fill answers and the tables of the riskiest topics (numbers, ages, です, ます forms, katakana names, kanji readings) were read by hand; the rest was not reviewed line by line.

Both additions were made with gists only. The code changes in this pass are the `allowKanji` flag in the validator and the app's description texts.

## Why
- A word should be studied in one deck only; otherwise the same card comes back in two places with separate progress.
- The introductory deck owns a kanji once the course teaches it there, so level 1 only keeps what is new at that level.
- The slides' mistakes were fixed instead of copied because the deck is for learning the words; the list of fixes is above so they can be checked against the course.

## Changes after testing it as a beginner would use it

The level was driven by hand in the browser. It worked, and four things were changed because the learner of this level cannot read kana yet and may not have a Japanese keyboard:

- **Rōmaji in the exercises.** Prompts, options, tiles, feedback and the review list show rōmaji above the kana, with a "Rōmaji" switch in the quiz header. It is the same preference as on the reading page (`src/lib/useRomaji.ts`). This reverses the earlier choice of leaving the quiz without rōmaji.
- **Answers can be typed in rōmaji.** Fill-in answers and the Escribir mode of the decks accept kana or rōmaji (`matchesAnswer` in `src/lib/kana.ts`). A particle may be typed as it sounds or letter by letter: `wa` or `ha` for は, `o` or `wo` for を. Long vowels must be typed as written in kana (`ohayou`, not `ohayo`).
- **Kanji categories are the kanji alone** (`日`, not `日 (día, sol)`), in both `kanji-intro` and `kanji-1`. The category is shown above the card during a session, so the meaning in its name gave the answer away. The meaning moved into the category note, next to the readings, which is only shown on hover or tap.
- **The home refreshes every deck.** Its counts come from each deck's words, which were only fetched when a deck was opened, so a new deck showed no count and an edited one an old count.

Rōmaji also got better at particles: a double particle stays together (いしゃでは → isha dewa), and the copula is set apart even with nothing before it (ではありません → dewa arimasen).

Known limits, left as they are:

- A lone は in running text is always read as the particle, so in the page about the kana table ("la fila de は") its rōmaji says "wa".
- In Escribir on a kanji deck, a right answer moves on without showing the meaning.
