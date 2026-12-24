# Delivery Report — gemini-voice-08

- **Task:** `tasks/gemini-voice-08.md` (two new Practice Path tips: `tut.beat.0`, `tut.fever.0`)
- **Branch:** `gemini/voice-08`
- **TTS System / Model:** Gemini Native TTS (`text_to_speech:generate_speech`, 24 kHz 16-bit mono WAV)
- **Voice:** `Achernar` (matching `gemini-voice-07` `tut.*` coaching tips)

## Delivered Files & Takes

| Key | Lang | Where | Takes | Duration | RMS | Lead / Trail Silence | Notes |
| --- | --- | --- | :---: | :---: | :---: | :---: | --- |
| `nar_en_c8d424ff` | en | `tut.beat.0` | 1 | 6.17 s | -17.3 dBFS | 0.000 s / 0.030 s | Inviting, unhurried; clear stress on `"when the ring touches you"`; `♪` omitted from speech (`"The gauge fills up!"`). |
| `nar_ko_6a5ef68d` | ko | `tut.beat.0` | 1 | 7.82 s | -15.2 dBFS | 0.000 s / 0.110 s | Inviting, unhurried; clear stress on `"고리가 몸에 닿을 때"`; `♪` omitted from speech (`"왼쪽 위 게이지가 차올라!"`). |
| `nar_en_980e4cf5` | en | `tut.fever.0` | 1 | 4.33 s | -15.2 dBFS | 0.000 s / 0.050 s | Brighter and excited on `"Fever time!"` without shouting; matches `tut.launch.0` (`-15.8 dBFS`) and `tut.done.0` (`-15.4 dBFS`). |
| `nar_ko_857aba2f` | ko | `tut.fever.0` | 1 | 4.90 s | -15.4 dBFS | 0.000 s / 0.090 s | Brighter and excited on `"피버 타임!"` without shouting; matches `tut.done.0` (`-14.6 dBFS`). |

## Style Prompts Used

- **`tut.beat.0` (English — `nar_en_c8d424ff`):**
  > Speak like a friendly, warm young adult coaching a friend live while they play, sitting close to the microphone. Clear, natural, a little upbeat, inviting and unhurried so the player can try the move while listening. Make "when the ring touches you" especially clear and easy to catch. No loud announcer hype or sing-song.

- **`tut.beat.0` (Korean — `nar_ko_6a5ef68d`):**
  > 게임을 처음 해 보는 친구 옆에서 마이크 가까이 대고 친절하게 알려 주는 20대 화자처럼, 자연스러운 일상 구어체 표준어로 말해 주세요. 따뜻하고 살짝 경쾌하면서도 서두르지 않고 초대하듯 편안하게, 특히 '고리가 몸에 닿을 때' 부분이 귀에 쏙 들어오게 또렷하게 말해 주세요. 과장된 아나운서·어린이 방송 억양은 피하세요.

- **`tut.fever.0` (English — `nar_en_980e4cf5`):**
  > Speak like a friendly, warm young adult coaching a friend live while they play, sitting close to the microphone. Clear, natural, crisp and easy to follow—brighter and genuinely excited on "Fever time!" without shouting, loud announcer hype, or sing-song.

- **`tut.fever.0` (Korean — `nar_ko_857aba2f`):**
  > 게임을 처음 해 보는 친구 옆에서 마이크 가까이 대고 친절하게 알려 주는 20대 화자처럼, 자연스러운 일상 구어체 표준어로 말해 주세요. 따뜻하고 명쾌하며, '피버 타임!'에서는 소리 지르지 않으면서도 한층 밝고 신나는 느낌을 살려 주세요. 과장된 아나운서·어린이 방송 억양은 피하세요.

## Verification

- All 4 files verified as dry 24 kHz, 16-bit mono WAV with no music or effects and `<= 0.11 s` edge silence (strictly within the `<= 0.2 s` limit, no trimming needed).
- Compared directly by listening and RMS against `tut.launch.0` (`nar_en_8be9fc89`, `nar_ko_d5f1c1b0`) and `tut.done.0` (`nar_en_3bb523d`, `nar_ko_167394a4`).
- No files outside `audio/inbox/voice/` and `tasks/gemini-voice-08-report.md` were modified.
