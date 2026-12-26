# Delivery Report — gemini-voice-10

- **Task:** `tasks/gemini-voice-10.md` (four rewritten Practice Path lines)
- **Branch:** `gemini/voice-10`
- **TTS System / Model:** Gemini Native TTS (`text_to_speech:generate_speech`, 24 kHz 16-bit mono WAV)
- **Voice:** `Achernar` (matching `gemini-voice-07` and `tut.done.0`)

## Delivered Files, Takes & Lengths (8 files: 4 EN, 4 KO)

| File | Lang | Where | Voice | Takes | Length | RMS | Lead / Trail Silence | Notes |
| --- | --- | --- | --- | :---: | :---: | :---: | :---: | --- |
| `nar_en_a1ee307c.wav` | en | `tut.beat.0` | `Achernar` | 1 | 2.20 s | -16.6 dBFS | 0.00 s / 0.03 s | Bright and inviting, playful lift on `"Smash it!"`. |
| `nar_ko_f080d5ee.wav` | ko | `tut.beat.0` | `Achernar` | 1 | 3.97 s | -13.3 dBFS | 0.00 s / 0.04 s | Bright and inviting, playful lift on `"부딪쳐서 깨 봐!"`. |
| `nar_en_b92cc7ac.wav` | en | `tut.fever.0` | `Achernar` | 1 | 4.90 s | -14.6 dBFS | 0.01 s / 0.03 s | Thrilled; strong punch on `"Fever time!"`, upbeat through the end. |
| `nar_ko_b340bf9f.wav` | ko | `tut.fever.0` | `Achernar` | 1 | 4.60 s | -14.0 dBFS | 0.01 s / 0.10 s | Thrilled; strong punch on `"피버 타임!"`, upbeat through the end. |
| `nar_en_fddd4b5a.wav` | en | `tut.glow.0` | `Achernar` | 2 | 2.64 s | -13.6 dBFS | 0.00 s / 0.05 s | Take 1 added an extra `"Oh,"` at the start; Take 2 reads the exact text cleanly with a firm push on `"ram it!"`. |
| `nar_ko_b418b846.wav` | ko | `tut.glow.0` | `Achernar` | 1 | 3.51 s | -13.8 dBFS | 0.08 s / 0.03 s | Quick, playful alert, firm push on `"힘껏 들이받아!"`. |
| `nar_en_2f1c6f28.wav` | en | `tut.soldier.0` | `Achernar` | 1 | 4.76 s | -16.6 dBFS | 0.00 s / 0.09 s | Friendly advice, slight slow-down before `"Spikes always hurt"`, light hop on `"jump over!"`. |
| `nar_ko_dcc2e9bb.wav` | ko | `tut.soldier.0` | `Achernar` | 2 | 4.09 s | -14.8 dBFS | 0.00 s / 0.07 s | Take 1 was 5.39 s; Take 2 tightened to 4.09 s (`< 5 s`) with a light hop on `"뛰어넘어!"`. |

## Style Prompts Used

- **`tut.beat.0` (EN — `nar_en_a1ee307c.wav`):**
  > Speak like a friendly, warm young adult coaching a friend live while they play, sitting close to the microphone. Bright and inviting, as if pointing at something shiny, with a playful lift on "Smash it!". Crisp, natural, under 4 seconds, no loud announcer hype.
- **`tut.beat.0` (KO — `nar_ko_f080d5ee.wav`):**
  > 게임을 함께하는 친구 옆에서 마이크 가까이 대고 친절하게 알려 주는 20대 화자처럼, 자연스러운 일상 구어체 표준어로 말해 주세요. 반짝이는 걸 가리키듯 밝고 반갑게 초대하는 느낌으로, 끝부분 '부딪쳐서 깨 봐!'를 경쾌하게 올려 주세요. 4초 이내로 또렷하게, 과장된 아나운서 억양은 피하세요.
- **`tut.fever.0` (EN — `nar_en_b92cc7ac.wav`):**
  > Speak like a friendly, warm young adult coaching a friend live while they play, sitting close to the microphone. Thrilled and brisk! Punch "Fever time!" with bright excitement (without shouting) and keep that upbeat energy all the way to the end. Tight, crisp pace well under 5 seconds.
- **`tut.fever.0` (KO — `nar_ko_b340bf9f.wav`):**
  > 게임을 함께하는 친구 옆에서 마이크 가까이 대고 알려 주는 20대 화자처럼, 자연스러운 일상 구어체 표준어로 신나고 들뜬 느낌을 살려 말해 주세요. '피버 타임!'에 경쾌하게 힘을 싣고(소리 지르지는 않고), 그 활기찬 에너지를 끝까지 유지하며 4.5초 이내로 속도감 있고 또렷하게 말해 주세요.
- **`tut.glow.0` (EN — `nar_en_fddd4b5a.wav`, Take 2):**
  > Speak like a friendly, warm young adult coaching a friend live while they play, sitting close to the microphone. Read the exact words cleanly starting directly on "A monster ahead!" with no extra interjections. Quick, playful alert, then a firm push on "ram it!", matching normal conversational volume under 4 seconds.
- **`tut.glow.0` (KO — `nar_ko_b418b846.wav`):**
  > 게임을 함께하는 친구 옆에서 마이크 가까이 대고 알려 주는 20대 화자처럼, 자연스러운 일상 구어체 표준어로 말해 주세요. '저 앞에 몬스터가 있어!'는 재빠르고 장난기 있게 알려 주고, 이어서 '힘껏 들이받아!'에 단단하고 힘 있는 추진력을 실어 주세요. 4초 이내로 또렷하게 말해 주세요.
- **`tut.soldier.0` (EN — `nar_en_2f1c6f28.wav`):**
  > Speak like a friendly, warm young adult coaching a friend live while they play, sitting close to the microphone. Friendly, clear, brisk advice well under 5 seconds. Slow down just a touch right before "Spikes always hurt" for clarity, then give a light, bouncy hop on "jump over!". Natural, no announcer hype.
- **`tut.soldier.0` (KO — `nar_ko_dcc2e9bb.wav`, Take 2):**
  > 게임을 함께하는 친구 옆에서 마이크 가까이 대고 친절하게 조언하는 20대 화자처럼, 자연스러운 일상 구어체 표준어로 4초 안팎으로 경쾌하고 속도감 있게 말해 주세요. '가시 달린 몬스터는' 앞에서 아주 짧게만 숨을 고르고, 마지막 '뛰어넘어!'는 가볍게 통 튀듯 마무리해 주세요.

## Verification

- All 8 files verified as dry 24 kHz, 16-bit mono WAV, no music or effects, each strictly under `5.0 s` (`2.20 s`–`4.90 s`), with `<= 0.10 s` edge silence (no trimming needed).
- Compared directly against `tut.done.0` (`nar_en_3bb523d` `-15.4 dBFS`, `nar_ko_167394a4` `-14.6 dBFS`) for tone, pace, and loudness consistency.
- No files outside `audio/inbox/voice/`, `tasks/gemini-voice-10.md`, and `tasks/gemini-voice-10-report.md` were modified.
