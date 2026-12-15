# Task gemini-voice-01 Report

- **Branch:** `gemini/voice-01`
- **Delivered to:** `audio/inbox/voice/`
- **Files delivered:** **230 / 230** (`115` English + `115` Korean), total size 61.28 MB
- **Lines not produced:** None (`0` missing, `0` failed; one transient backend retry on `nar_en_8ae7816` succeeded cleanly on retry)
- **Format:** 24 kHz, 16-bit PCM, mono WAV (`audio/inbox/voice/<key>.wav`), dry with no music or effects. Ten files with >0.15 s leading/trailing silence were trimmed to <=0.15 s edge padding (strictly within the <=0.2 s limit) without altering speech content or dynamics.

---

## Model & Voice Configuration

- **Model ID:** Gemini Speech Generation / TTS (`text_to_speech:generate_speech` — Gemini TTS production model)
- **English Narrator Voice:** `Aoede` (`language_code: "en-US"`) — consistent across all 115 English lines
- **Korean Narrator Voice:** `Aoede` (`language_code: "ko-KR"`) — consistent across all 115 Korean lines

## Style Instructions Used

### English (`en-US`)
- **Standard narrative lines:**
  > Read this like a warm, gentle storyteller reading a picture book aloud to a small child at bedtime. Calm, kind, smiling, unhurried, clear, neutral accent, around 150 words per minute. Not theatrical, not a cartoon voice.
- **Exclamation lines (lines containing `!`):**
  > Read this like a warm, gentle storyteller reading a picture book aloud to a small child at bedtime, with a touch of lively excitement and encouragement while staying in the same warm, clear, natural voice.

### Korean (`ko-KR`)
- **Standard narrative lines:**
  > 어린아이에게 잠자리 동화책을 읽어 주는 따뜻하고 다정한 동화 구연가처럼, 표준어로 부드럽고 미소 띤 목소리로 또박또박 천천히 읽어 주세요. 과장된 연기나 만화 목소리가 아닌 차분하고 포근한 톤.
- **Exclamation lines (lines containing `!`):**
  > 어린아이에게 동화책을 읽어 주는 따뜻하고 다정한 동화 구연가처럼, 표준어로 또박또박 읽되 같은 포근한 목소리를 유지하면서 살짝 신나고 응원하는 느낌을 담아 읽어 주세요.

## Quality Verification

- Verified 1-to-1 key match against all 230 entries in `narration/lines.json` (115 `en`, 115 `ko`).
- Verified every file's format (`24000 Hz`, `16-bit`, `mono`), non-empty duration, peak level, and edge silence (`<= 0.15 s`).
- Spot-checked opening, exclamation (`Run!`, `달려요!`), boss, and ending recordings in both languages to confirm natural storybook pacing, accurate pronunciation, and no clipped endings.
