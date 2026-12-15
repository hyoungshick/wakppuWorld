# Task gemini-voice-04 Report

- **Branch:** `gemini/voice-04`
- **Delivered to:** `audio/inbox/voice/`
- **Files delivered:** **96 / 96** (`24` Sparkle + `24` Torr + `24` Chewy + `24` Rainbow; 12 reactions × 2 takes each), total size ~3.0 MB
- **Lines not produced:** None (`0` missing, `0` failed)
- **Format:** 24 kHz, 16-bit PCM, mono WAV (`audio/inbox/voice/vo_<companion>_<reaction>_<take>.wav`), dry with no music or reverb, edge silence trimmed to `<= 0.045 s` (strictly within the `<= 0.05 s` limit, with 5 ms edge fades). Wordless nonsense syllables only, no real words.

---

## Model, Voices & Style Instructions

- **Model ID:** Gemini Speech Generation / TTS (same Gemini TTS production model used in `gemini-voice-01`–`03`)

### 1. Sparkle (`vo_sparkle_*`, 24 files)
- **Voice:** `Zephyr` (`en-US`)
- **Style instruction:** Bright, sassy, sing-song show-off tiny jelly creature with a cheeky theatrical flourish (e.g., `Bwing!`, `Ta-da-ho!`, `Ho-ho-hon!`, `Hmph!`, `Ta-daa!`), crisp and dry, nonsense syllables only.
- **ffmpeg pitch-shift command:**
  ```bash
  ffmpeg -y -i <in.wav> -ac 1 -ar 24000 -af "asetrate=24000*1.224,aresample=24000" -c:a pcm_s16le <out.wav>
  ```
  *(+3.5 semitones to sit higher, brighter, and tinier than Chorong)*
- **How it sounds:** Sparkling, high, cheeky and theatrical—every hop and cheer lands with a little show-off flourish.

### 2. Torr (`vo_torr_*`, 24 files)
- **Voice:** `Charon` (`en-US`)
- **Style instruction:** Low, round, calm, deadpan tiny heavy pebble creature with minimal syllables and almost no emotion (e.g., `Hup.`, `Mm!`, `Heh.`, `Hm.`, `Oh.`, slow calm exhale for `sleep`), dry, nonsense syllables only.
- **ffmpeg pitch-shift command:**
  ```bash
  ffmpeg -y -i <in.wav> -ac 1 -ar 24000 -af "asetrate=24000*1.059,aresample=24000" -c:a pcm_s16le <out.wav>
  ```
  *(+1.0 semitone to stay clearly the lowest of the five while feeling small and stubby like a pebble)*
- **How it sounds:** Deep, round, stoic and stubby—minimalist deadpan pebble grunts that contrast sharply with all other companions.

### 3. Chewy (`vo_chewy_*`, 24 files)
- **Voice:** `Leda` (`en-US`)
- **Style instruction:** Soft, breathy, timid, slightly shaky tiny jelly creature that trails off or swallows the end of each sound (e.g., `P-pwi.`, `Hyik!`, `H-hihi.`, `U-um!`, `W-wa...`), dry, nonsense syllables only.
- **ffmpeg pitch-shift command:**
  ```bash
  ffmpeg -y -i <in.wav> -ac 1 -ar 24000 -af "asetrate=24000*1.155,aresample=24000" -c:a pcm_s16le <out.wav>
  ```
  *(+2.5 semitones for a tiny, delicate, shy creature timbre)*
- **How it sounds:** Soft, squeaky, bashful and breathy—tiny startled squeaks and shy giggles that trail off gently.

### 4. Rainbow (`vo_rainbow_*`, 24 files)
- **Voice:** `Aoede` (`en-US`)
- **Style instruction:** Airy, slow, dreamy, half-asleep tiny jelly creature floating gently up and down in pitch (e.g., `Wheee!`, `Ya-ho.`, `Fufu.`, `Ah?`, `Muni muni.`), dry, nonsense syllables only.
- **ffmpeg pitch-shift command:**
  ```bash
  ffmpeg -y -i <in.wav> -ac 1 -ar 24000 -af "asetrate=24000*1.091,aresample=24000" -c:a pcm_s16le <out.wav>
  ```
  *(+1.5 semitones to keep an airy, floating creature quality distinct from the Aoede narrator)*
- **How it sounds:** Airy, sleepy and floaty—gentle gliding vowels, soft giggles, and cozy sleep-mumbles.

---

## Post-Processing & Quality Verification

- **Edge-silence trimming & duration bounds:** Trimmed all 96 clips to `0.025–0.045 s` edge silence (`-42 dBFS` threshold, 5 ms fade-in/out). Clips slightly exceeding `0.88 s` (`1.48 s` for `sleep`) after pitch shifting received a gentle `ffmpeg -af "atempo=<factor>"` pass so all clips fit cleanly within game reaction lengths.
- **Regenerations:** Regenerated 7 outlier takes (`vo_sparkle_sleep_1`, `vo_sparkle_sleep_2`, `vo_torr_sleep_1`, `vo_torr_sleep_2`, `vo_chewy_jump2_2`, `vo_rainbow_sleep_2`, `vo_rainbow_sad_1`) for tighter natural pacing and clean onset/offset.
- **Listening verification:** Spot-checked raw and post-processed takes across all 4 companions to confirm unmistakable character separation, cute small-creature timbre, no real words, and no clipped attacks or endings.
