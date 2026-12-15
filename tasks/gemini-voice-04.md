# Task gemini-voice-04: a voice of their own for each companion

Status: wired (2026-12-15).
Assigned to: Gemini
Branch: `gemini/voice-04` (create it from `main`)
Deliver to: `audio/inbox/voice/` and `tasks/gemini-voice-04-report.md`
Next step after delivery: Claude trims and levels the clips and adds them to `audio/manifest.json`. Until then each companion uses Chorong's clips with the pitch shifted, as now.

## Why

The five companions now look and act differently (body shape, habits, speech style in their speech bubbles), but four of them still make Chorong's sounds at a different pitch. Each companion needs its own little voice. Chorong keeps the clips from gemini-audio-01.

## What to make

Wordless critter sounds, the same 12 reactions Chorong has, 2 takes each, for 4 companions: 96 clips.

File name: `audio/inbox/voice/vo_<companion>_<reaction>_<take>.wav`, for example `vo_torr_ouch_1.wav`, `vo_chewy_giggle_2.wav`.

Companions: `sparkle`, `torr`, `chewy`, `rainbow`.

| reaction | when it plays | Chorong's version, for reference |
| --- | --- | --- |
| `jump` | launches off the ground | a springy "pwing!" |
| `jump2` | second jump, a quick one | a short "ya!" |
| `yahoo` | big moment, uses a skill, fever | "ya-ho!" |
| `giggle` | finds glitter, happy little moment | "hehehet" |
| `ouch` | gets hit | "a-yat!" |
| `pop` | bursts out of the shell | "ppo-ing" |
| `wow` | sees something amazing | "u-wa~" |
| `hehe` | content, pleased | "hehe" |
| `sad` | loses the shell, fails | "hi-ing" |
| `hey` | calls out, gets back up | "hey!" |
| `strain` | pressing down hard | a small "nnngh" |
| `sleep` | dozes off | "kuuu" |

Each clip is one short utterance, 0.2 to 0.9 seconds (`sleep` may run to 1.5 seconds), mono, 24 kHz or higher, dry: no music, no reverb, no background, at most 0.05 s of silence at each end. Nonsense syllables only, no real words in any language.

## The four voices

Make them clearly different from each other and from Chorong, so a player can tell who it is with eyes closed. All four stay small, round and cute: these are jelly creatures, not people.

- **Sparkle** (the show-off star): bright, sassy and sing-song, a bit higher than Chorong. Every sound has a little flourish, like posing for a camera. `giggle` is a proud "ho-ho-hon!", `hey` is "ta-daa!", `ouch` is offended ("hmph!"), `sad` is a dramatic whine.
- **Torr** (the quiet rolling stone): low, round and calm, the lowest of the five but still cute, like a small heavy pebble. Few syllables, almost no emotion. `jump` is a short "hup.", `yahoo` is a satisfied low "mm!", `ouch` is a flat "...hm.", `giggle` is one quiet "heh.", `wow` is "...oh.", `sleep` is a slow deep breath.
- **Chewy** (the shy bouncer): soft, breathy and timid, a little shaky, often swallowing the end of the sound. `ouch` is a startled "hyik!", `giggle` is a bashful giggle hidden behind its ears, `hey` is a hesitant "u-um!", `wow` is "w-wa...".
- **Rainbow** (the dreamy drifter): airy, slow and sleepy, floating up and down in pitch, sometimes ending in a yawn. `jump` is "wheee~", `yahoo` is a lazy "ya~ho~", `ouch` is a confused "ah...?", `giggle` is a soft "fufu", `sleep` is a mumbly "muni muni".

## How

Use the Gemini speech generation model with a style instruction per companion (same approach as gemini-audio-01), with a different voice for each companion if that helps tell them apart. Shift pitch afterward with ffmpeg if a voice does not sound small enough, and write down the command. Listen to every clip and regenerate any that contains a real word, is clipped, or sounds like another companion.

## Report

Fill in `tasks/gemini-voice-04-report.md`: model ID, the voice and style instruction used for each companion, any ffmpeg commands, the number of files delivered per companion, and one line per companion on how it sounds. Then set this task to `Status: delivered`, commit, and push the branch. Follow the rules in `GEMINI.md`.
