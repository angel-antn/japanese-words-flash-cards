# Content brief for a reading

Rules for writing one reading (a short text to practice reading Japanese) and its question
pool, for Spanish-speaking learners. One JSON file per reading, `<reading-id>.json`, shaped
`{ "reading": {...}, "questions": [...] }`; the skill merges them into the level file.

## Originality

Write every text yourself. Folk tales, legends and cultural facts are common heritage:
retell them in your own words, simplified for the level. Do not copy text from books, sites
or course material, and never include song lyrics (you may describe a song instead).
Facts must be true: dates, places, heights, customs.

## Language rules

- The reading and every question prompt are in Japanese. Spanish appears only in the fields
  named `...Es`, `es`, `explain`, and in the options or tiles of the question types that ask
  for Spanish (see below). Neutral Latin American Spanish, "tú" form. No emojis.
- Japanese is written the way it normally is, **with kanji, and every kanji word carries
  its reading** in this markup: `{kanji|reading}`, the reading in hiragana.
  - `{私|わたし}は {学校|がっこう}に {行|い}きます。`
  - Okurigana and particles stay outside the braces: `{食|た}べます`, `{新|あたら}しい`.
  - A compound is one unit, with the reading it has in that word: `{日本語|にほんご}`,
    `{今日|きょう}`, `{一人|ひとり}`, `{二十歳|はたち}`.
  - Numbers and dates in kanji numerals: `{三百円|さんびゃくえん}`, `{七月七日|しちがつなのか}`.
    No Arabic digits.
  - Kanji for words normally written in kanji, using common (jōyō) kanji, including names
    of people and places. Keep in kana what is normally in kana: particles, です / ます,
    あります, います, ください, greetings, これ / それ / あれ, だれ, いくら, でも, そして, とても, きれい,
    おいしい, and names usually seen in kana (かっぱ, てんぐ). Between a rare kanji and kana,
    use kana.
  - Never use `{`, `|` or `}` for anything else. No rōmaji.
  The app shows the reading above the kanji as furigana, or rōmaji above each word.
- Japanese sentences have a half-width space between phrases, with particles attached to the
  word before them, and end with 。 or か。 Example: `{私|わたし}は {学校|がっこう}に {行|い}きます。`
- Polite style (です / ます) throughout.
- **Only the grammar of the level** (listed by the skill for each level). If a sentence
  needs anything else, rewrite it.
- **Vocabulary**: use the learner's known words as much as you can (the skill gives you the
  list). Every content word that is NOT in that list goes in the reading's `vocab` glossary.
  Keep new words few: at most 6 per reading for the introductory level, 10 for level 1.
  Proper names (people, places) do not count, but put the ones a learner would not recognize
  in `vocab` too.
- Every Japanese sentence must be natural and grammatically correct. Double-check particles,
  conjugations (て-forms, adjective forms) and counters.

## File format

```json
{
  "reading": {
    "id": "<the id given to you>",
    "title": "{桃太郎|ももたろう}",
    "titleEs": "Momotarō, el niño del durazno",
    "tag": "Cuento",
    "paragraphs": [
      [
        { "jp": "{昔|むかし} {昔|むかし}、おじいさんと おばあさんが いました。", "es": "Hace mucho, mucho tiempo, había un anciano y una anciana." }
      ]
    ],
    "vocab": [{ "jp": "{桃|もも}", "es": "durazno" }]
  },
  "questions": [ ... ]
}
```

- `title` is Japanese, with the markup; `titleEs` its Spanish translation; `tag` is the one given to you.
- `paragraphs` is a list of paragraphs, each a list of sentences `{ "jp", "es" }`. One
  sentence per object. In a dialogue add `"who": "たなか"` to each line (the speaker's name
  in kana).
- Length: the skill gives the number of sentences for the level. 2 to 4 paragraphs.
- `es` is a natural, faithful translation of that one sentence.
- The text should read as a small whole: a beginning, something that happens or is
  explained, and an end. Avoid lists of unrelated sentences.

