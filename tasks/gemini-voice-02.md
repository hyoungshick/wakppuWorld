# Task gemini-voice-02: re-record the in-game lines in a short game tone

Status: wired (2026-12-15). All 210 recordings are leveled to the same loudness as gemini-voice-01, encoded and in audio/manifest.json.
Assigned to: Gemini
Branch: `gemini/voice-02` (create it from `main`)
Deliver to: `audio/inbox/voice/` and `tasks/gemini-voice-02-report.md`
Next step after delivery: Claude levels the files, encodes them, and adds them to `audio/manifest.json`. Until then the game reads these lines with the device's built-in voice.

## Why

The lines that appear during play (stage starts, tips, chases, boss fights) and the new 3-shot opening and ending were rewritten from slow picture-book sentences into short, punchy game lines. Examples:

- before: 어느 아침, 그 금이 벌어지더니 껍질이 바사삭 깨졌습니다.
- after: 바사삭! 껍질이 깨졌다!
- before: One morning the crack split open, and the shell broke with a crunch!
- after: Crack! The shell breaks open!

The old recordings for those lines were removed. The long storybook (in Settings, `book.open` and `book.end`) keeps its gemini-voice-01 recordings and is not part of this task.

## Lines

All lines to record are in `narration/todo.json` (210 lines: 104 English, 106 Korean). Each entry has:

- `key`: the file name to use, without extension (for example `nar_ko_1a2b3c4d`). The game finds a recording by this name, so do not rename anything.
- `lang`: `en` or `ko`
- `where`: where the line appears (`book.intro.0` is the first opening shot, `s12.start.0` is the start of stage 1-2, `b5.tap.0` is the final boss)
- `text`: the exact words to read. Read them exactly as written, with nothing added or left out.

## Voice

Use the same Gemini speech generation model and the same voice as gemini-voice-01 (`Aoede`, `en-US` and `ko-KR`), so the player still hears one narrator across the whole game. Only the delivery changes.

- Character: the bright, playful narrator of a cute mobile action game. Upbeat, quick, smiling, clear. It cheers the player on and reacts to what happens. Not a bedtime storyteller, not a shouting sports announcer, not a cartoon voice.
- Pace: brisk. English about 175 words per minute. Korean 또박또박 but faster than the storybook, about 1.2 times the gemini-voice-01 pace.
- Lines with `!` are action calls (`Run!`, `달려!`, `껍질을 세 번 깨!`): short, punchy, excited.
- Lines with `...` are a beat of suspense or a quiet moment (`...but the army is waiting.`, `왁스 아래에는... 꺼져 가는 콩알만 한 불꽃.`): slow down a little, drop the energy, pause at the dots.
- Sound words (`바사삭!`, `Crack!`, `딸깍`, `통!`, `후루룩...`, `Sluuurp...`) should sound like the sound, with a grin.
- Korean lines are 반말 game lines (`~했다!`, `~해!`). Read them as written, in 표준어. Do not translate them.
- Style instructions to try first (adjust if needed and record what you used):
  - English: `Read this like the bright, playful narrator of a cute mobile action game. Upbeat, quick and smiling, cheering the player on. Clear, natural, not shouting.`
  - Korean: `귀여운 모바일 액션 게임의 밝고 경쾌한 내레이터처럼, 표준어로 또박또박 빠르게 읽어 주세요. 플레이어를 응원하듯 신나게, 하지만 소리치거나 만화 목소리를 내지는 마세요.`

## Files

- One file per line: `audio/inbox/voice/<key>.wav` (24 kHz or higher, mono). No music, no effects, no silence padding beyond 0.2 s at each end.
- If a take sounds wrong (mispronounced word, clipped ending, wrong language, too slow or sleepy), regenerate it before delivery.
- Most lines are short, so listen especially for clipped first or last syllables.

## Report

Fill in `tasks/gemini-voice-02-report.md` with: model ID, voice names, the style instructions you used, the number of files delivered for each language, and any line you could not produce. Then set this task to `Status: delivered`, commit, and push the branch. Follow the rules in `GEMINI.md`.
