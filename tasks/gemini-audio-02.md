# Task gemini-audio-02: world themes, boss music, ending

Status: cancelled (2026-12-15). The soundtrack was rebuilt from one theme in `music/score.py`; do not start this task.
Assigned to: Gemini
Branch: `gemini/audio-02` (create it from `main`)
Deliver to: `audio/inbox/` and `tasks/gemini-audio-02-report.md`

## Why

The game now has five worlds, five bosses and an ending. Worlds 4 and 5 and every boss currently reuse the three stage loops from task 01. Follow the rules in `GEMINI.md` and the tools, file format and report format of `tasks/gemini-audio-01.md`.

## Important: tempo

Task 01 tracks were reported as 125 or 126 BPM but measured 120, 133 and 120 BPM. Every looping track here must be exactly 126 BPM, 4/4, with a steady click-like pulse. Before delivering, measure the tempo yourself (for example with `librosa.beat.beat_track` or by aligning onsets to a 126 BPM grid) and write the measured value in the report. If a take drifts or is not 126, regenerate it.

## Deliverables (all instrumental unless noted, no real words in any language)

| base name | takes | length | brief |
|---|---|---|---|
| `bgm_w4` | 2 | 60 to 90 s | Mallang Forest: bouncy, springy, pink and green, soft synth plucks, kalimba, boing-like percussion, a little mysterious as the forest cools. |
| `bgm_w5` | 2 | 60 to 90 s | Click Tower: a cheerful march built from keyboard clicks, music box and toy brass. Mechanical, rhythmic, climbing. |
| `bgm_boss` | 2 | 60 to 90 s | Boss fight: same cute instruments but driving and dramatic, stronger drums, call-and-response stabs. Not scary. |
| `bgm_final` | 1 | 90 s | The Great Candle: grand and warm, organ-like pads and bells over the march, building to a big chorus of wordless voices. |
| `bgm_ending` | 1 | 120 s, may be slower (any tempo) | Ending: the hummed theme of the land returning, gentle and glowing, then a festival with clapping. Wordless humming is welcome. |
| `sting_name` | 2 | 30 s (Claude cuts the first 4 s) | A short 4 to 5 note melody played on bells that feels like remembering a name, opening the piece. |
