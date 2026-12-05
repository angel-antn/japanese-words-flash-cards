# Kanji section as decks of kind "kanji"

- **Date:** 2026-12-04
- **Status:** active; the card counts of level 1 were superseded by [the introductory level](2026-12-04-introductory-level.md), which moved seven kanji out of this deck

## Context
A section to review kanji was requested, grouped by level like the theory. The course slides have no kanji list: only one repeated slide with the stroke order of 日本語. The kanji used across the slides' example sentences were taken as level 1.

## Decision
A kanji level is an entry of the main manifest with `kind: "kanji"`, and the home shows those under their own "Kanji" heading. The data has the same shape as any deck: `word` is the reading, `kanji` the written form, `meaning` the Spanish.

`Kanji nivel 1` (`kanji-1`, gist `c42a0fc0827eb8d9faa556ac4f27853e`) started with 38 kanji:
私 人 女 彼 母 子 友 先 生 学 校 日 本 語 行 中 家 田 山 川 好 車 今 来 下 上 新 食 何 年 話 勉 強 時 間 大 東 京.

It has 95 cards, with several words per kanji where common ones exist (日: 日, 毎日, 日曜日, 何日, 明日). The first version had 37 cards, one word per kanji; more words were requested the same day.

Two kanji were added later the same day from a list the user gave to double-check the deck: 水 (水, 水曜日) and 門 (門), which makes 40 kanji. The rest of that list was already covered (今, 田, 日, 毎日, 行, 何).

- **One category per kanji**, named with the kanji alone (`日`; at first `日 (día, sol)`, changed because the name is shown during a session and gave the meaning away), so the filter shows every word that uses a kanji. A word with two kanji is listed once, under the kanji it illustrates.
- **Words are written in full kanji**, as they are normally spelled: 毎日, 家族, 電車, 日曜日. A word may therefore contain kanji outside the 38 studied ones. A first version wrote those parts in kana (まい日, 家ぞく); it was changed on request the same day, because a learner should see the real spelling.
- **Where the words come from.** About half are words the slides write in kanji (私, 日本語, 学校, 新車, 田中さん…). Eleven appear in the slides only in kana and were given their kanji (彼女, 毎日, 電車, 自転車, 今年, 来週, 何人, 電話, 強い, 何時, 時々). The rest are common beginner words added to give each kanji more than one example; they are not in the slides: 日本人, 女の人, 彼ら, 友人, 先日, 学生, 生まれます, 大学, 大学生, 中学校, 何日, スペイン語, 行ってきます, 家族, 田んぼ, 富士山, 大好き, 今晩, 年上, 新年, 食べ物, 何年, 毎年, 去年, この間, 人間, 大人, and the single-kanji words 先, 東, 間, 時, 年, 日.
- **Readings as category notes.** The manifest entry has `categoryNotes` with the kun and on readings of each kanji, shown by the [category tooltip](2026-12-04-category-tooltips-from-the-manifest.md). During a session the tooltip therefore works as an optional hint.

What changes for `kind: "kanji"` (in `src/routes/Session.tsx` and `LevelDetail.tsx`):

- Flashcard and Elegir show the kanji as the headline, and the reading moves next to the meaning ("Yo · わたし").
- Escribir shows the kanji and asks for its reading.
- The word list shows the kanji first and the reading below.

## Why
- Cards are words, not single kanji: a word has one reading, so it can be typed and checked, while a lone kanji has several. Every kanji appears in at least one common word.
- Reusing the deck engine gives filters, the three modes and spaced repetition with a few lines of code, and the build in production already shows the entry as a working deck.

To use the course's official list of 40 kanji, replace the words in the gist; no code change is needed.