## Questions

Exactly 10 per reading, all answerable from the text alone, and none answerable without
reading it. Do not include ids. Every question has a one-sentence `explain` in Spanish that
points to the part of the text that answers it. Vary what is asked (who, what, where, when,
how many, why, order of events, a word's meaning) and never ask the same fact twice.

The split:

**3 × comprehension** — `choice`, prompt in Japanese, 3 or 4 options in Japanese:

```json
{ "type": "choice", "prompt": "{桃太郎|ももたろう}は どこへ {行|い}きましたか。",
  "options": ["{鬼|おに}が{島|しま}へ {行|い}きました。", "{学校|がっこう}へ {行|い}きました。", "{山|やま}へ {行|い}きました。"],
  "answer": 0, "explain": "El texto dice que fue a la isla de los ogros." }
```

**2 × true or false** — `choice` with exactly these two options, in this order:

```json
{ "type": "choice", "prompt": "{桃太郎|ももたろう}は {桃|もも}から {生|う}まれました。",
  "options": ["{正|ただ}しいです", "{違|ちが}います"], "answer": 0,
  "explain": "Nació de un durazno grande, como dice el primer párrafo." }
```

Make one of the two true and the other false.

**2 × fill** — a sentence taken from the text, or one that restates it, with one word or
particle missing; the learner types it (the answer is always given in kana):

```json
{ "type": "fill", "prompt": "おばあさんは {川|かわ}で ＿＿を {見|み}つけました。", "es": "La anciana encontró un durazno en el río.",
  "answers": ["もも"], "explain": "Encontró un durazno en el río." }
```

The blank is written `＿＿` (two full-width underscores), exactly once. `answers` lists every
accepted answer in kana (no kanji, no markup), without spaces or punctuation. The blank
replaces a whole word, so no half-open markup is left in the prompt. The answer must be unambiguous given
the sentence and its translation.

**1 × vocabulary** — `choice`, asking in Japanese what a word of the text means, options in
Spanish:

```json
{ "type": "choice", "prompt": "「{鬼|おに}」は スペイン{語|ご}で {何|なん}ですか。",
  "options": ["ogro", "perro", "durazno", "isla"], "answer": 0, "explain": "おに es «ogro»." }
```

**1 × translate to Spanish** — a sentence of the text; the learner builds the translation
from word tiles:

```json
{ "type": "translate", "direction": "jp-es", "prompt": "{桃太郎|ももたろう}は {犬|いぬ}に きび{団子|だんご}を あげました。",
  "answer": ["Momotarō", "le", "dio", "un", "dango", "al", "perro"],
  "distractors": ["mono", "recibió"], "explain": "あげました es «dio»." }
```

**1 × build the Japanese sentence** — a Spanish sentence about the text; the learner builds
it from Japanese tiles:

```json
{ "type": "translate", "direction": "es-jp", "prompt": "Momotarō fue a la isla con el perro.",
  "answer": ["{桃太郎|ももたろう}は", "{犬|いぬ}と", "{島|しま}へ", "{行|い}きました"],
  "alts": [["{犬|いぬ}と", "{桃太郎|ももたろう}は", "{島|しま}へ", "{行|い}きました"]],
  "distractors": ["{猫|ねこ}と", "{来|き}ました"], "explain": "と marca la compañía y へ el destino." }
```

For both translate types: `answer` is the tiles in order (3 to 8), without final
punctuation; `alts` (optional) lists other orders of the same tiles that are equally
correct; `distractors` are 2 or 3 wrong tiles that must not allow another correct sentence.
Vary the position of the correct option in `choice` questions.

## Before finishing a reading

1. Re-read every Japanese sentence: grammar of the level only, particles, conjugations,
   spacing, no digits; every kanji inside `{...|...}` with the right reading for that word.
2. Check that each word outside the known list is in `vocab`.
3. Check the counts: 10 questions with the exact split.
4. Make sure the file parses as JSON.
