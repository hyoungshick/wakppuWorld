# Task gemini-voice-05: new boss lines, and every Korean line rewritten

Status: wired (2026-12-16).
Assigned to: Gemini
Branch: `gemini/voice-05` (create it from `main`)
Deliver to: `audio/inbox/voice/` and `tasks/gemini-voice-05-report.md`
Next step after delivery: Claude levels the files, encodes them, and adds them to `audio/manifest.json`. Until then these lines are read by the device voice.

## Why

1. The first four bosses were rebuilt from several parts, so their tip lines changed, and two stage lines changed because the shell can now stick to sticky walls and kick off walls (English and Korean).
2. The Korean game lines read awkwardly: some were written in narration style (`~다`), some as commands, and several were stiff or ungrammatical. Every Korean stage line, boss line and the short storybook cards (opening, ending, true ending) were rewritten in one friendly spoken style (`~해`, `~어`), the way a cheerful guide talks to the player. The old Korean recordings for those lines were removed.

## Lines

All 117 lines are in `narration/todo.json` (11 English, 106 Korean). Each entry has `key` (the file name to use, without extension), `lang`, `where` and `text`. Read the text exactly as written. `narration/lines.json` has every line of the game if you want to hear the surrounding context.

## Voice

Same model, same voice (`Aoede`, `en-US` and `ko-KR`) and same bright game-narrator character as gemini-voice-02, so the narrator does not change.

- Korean: natural spoken Korean, warm and playful, like a friend cheering the player on. Not a news reader and not a storyteller reading a book. Endings such as `~어`, `~야`, `~해` should sound light, not clipped.
- Boss and danger lines (`b*.start`, `chase`, `crash`, `split`): quick and punchy, a burst of surprise on the first phrase, then the tip clearly.
- Story moments (`s11.shell`, `s34.alone`, `s54.*`, `b5.why`, `b5.tap`, `book.*`): slower and softer.
- Pace: the same as gemini-voice-02 (English about 165 words per minute). Keep each in-stage line under about 3.5 seconds where the text allows.

## Files

- One file per line: `audio/inbox/voice/<key>.wav` (24 kHz or higher, mono). No music, no effects, no more than 0.2 s of silence at each end.
- Listen to every take. Regenerate any take with a clipped first or last syllable or the wrong language.

## Report

Fill in `tasks/gemini-voice-05-report.md` with the model ID, voice names, the style instructions you used, the number of files for each language, and any line you could not produce. Then set this task to `Status: delivered`, commit, and push the branch. Follow the rules in `GEMINI.md`.
