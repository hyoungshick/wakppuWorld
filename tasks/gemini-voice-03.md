# Task gemini-voice-03: narration for the true ending

Status: wired (2026-12-15).
Assigned to: Gemini
Branch: `gemini/voice-03` (create it from `main`)
Deliver to: `audio/inbox/voice/` and `tasks/gemini-voice-03-report.md`
Next step after delivery: Claude levels the files, encodes them, and adds them to `audio/manifest.json`. Until then these three shots play with music only.

## Why

The game now has a true ending. It plays once when the player has seen the normal ending and has brought all 60 hidden friends home. It is three big-caption shots over a festive version of Chorong's theme: everyone gathered at night, the song's missing bar being filled in, and Chorong lifted up wearing a flower crown.

## Lines

The six lines are in `narration/todo.json` (3 English, 3 Korean). Each entry has `key` (the file name to use, without extension), `lang`, `where` and `text`. Read the text exactly as written.

| where | English | Korean |
| --- | --- | --- |
| `book.true.0` | All sixty friends are home! | 예순 명의 친구가 모두 집에 돌아왔다! |
| `book.true.1` | The missing last bar is filled in. The song is whole! | 비어 있던 마지막 한 마디가 채워졌다. 노래가 완성됐다! |
| `book.true.2` | Chorong, the little lantern of Mallang Land! | 초롱, 말랑이 나라의 작은 등불! |

## Voice

Same model, same voice (`Aoede`, `en-US` and `ko-KR`) and same bright game-narrator character as gemini-voice-02, so the narrator does not change. These are the happiest lines in the game, so the delivery is a little bigger and warmer than a normal stage line.

- Line 0: a joyful announcement, as if calling it out to the whole village.
- Line 1: the first sentence is quiet wonder, almost a whisper of surprise. The second sentence opens up into delight.
- Line 2: proud and tender. Say the name `Chorong` / `초롱` clearly, with a tiny pause after it.
- Pace: a touch slower than gemini-voice-02 (English about 150 words per minute). Do not rush, and do not shout.
- Korean is 표준어, read exactly as written. `예순` is the native Korean number sixty.

## Files

- One file per line: `audio/inbox/voice/<key>.wav` (24 kHz or higher, mono). No music, no effects, no more than 0.2 s of silence at each end.
- Listen to every take. Regenerate any take with a clipped first or last syllable, a mispronounced `Mallang` or `초롱`, or the wrong language.

## Report

Fill in `tasks/gemini-voice-03-report.md` with the model ID, voice names, the style instructions you used, the number of files for each language, and any line you could not produce. Then set this task to `Status: delivered`, commit, and push the branch. Follow the rules in `GEMINI.md`.
