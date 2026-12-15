# Task gemini-voice-01: storybook narration in English and Korean

Status: wired (2026-12-15). Superseded for in-stage lines by gemini-voice-02; only the storybook pages (book.open, book.end) are still used. All 230 recordings are leveled, encoded and in audio/manifest.json.
Assigned to: Gemini
Branch: `gemini/voice-01` (create it from `main`)
Deliver to: `audio/inbox/voice/` and `tasks/gemini-voice-01-report.md`
Next step after delivery: Claude levels the files, encodes them, and adds them to `audio/manifest.json`. Until then the game reads each line with the device's built-in voice.

## Goal

The game is now called **Wak & Roll**. Its story is told like a picture book: an opening (6 pages), story lines inside the 20 stages and 5 bosses, and an ending (7 pages). Every line is shown as a subtitle and should also be read aloud by a warm narrator, in English and in Korean.

All lines are in `narration/lines.json`. Each entry has:

- `key`: the file name to use, without extension (for example `nar_en_1a2b3c4d`). The game finds a recording by this name, so do not rename anything.
- `lang`: `en` or `ko`
- `where`: where the line appears (`book.open.0` is the first opening page, `s12.start.0` is the start of stage 1-2, `b5.wick.0` is the final boss)
- `text`: the exact words to read. Read them exactly as written, with nothing added or left out.

There are 230 lines, 115 in each language.

## Voice

Use the Gemini speech generation (text-to-speech) model. Check the current documentation for the model ID and voice names before you start.

- One narrator for English and one for Korean. Use the same voice for every line of a language, so the whole game sounds like one book read by one person.
- Character: a gentle storyteller reading a picture book to a child at bedtime. Warm, soft, smiling, unhurried, clear. Not theatrical, not a cartoon voice, not a radio announcer.
- English: neutral accent, about 150 words per minute.
- Korean: 표준어, 동화를 읽어 주는 다정한 목소리, 또박또박 천천히. Read the Korean lines in Korean; do not translate them.
- Lines that end with an exclamation mark (for example 'Keep rolling!') may sound a little more excited, but stay in the same voice.
- Style instruction to try first (adjust if needed and record what you used): `Read this like a warm, gentle storyteller reading a picture book aloud to a small child. Calm, kind, smiling, slightly slow.`

## Files

- One file per line: `audio/inbox/voice/<key>.wav` (24 kHz or higher, mono). No music, no effects, no silence padding beyond 0.2 s at each end.
- If a take sounds wrong (mispronounced word, clipped ending, wrong language), regenerate it before delivery.
- Keep a log of the exact model ID, voice name and style instruction in the report.

## Report

Fill in `tasks/gemini-voice-01-report.md` with: model ID, voice names for English and Korean, style instruction, the number of files delivered for each language, and any line you could not produce. Then set this task to `Status: delivered`, commit, and push the branch. Follow the rules in `GEMINI.md`.
