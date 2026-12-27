# Task gemini-audio-01: first audio pass

Status: wired (2026-12-15). Voices are wired in `audio/manifest.json`; the music and fanfare were later rebuilt in `music/score.py`. Do not restart this task.
Assigned to: Gemini
Branch: `gemini/audio-01` (create it from `main`)
Deliver to: `audio/inbox/` and `tasks/gemini-audio-01-report.md`
Next step after delivery: Claude trims, loops, levels, and wires the chosen takes into `audio/manifest.json`

## Goal

Replace the game's synthesized placeholder audio with generated audio that feels cheerful, bouncy, and tiny. The target mood is a toy-box world made of soft jelly and crunchy candle wax: round, warm, playful, a little silly, never harsh or epic. Three qualities matter most. First, speed: music should push forward. Second, rhythm: a clear, steady beat that the player can feel through the speaker of a phone. Third, cuteness: small voices, light percussion, plucked and mallet sounds.

## Tools

Use the Gemini API. Check the current documentation for model IDs before you start, because they change.

- Music: the Lyria music generation models. The 30-second clip model suits loops and stings. The longer-form model suits the stage track if you can request WAV output.
- Voice: the Gemini speech generation (text-to-speech) model, with a style instruction. Pitch the result up with ffmpeg afterward if it does not sound small enough.

## Deliverables

All files go in `audio/inbox/`. Use the exact base names below and add `_takeN` for each take (for example `bgm_stage_take1.mp3`). Do not trim, loop, normalize, or compress anything beyond what the steps say. Claude does the final processing.

### 1. Stage loop: `bgm_stage` (3 takes, most important)

- 126 BPM, 4/4, C major or G major, steady tempo with no ritardando or tempo drift.
- 60 to 90 seconds if the long-form model allows it, otherwise 30 seconds.
- Instrumental first. A wordless, nonsense-syllable chorus (for example "la la loo", "pa pa pa") is welcome in the second half, but no real words in any language.
- Suggested prompt (adjust per take, and record what you used):

```
Cheerful, bouncy instrumental for a cute mobile action game about a tiny jelly creature. 126 BPM, 4/4, C major, steady tempo. Marimba, ukulele, glockenspiel, hand claps, a plucky round bass, light shaker and woodblock. A simple, catchy, singable melody with playful call-and-response phrases. Warm, squishy, toy-like sound. Strong clear beat on every quarter note. No lyrics.
```

Vary the takes: one marimba-led, one ukulele-led, one with the wordless chorus.

### 2. Title theme: `bgm_title` (2 takes)

- 30 seconds, calmer and dreamier than the stage loop, any tempo between 90 and 110 BPM.
- Music box, soft pads, gentle mallets, a hint of the stage melody's mood. Instrumental.

### 3. Clear fanfare: `sting_clear` (2 takes)

- Must open with a short, bright, triumphant fanfare in its first 3 seconds (brass-like synth or toy trumpet plus mallets and a cymbal swell), then may continue as a happy groove. Claude will cut the first 3 to 5 seconds.

### 4. Chorong's voice: `vo_<name>` (3 takes each, 12 names)

Chorong is a tiny, joyful jelly creature. The voice should be high, round, and baby-like, speaking only nonsense syllables, close to a cartoon critter. Each clip is one short utterance, 0.2 to 0.8 seconds, dry (no reverb, no music, no background), mono.

| name | moment in game | utterance (nonsense) | feeling |
|---|---|---|---|
| `jump` | launches off the ground | "pwing!" | light, happy |
| `jump2` | big launch | "ya!" | bright, sharp |
| `yahoo` | combo of 3 or more, stage clear | "ya-hoo!" | thrilled |
| `giggle` | smashes wax | "he-he-het" | mischievous |
| `ouch` | gets hit | "ow!" | surprised, not hurt |
| `pop` | breaks its own shell | "ppo-ing" | relieved, bouncy |
| `wow` | first escape, new shell | "woo-wah~" | amazed |
| `hehe` | proud moment | "he-he" | shy, pleased |
| `sad` | loses all size, sent back | "hi-iing" | small whimper |
| `hey` | releases exactly on the beat | "hey!" | snappy, rhythmic |
| `strain` | pushing to crack its shell | "nnngh" | effort, cute |
| `sleep` | idle for a while | soft "ku-uu" | drowsy |

Suggested approach: ask the speech model for a high-pitched, playful, childlike cartoon voice saying the utterance, then raise pitch by 4 to 7 semitones with ffmpeg if needed (for example `rubberband` filter, or `asetrate` plus `atempo`). Keep the speech model's raw output too, named `vo_<name>_take<N>_raw`. If the speech model refuses or produces real words, write that in the report instead of forcing it.

## File format

- Music: MP3 or WAV as the model returns it, 44.1 kHz. Prefer WAV when the model offers it.
- Voice: WAV, 44.1 kHz, 16-bit.

## Report: `tasks/gemini-audio-01-report.md`

For every delivered file, list the file name, model ID, the exact prompt or text and style instruction, any ffmpeg command applied, and one line on how it sounds. Then add:

- Which take you recommend for each name, and why.
- Anything that did not work (refusals, drift in tempo, real words, artifacts).
- The terms of use you relied on for commercial use of the outputs, with a link.

## Done when

All files above exist in `audio/inbox/` on branch `gemini/audio-01`, the report is filled in, this file's status reads `Status: delivered`, and the branch is pushed.
