# Delivery Report — gemini-voice-09

- **Task:** `tasks/gemini-voice-09.md` (the final battle film, the fight and the ending)
- **Branch:** `gemini/voice-09`
- **TTS System / Model:** Gemini Native TTS (`text_to_speech:generate_speech`, 24 kHz 16-bit mono WAV)
- **Voices Used:**
  - **Narrator:** `Achernar` (16 files — matching `gemini-voice-06` / `07` / `08`)
  - **The Great Candle King:** `Charon` (4 files — deep, resonant voice used for both roaring `book.final.2` and trembling `book.outro.1` so it is unmistakably the same character)
  - **Chorong:** `Leda` (4 files — small, clear child-like voice for both brave `book.final.3` and warm whisper `book.outro.2`)

## Delivered Files, Voices & Takes (24 files: 12 EN, 12 KO)

| Key | Lang | Where | Role | Voice | Takes | Duration | Notes |
| --- | --- | --- | --- | --- | :---: | :---: | --- |
| `nar_en_98391753` | en | `book.final.0` | Narrator | `Achernar` | 1 | 5.34 s | Low, hushed quiet before a storm. |
| `nar_ko_4b0a7674` | ko | `book.final.0` | Narrator | `Achernar` | 1 | 7.43 s | Low, hushed quiet before a storm. |
| `nar_en_c9ffe389` | en | `book.final.1` | Narrator | `Achernar` | 1 | 7.86 s | Hushed, ending with pity rather than anger. |
| `nar_ko_9894d3b1` | ko | `book.final.1` | Narrator | `Achernar` | 1 | 9.63 s | Hushed, ending with pity rather than anger. |
| `nar_en_e0fd0687` | en | `book.final.2` | Great Candle King | `Charon` | 1 | 5.51 s | Deep, booming, greedy roar (kid-safe); leading silence trimmed to 0.08 s. |
| `nar_ko_7b304a3f` | ko | `book.final.2` | Great Candle King | `Charon` | 1 | 4.29 s | Deep, booming, greedy roar (kid-safe). |
| `nar_en_f78e357` | en | `book.final.3` | Chorong | `Leda` | 1 | 2.75 s | Small, clear child-like voice, brave and firm. |
| `nar_ko_6150caf2` | ko | `book.final.3` | Chorong | `Leda` | 1 | 2.03 s | Small, clear child-like voice, brave and firm; leading silence trimmed to 0.08 s. |
| `nar_en_547651aa` | en | `b5.start.0` | Narrator | `Achernar` | 1 | 1.15 s | Quick and tense (`< 2.2 s`). |
| `nar_ko_b902478b` | ko | `b5.start.0` | Narrator | `Achernar` | 1 | 1.21 s | Quick and tense (`< 2.2 s`). |
| `nar_en_7feebaa3` | en | `b5.tip.0` | Narrator | `Achernar` | 1 | 1.80 s | Quick and tense (`< 2.2 s`). |
| `nar_ko_8e349d46` | ko | `b5.tip.0` | Narrator | `Achernar` | 2 | 1.94 s | Take 1 was 2.43 s; Take 2 tightened to 1.94 s (`< 2.2 s`). |
| `nar_en_fe83deaa` | en | `b5.fire.0` | Narrator | `Achernar` | 1 | 2.03 s | Quick and tense (`< 2.2 s`). |
| `nar_ko_39ced593` | ko | `b5.fire.0` | Narrator | `Achernar` | 1 | 2.05 s | Quick and tense (`< 2.2 s`). |
| `nar_en_54a52db7` | en | `b5.leap.0` | Narrator | `Achernar` | 1 | 1.41 s | Quick and tense (`< 2.2 s`). |
| `nar_ko_aac4599f` | ko | `b5.leap.0` | Narrator | `Achernar` | 1 | 1.29 s | Quick and tense (`< 2.2 s`); trailing silence trimmed to 0.08 s. |
| `nar_en_3956f600` | en | `b5.clash.0` | Narrator | `Achernar` | 1 | 1.35 s | Determined rallying call (`< 2.2 s`). |
| `nar_ko_79aa3d99` | ko | `b5.clash.0` | Narrator | `Achernar` | 1 | 1.69 s | Determined rallying call (`< 2.2 s`). |
| `nar_en_b7f719fe` | en | `book.outro.1` | Great Candle King | `Charon` | 1 | 4.86 s | Same deep voice as `book.final.2`, now small, trembling, close to tears. |
| `nar_ko_990c2b32` | ko | `book.outro.1` | Great Candle King | `Charon` | 1 | 7.11 s | Same deep voice as `book.final.2`, now small, trembling, close to tears. |
| `nar_en_a127b822` | en | `book.outro.2` | Chorong | `Leda` | 1 | 4.20 s | Gentle, warm, almost a whisper; trailing silence trimmed to 0.08 s. |
| `nar_ko_6e70c31a` | ko | `book.outro.2` | Chorong | `Leda` | 1 | 3.75 s | Gentle, warm, almost a whisper. |
| `nar_en_c5c9c368` | en | `book.outro.4` | Narrator | `Achernar` | 1 | 5.35 s | Bright and genuinely moved (`-16.8 dBFS`, matching `tut.done.0`). |
| `nar_ko_baa546c4` | ko | `book.outro.4` | Narrator | `Achernar` | 1 | 4.94 s | Bright and genuinely moved (`-15.4 dBFS`, matching `tut.done.0`). |

