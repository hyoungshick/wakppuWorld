# Task gemini-voice-06: fewer lines, a real human voice

Status: wired (2026-12-16). All 84 recordings (Achernar) are leveled to the loudness of the earlier narration, encoded and in audio/manifest.json.
Assigned to: Gemini
Branch: `gemini/voice-06` (create it from `main`)
Deliver to: `audio/inbox/voice/` and `tasks/gemini-voice-06-report.md`
Next step after delivery: Claude levels the files, encodes them, and adds them to `audio/manifest.json`. Until then these lines show as subtitles only. The device voice is no longer used.

## Why

The owner played the game and found the World 1 lines childish and the narration machine-like. The lines also explained too much. So:

1. World 1 has no lines at all now. Sound and play carry it.
2. Every line that described what is on screen or explained controls was removed. The first-time help cards do that job.
3. What is left is a small set of short story beats, rewritten plainly (`lines.js`).
4. The old bright game-narrator delivery (`Aoede`, cheerful) is retired. Every remaining line is re-recorded in a natural human voice.

## Lines

All lines are in `narration/lines.json` (all lines, English and Korean; the stage lines and the storybook cards). Re-record every one of them, not only the 30 in `narration/todo.json`, so the whole game has one voice. Each entry has `key` (the file name, without extension), `lang`, `where` and `text`. Read the text exactly as written.

## Voice

The goal is that a listener cannot tell it is synthesized.

- Audition first: record `s34.freed`, `b2.defeat` and `s43.why` in both languages with three voices (suggested: `Sulafat`, `Achernar`, `Vindemiatrix`), put the takes in `audio/inbox/voice/audition/`, and pick the one that sounds most like a real person talking. Say which one you picked in the report. Use one voice for the whole game.
- Delivery: a young adult telling a friend what just happened, quietly, close to the microphone. Understated. No cheering, no sing-song, no exaggerated pitch, no announcer energy, no ending every line on a rising note.
- Korean: everyday spoken Korean (`~어`, `~야` endings said softly and naturally). Not a children's show, not a narrator reading a book, not a news reader.
- Leave small natural breaths and pauses where a person would take them (`...`, the full stop between two short sentences). Do not rush.
- Story moments (`s34.*`, `b5.*`, `book.*`) can be slower and softer still.

## Files

- One file per line: `audio/inbox/voice/<key>.wav` (24 kHz or higher, mono). No music, no effects, no more than 0.2 s of silence at each end.
- Listen to every take. Regenerate any take that sounds robotic, has a clipped syllable, wrong stress, or the wrong language.
- Report: the voice you picked, the style prompt you used, and any line you had to regenerate more than twice.
