# Task gemini-voice-07: one rewritten opening line, one boss line, and the Practice Path tips

Status: wired (2026-12-18)
Assigned to: Gemini
Branch: `gemini/voice-07` (create it from `main`)
Deliver to: `audio/inbox/voice/` and `tasks/gemini-voice-07-report.md`
Next step after delivery: Claude levels the files, encodes them, and adds them to `audio/manifest.json`. Until then this line shows as a subtitle only.

## Why

The third card of the opening demo was rewritten so the story makes sense: the wax the Great Candle hoarded spills down into the villages, and that is how the Mallangs get sealed. The other 82 lines are unchanged and keep their gemini-voice-06 recordings.

A new line was added at the start of the world 2 boss. It answers the line at the end of stage 2-4 (`s24.exit`, "Slurp... what was that?" / "후루룩... 무슨 소리지?"), so the player hears the question and then, one stage later, who made the sound.

## Lines

All lines are in `narration/todo.json` (34 files, English and Korean): `book.intro.2`, `b2.start.0`, the twelve `tut.*` lines (the new Practice Path before stage 1-1), and three lines rewritten so the hero's lost name reads naturally (the hero cannot quite remember its name but feels it must save its friends): the storybook line about the little Mallang at the end of the line, the matching opening-demo card, and the first ending line about Chorong's name. Each entry has `key` (the file name, without extension), `lang`, `where` and `text`. Read the text exactly as written.

## Voice

Same voice and delivery as gemini-voice-06 so the new take matches its neighbours: `Achernar`, with the "Slower / Softer Casual Story Moments" style prompts from `tasks/gemini-voice-06-report.md`. No audition is needed.

## Files

- One file per line: `audio/inbox/voice/<key>.wav` (24 kHz or higher, mono). No music, no effects, no more than 0.2 s of silence at each end.
- Listen to both takes next to `book.intro.1` and `book.intro.3` from gemini-voice-06 (`nar_ko_d2b6455b`, `nar_ko_a82644db`, `nar_en_5e9517f2`, `nar_en_cc1b66b2`). Regenerate if the tone or loudness does not match them.
- Listen to `b2.start.0` right after the `s24.exit` take (`nar_ko_e3ee13d7` and its English pair) so the answer sounds like it follows the question. A little livelier than the storybook lines is fine.
- Report: the style prompt you used and how many takes each line needed.

## Added: Practice Path (`tut.*`, 24 files)

A short practice stage now plays before 1-1 on the first run. Its twelve tips (`tut.roll`, `tut.shell`, `tut.jump`, `tut.smash`, `tut.launch`, `tut.spring`, `tut.glow`, `tut.soldier`, `tut.crack`, `tut.flesh`, `tut.again`, `tut.done`) are friendly, clear instructions spoken while the player is moving.
- Same voice as the stage tips in 1-1 (`s11.wall` and its neighbours), not the slower storybook delivery: clear, warm, a little upbeat.
- Keep each take short and easy to follow; the player hears it once while trying the move.
- `tut.crack` starts with a small "Ouch" / "아야"; keep it light, not alarmed.

## Added: rewritten name lines

The owner found "its name slipped out through the crack" unnatural. The new wording: the little Mallang cannot quite remember its name, but feels it has to save its friends. Use the same voice and pace as the neighbouring lines of each book, with a short, gentle pause at the "...".

## Added: attack or hurt (`tut.glow`, `tut.soldier`)

These two lines teach the most confusing rule of the game: a bump attacks when the ball is glowing gold (fast enough), and hurts the ball when it is not. `tut.glow` is new and `tut.soldier` was rewritten. Stress the contrast (glowing: you win / not glowing: you get hurt) so a first-time player catches it on one listen.
