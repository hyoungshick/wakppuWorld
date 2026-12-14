# Audio

The game reads `manifest.json` in this folder when sound starts. Any sound listed there with a file that loads replaces the synthesized placeholder. Anything missing falls back to the synth, so the game always works.

`inbox/` holds raw generations delivered by Gemini (see `tasks/`). Claude picks takes, trims, loops, and levels them, puts the final files here, and registers them in the manifest.

## Manifest entries

```json
{
  "version": 1,
  "sounds": {
    "bgm_stage": { "files": ["bgm_stage.mp3"], "bpm": 126, "downbeat": 0.42, "loopStart": 0.42, "loopEnd": 61.37, "gain": 0.8 },
    "vo_jump":   { "files": ["vo_jump_1.mp3", "vo_jump_2.mp3"], "pitchVar": 0.04, "gain": 1 },
    "sting_clear": { "files": ["sting_clear.mp3"] }
  }
}
```

- `files`: one or more variants. A random one plays each time.
- `pitchVar`: random playback-rate spread so repeats sound less mechanical (default 0.04).
- `bgm_stage` only: `bpm` (playback is rate-matched to the game's 126 BPM), `downbeat` (seconds to the first bar line), `loopStart` and `loopEnd` (bar-aligned loop points in seconds). The loop starts on a bar line of the game's beat clock.
- Voice keys are `vo_` plus the phrase name used in `say()` in `index.html`: jump, jump2, yahoo, giggle, ouch, pop, wow, hehe, sad, hey, strain, sleep.
