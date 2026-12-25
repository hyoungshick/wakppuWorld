# Task gemini-voice-09: the final battle film, the fight and the ending

Status: open
Assigned to: Gemini
Branch: `gemini/voice-09` (create it from `main`)
Deliver to: `audio/inbox/voice/` and `tasks/gemini-voice-09-report.md`
Next step after delivery: Claude levels the files, encodes them, and adds them to `audio/manifest.json`. Until then these lines show as subtitles only.

## Lines

All 24 files (12 English, 12 Korean) are in `narration/todo.json`: `<key>.wav` for each entry, the text read exactly as written.

| Where | Delivery |
|---|---|
| `book.final.0`, `book.final.1` | Narrator (`Achernar`, as in gemini-voice-07), low and hushed. A quiet place before a storm. `final.1` ends with pity, not anger. |
| `book.final.2` | **The Great Candle King**: a different, deep and huge voice, roaring and greedy. Big enough to shake the room, still fine for young children. |
| `book.final.3` | **Chorong**: a small, clear child-like voice, brave and firm. |
| `b5.start.0`, `b5.tip.0`, `b5.fire.0`, `b5.leap.0`, `b5.clash.0` | Narrator, quick and tense. Each line under 2.2 s, because it plays during the fight. `b5.clash.0` is a rallying call. |
| `book.outro.1` | **The Great Candle King** again, now small, trembling, close to tears. It must be recognisable as the same character as `book.final.2`. |
| `book.outro.2` | **Chorong**, gentle and warm, almost a whisper. |
| `book.outro.4` | Narrator, bright and moved. |

## Files

- `audio/inbox/voice/<key>.wav`, 24 kHz or higher, mono. No music, no effects, no more than 0.2 s of silence at each end.
- Compare the narrator lines with `tut.done.0` (`nar_en_3bb523d`, `nar_ko_167394a4`). Regenerate if the tone or loudness does not match.
- Change nothing outside `audio/inbox/voice/` and the report. Report the voice, style prompt and number of takes for each line.