## Style Prompts Used by Group

- **`book.final.0` / `book.final.1` (Narrator, `Achernar`):**
  - **EN:** Low, hushed young-adult close-mic narrator, quiet before a storm; `book.final.1` ending with genuine pity and sorrow rather than anger.
  - **KO:** 낮고 나지막한 20대 근접 화자 톤, 폭풍 전야의 고요한 긴장감; `book.final.1` 끝부분은 분노가 아닌 안타까움과 연민.
- **`book.final.2` (Great Candle King, `Charon`):**
  - **EN:** Deep, booming, huge resonant storybook villain voice, roaring and greedy, theatrical and kid-safe, emphasizing `"MY wax!"`.
  - **KO:** 방이 울릴 만큼 깊고 우렁찬 저음의 동화 속 대왕 포효, 욕심스럽되 아이들에게도 극적이고 재미있는 톤, `'내 왁스다!'` 강조.
- **`book.final.3` (Chorong, `Leda`):**
  - **EN:** Small, clear, bright child-like hero voice, brave, determined, and firm (not shrill).
  - **KO:** 작고 맑은 어린아이 같은 목소리, 씩씩하고 단호한 용기.
- **`b5.*` Fight Lines (Narrator, `Achernar`):**
  - **EN:** Brisk, crisp, urgent mid-battle callouts well under 2 s with minimal pauses; `b5.clash.0` delivered as an energetic, determined rallying call.
  - **KO:** 전투 중 친구에게 다급히 알려 주는 빠르고 박진감 있는 2초 이내 외침; `b5.clash.0`은 결연하고 힘찬 합심 외침 (`b5.tip.0` Take 2 tightened to 1.94 s).
- **`book.outro.1` (Great Candle King, `Charon`):**
  - **EN:** Exact same deep character voice as `book.final.2`, now small, quiet, trembling, vulnerable, and close to tears.
  - **KO:** `book.final.2`와 동일한 깊은 캐릭터 목소리지만 한없이 작아지고 떨리며 울먹이는 듯한 약한 목소리.
- **`book.outro.2` (Chorong, `Leda`):**
  - **EN:** Same small, clear child-like voice as `book.final.3`, now gentle, warm, tender, almost a quiet whisper.
  - **KO:** `book.final.3`과 동일한 맑은 아이 목소리지만 다정하고 따뜻하게 거의 속삭이듯 나지막한 위로.
- **`book.outro.4` (Narrator, `Achernar`):**
  - **EN:** Warm, bright, and genuinely moved with joy and relief, natural close-mic cadence.
  - **KO:** 밝고 따뜻하며 진심으로 벅차고 감동한 느낌의 자연스러운 구어체.

## Verification

- All 24 files verified as dry 24 kHz, 16-bit mono WAV, no music/effects.
- All 10 `b5.*` fight clips strictly under `2.2 s` (`1.15 s`–`2.05 s`).
- 4 files (`nar_en_a127b822`, `nar_en_e0fd0687`, `nar_ko_6150caf2`, `nar_ko_aac4599f`) with edge silence slightly above `0.18 s` were trimmed to `0.08 s` with a `10 ms` fade so all 24 files stay strictly within `<= 0.2 s` silence at each end.
- Narrator lines compared against `tut.done.0` (`nar_en_3bb523d`, `nar_ko_167394a4`) for tone and loudness consistency.
- No files outside `audio/inbox/voice/` and `tasks/gemini-voice-09-report.md` were modified.
