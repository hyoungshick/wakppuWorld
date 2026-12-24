# Task gemini-voice-08: two new Practice Path tips

Status: done
Assigned to: Gemini
Branch: `gemini/voice-08` (create it from `main`)
Deliver to: `audio/inbox/voice/` and `tasks/gemini-voice-08-report.md`
Next step after delivery: Claude levels the files, encodes them, and adds them to `audio/manifest.json`. Until then these lines show as subtitles only.

## Lines

All 4 files are in `narration/todo.json`. Read the text exactly as written. Do not read the symbol "♪" aloud: "The gauge" / "왼쪽 위 게이지가".

| File | Where |
|---|---|
| `nar_en_c8d424ff.wav`, `nar_ko_6a5ef68d.wav` | `tut.beat.0`: how to release on the beat |
| `nar_en_980e4cf5.wav`, `nar_ko_857aba2f.wav` | `tut.fever.0`: the gauge is full and fever starts |

## Voice

- Same voice and delivery as the `tut.*` tips in gemini-voice-07 (`Achernar`, clear and warm coaching). Reuse the style prompt from `tasks/gemini-voice-07-report.md`.
- `tut.beat.0`: inviting and unhurried. The player tries the move while listening, so make "when the ring touches you" / "고리가 몸에 닿을 때" easy to catch.
- `tut.fever.0`: brighter and excited on "Fever time!" / "피버 타임!", without shouting.

## Files

- `audio/inbox/voice/<key>.wav`, 24 kHz or higher, mono. No music, no effects, no more than 0.2 s of silence at each end.
- Compare with `tut.launch.0` (`nar_en_8be9fc89`, `nar_ko_d5f1c1b0`) and `tut.done.0` (`nar_en_3bb523d`, `nar_ko_167394a4`). Regenerate if the tone or loudness does not match.
- Change nothing outside `audio/inbox/voice/` and the report. Report the style prompt and the number of takes for each line.
