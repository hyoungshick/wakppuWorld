# Delivery Report — gemini-voice-07

- **Task:** `tasks/gemini-voice-07.md` (one rewritten opening line and one boss line)
- **Branch:** `gemini/voice-07`
- **TTS System / Model:** Gemini Native TTS (`text_to_speech:generate_speech`, 24 kHz 16-bit mono WAV)
- **Voice:** `Achernar` (matching `gemini-voice-06`)

## Takes per Line

| Key | Lang | Where | Takes Needed | Notes |
| --- | --- | --- | --- | --- |
| `nar_en_6a6a0aff` | en | `book.intro.2` | 1 | Matched `book.intro.1` (`nar_en_5e9517f2`) and `book.intro.3` (`nar_en_cc1b66b2`) in tone, pace, and loudness (`-21.8 dBFS`). |
| `nar_ko_86fb1293` | ko | `book.intro.2` | 1 | Matched `book.intro.1` (`nar_ko_d2b6455b`) and `book.intro.3` (`nar_ko_a82644db`) in tone, pace, and loudness (`-19.3 dBFS`). |
| `nar_en_d6d4c6ce` | en | `b2.start.0` | 2 | Take 1 sounded slightly loud/bright (`-17.6 dBFS`) next to `s24.exit` (`nar_en_6c328bf4`); Take 2 (`-21.6 dBFS`) answers the hushed question naturally with a quiet, alert tone. |
| `nar_ko_b807288a` | ko | `b2.start.0` | 2 | Take 1 sounded slightly loud/punchy (`-14.6 dBFS`) next to `s24.exit` (`nar_ko_e3ee13d7`); Take 2 (`-21.7 dBFS`) follows the hushed question seamlessly with calm tension. |

## Style Prompts Used

- **`book.intro.2` (English — `nar_en_6a6a0aff`, same as `gemini-voice-06`):**
  > Speak like a young adult quietly telling a close friend a story late at night, sitting close to the microphone. Slower, softer, warm, completely natural and understated with real human cadence. No cheering, no sing-song, no exaggerated pitch, no announcer energy, and do not end lines on an artificial rising note. Leave small natural breaths and pauses at periods and ellipses.

- **`book.intro.2` (Korean — `nar_ko_86fb1293`, same as `gemini-voice-06`):**
  > 가까운 친구에게 방금 있었던 일을 마이크 가까이에서 조용히 들려주는 20대 화자처럼, 조금 더 천천히, 부드럽고 나지막하게 일상 구어체 표준어로 말해 주세요. 과장된 억양이나 노래하듯 오르내리는 톤, 아나운서·동화 구연·어린이 방송 느낌 없이 담백하고 차분하게, '~어', '~야' 어미도 부드럽고 자연스럽게 내려 주세요. 마침표와 말줄임표에서는 실제 사람처럼 자연스럽게 짧은 호흡을 두세요.

- **`b2.start.0` (English — `nar_en_d6d4c6ce`, Take 2):**
  > Speak like a young adult quietly telling a close friend what just happened, sitting close to the microphone. Completely natural, understated, conversational, real human cadence—calm and hushed, just a touch alert as you warn your friend what made that sound. No cheering, no shouting, no announcer energy, no exaggerated pitch. Leave a brief natural pause at the period.

- **`b2.start.0` (Korean — `nar_ko_b807288a`, Take 2):**
  > 가까운 친구에게 방금 있었던 일을 마이크 가까이에서 조용히 들려주는 20대 화자처럼, 완전히 자연스러운 일상 구어체 표준어로 말해 주세요. 목소리를 크게 키우거나 과장하지 말고, 방금 들린 소리의 정체를 나지막하고 살짝 긴장감 있게 알려 주는 담백한 톤으로 말해 주세요. 아나운서·어린이 방송 느낌 없이 자연스럽게, 마침표에서는 짧은 호흡을 두세요.

## Delivered Files & Verification

- **Files delivered (`audio/inbox/voice/`):** 4 files total (**2 English**, **2 Korean**), matching 100% of `narration/todo.json`.
- **Audio specs:** All 4 files verified as dry 24 kHz, 16-bit mono WAV with no music or effects. Leading silence is `0.000–0.010 s` and trailing silence is `0.020–0.140 s` (all strictly `<= 0.2 s` without trimming).
