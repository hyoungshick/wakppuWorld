# Delivery Report — gemini-voice-07

- **Task:** `tasks/gemini-voice-07.md` (one rewritten opening line, one boss line, rewritten name lines, and Practice Path tips)
- **Branch:** `gemini/voice-07`
- **TTS System / Model:** Gemini Native TTS (`text_to_speech:generate_speech`, 24 kHz 16-bit mono WAV)
- **Voice:** `Achernar` (matching `gemini-voice-06`)

## Delivered Files & Verification

- **Files delivered (`audio/inbox/voice/`):** **34 files** total (**17 English**, **17 Korean**), matching 100% of `narration/todo.json`.
- **Audio specs:** All 34 files verified as dry 24 kHz, 16-bit mono WAV with no music or effects. One file (`nar_en_91651928`) had `0.20 s` trailing silence and was trimmed to `0.08 s` with a `10 ms` fade; all 34 files have `<= 0.14 s` silence at each end (strictly within the `<= 0.2 s` limit).

## Style Prompts Used by Group

### 1. Storybook Polite Lines (`book.open.4`, `book.end.0`)
- **English (`nar_en_8abd719e`, `nar_en_7f29a2b4`):**
  > Speak like a young adult quietly telling a close friend a story late at night, sitting close to the microphone. Slower, softer, warm, completely natural and understated with real human cadence. No cheering, no sing-song, no exaggerated pitch, no announcer energy, and do not end lines on an artificial rising note. Make a short, gentle pause at the ellipsis and periods.
- **Korean (`nar_ko_21d6af01`, `nar_ko_f675c5e3`):**
  > 가까운 친구에게 밤에 조용히 이야기를 들려주는 20대 화자처럼, 마이크 가까이에서 조금 더 천천히, 부드럽고 나지막하게 말해 주세요. 과장된 억양이나 아나운서·동화 구연 톤 없이 담백하고 실제 사람처럼 자연스럽게 읽되, 적혀 있는 '~습니다' 어미를 차분하고 따뜻하게 내려 주세요. 마침표와 말줄임표에서는 부드럽고 짧은 호흡을 두세요.

### 2. Opening-Demo Casual Story Lines (`book.intro.2`, `book.intro.3`)
- **English (`nar_en_6a6a0aff`, `nar_en_eaa2c8a3`):**
  > Speak like a young adult quietly telling a close friend a story late at night, sitting close to the microphone. Slower, softer, warm, completely natural and understated with real human cadence. No cheering, no sing-song, no exaggerated pitch, no announcer energy, and do not end lines on an artificial rising note. Make a short, gentle pause at the ellipsis and periods.
- **Korean (`nar_ko_86fb1293`, `nar_ko_108d8a7c`):**
  > 가까운 친구에게 방금 있었던 일을 마이크 가까이에서 조용히 들려주는 20대 화자처럼, 조금 더 천천히, 부드럽고 나지막하게 일상 구어체 표준어로 말해 주세요. 과장된 억양이나 노래하듯 오르내리는 톤, 아나운서·동화 구연·어린이 방송 느낌 없이 담백하고 차분하게, '~어', '~야' 어미도 부드럽고 자연스럽게 내려 주세요. 마침표와 말줄임표에서는 부드럽고 짧은 호흡을 두세요.

### 3. World 2 Boss Intro (`b2.start.0` — Take 2)
- **English (`nar_en_d6d4c6ce`):**
  > Speak like a young adult quietly telling a close friend what just happened, sitting close to the microphone. Completely natural, understated, conversational, real human cadence—calm and hushed, just a touch alert as you warn your friend what made that sound. No cheering, no shouting, no announcer energy, no exaggerated pitch. Leave a brief natural pause at the period.
- **Korean (`nar_ko_b807288a`):**
  > 가까운 친구에게 방금 있었던 일을 마이크 가까이에서 조용히 들려주는 20대 화자처럼, 완전히 자연스러운 일상 구어체 표준어로 말해 주세요. 목소리를 크게 키우거나 과장하지 말고, 방금 들린 소리의 정체를 나지막하고 살짝 긴장감 있게 알려 주는 담백한 톤으로 말해 주세요. 아나운서·어린이 방송 느낌 없이 자연스럽게, 마침표에서는 짧은 호흡을 두세요.

### 4. Practice Path Tips (`tut.*`, 24 files)
- **Standard Practice Tips — English (`tut.roll`, `tut.shell`, `tut.jump`, `tut.smash`, `tut.launch`, `tut.spring`, `tut.flesh`, `tut.again`, `tut.done`):**
  > Speak like a friendly, warm young adult coaching a friend live while they play, sitting close to the microphone. Clear, natural, a little upbeat, crisp and easy to follow while moving—not slow bedtime narration, and no loud announcer hype or sing-song.
- **Standard Practice Tips — Korean (`tut.roll`, `tut.shell`, `tut.jump`, `tut.smash`, `tut.launch`, `tut.spring`, `tut.flesh`, `tut.again`, `tut.done`):**
  > 게임을 처음 해 보는 친구 옆에서 마이크 가까이 대고 친절하게 알려 주는 20대 화자처럼, 자연스러운 일상 구어체 표준어로 말해 주세요. 동화 낭독보다는 조금 더 밝고 명쾌하며 따라 하기 쉽게, 따뜻하고 살짝 경쾌한 톤으로 말해 주세요. 과장된 아나운서·어린이 방송 억양 없이 담백하고 또렷하게 전달해 주세요.
- **Attack-or-Hurt Contrast (`tut.glow`, `tut.soldier`):**
  - **EN:** Added explicit contrast guidance stressing *"glow gold"* / *"Glowing, you smash it"* vs *"Not glowing, it cracks your shell"* with a brief pause between them so first-time players catch the rule on one listen.
  - **KO:** Added explicit contrast guidance stressing `'금빛으로 반짝여'` / `'반짝일 때 부딪히면 이기고'` vs `'반짝이지 않을 때 부딪히면 내가 다쳐'`.
- **Light Ouch (`tut.crack`):**
  - **EN / KO:** Added guidance to open with a light, gentle *"Ouch"* / `'아야'` (not alarmed or panicked), followed by a calm, clear explanation.

## Takes per Line

| Key | Lang | Where | Takes | Notes |
| --- | --- | --- | :---: | --- |
| `nar_en_8abd719e` | en | `book.open.4` | 1 | Matches `book.open.*` tone/pace; gentle pause at `...`. |
| `nar_ko_21d6af01` | ko | `book.open.4` | 1 | Matches `book.open.*` polite `~습니다` delivery; gentle pause at `...`. |
| `nar_en_7f29a2b4` | en | `book.end.0` | 1 | Matches `book.end.*` tone/pace; clear `Chorong`. |
| `nar_ko_f675c5e3` | ko | `book.end.0` | 1 | Matches `book.end.*` polite `~습니다` delivery. |
| `nar_en_6a6a0aff` | en | `book.intro.2` | 1 | Matches `book.intro.1` & `book.intro.3` (`-21.8 dBFS`). |
| `nar_ko_86fb1293` | ko | `book.intro.2` | 1 | Matches `book.intro.1` & `book.intro.3` (`-19.3 dBFS`). |
| `nar_en_eaa2c8a3` | en | `book.intro.3` | 1 | Matches `book.intro.*`; gentle pause at `...`. |
| `nar_ko_108d8a7c` | ko | `book.intro.3` | 1 | Matches `book.intro.*` casual `~어`; gentle pause at `...`. |
| `nar_en_d6d4c6ce` | en | `b2.start.0` | 2 | Take 1 sounded slightly bright next to `s24.exit`; Take 2 answers naturally (`-21.6 dBFS`). |
| `nar_ko_b807288a` | ko | `b2.start.0` | 2 | Take 1 sounded slightly loud next to `s24.exit`; Take 2 follows seamlessly (`-21.7 dBFS`). |
| `nar_en_67e7874e` | en | `tut.roll.0` | 1 | Clear, warm coaching delivery. |
| `nar_ko_d3e01c3a` | ko | `tut.roll.0` | 1 | Clear, warm coaching delivery. |
| `nar_en_cd241649` | en | `tut.shell.0` | 1 | Clear, warm coaching delivery. |
| `nar_ko_7a4ca90f` | ko | `tut.shell.0` | 1 | Clear, warm coaching delivery. |
| `nar_en_df39977d` | en | `tut.jump.0` | 1 | Clear, warm coaching delivery. |
| `nar_ko_cc8b9646` | ko | `tut.jump.0` | 1 | Clear, warm coaching delivery. |
| `nar_en_c324bc69` | en | `tut.smash.0` | 1 | Clear, warm coaching delivery. |
| `nar_ko_f5934cd5` | ko | `tut.smash.0` | 1 | Clear, warm coaching delivery. |
| `nar_en_8be9fc89` | en | `tut.launch.0` | 1 | Clear, warm coaching delivery. |
| `nar_ko_d5f1c1b0` | ko | `tut.launch.0` | 1 | Clear, warm coaching delivery. |
| `nar_en_8409f61c` | en | `tut.spring.0` | 1 | Clear, warm coaching delivery. |
| `nar_ko_8f6d0832` | ko | `tut.spring.0` | 1 | Clear, warm coaching delivery. |
| `nar_en_91651928` | en | `tut.glow.0` | 1 | Clear stress on `glow gold` / `Glowing`; trailing silence trimmed to `0.08 s`. |
| `nar_ko_30be8227` | ko | `tut.glow.0` | 1 | Clear stress on `금빛으로 반짝여` / `반짝일 때`. |
| `nar_en_1a7be8a2` | en | `tut.soldier.0` | 1 | Strong contrast between `Glowing, you smash it` and `Not glowing, it cracks your shell`. |
| `nar_ko_145b87e0` | ko | `tut.soldier.0` | 1 | Strong contrast between `반짝일 때 부딪히면 이기고` and `반짝이지 않을 때 부딪히면 내가 다쳐`. |
| `nar_en_a75b30e7` | en | `tut.crack.0` | 1 | Light, unalarmed `Ouch`, clear follow-up. |
| `nar_ko_9d8c875d` | ko | `tut.crack.0` | 1 | Light, unalarmed `아야`, clear follow-up. |
| `nar_en_52897ba9` | en | `tut.flesh.0` | 1 | Clear, warm coaching delivery. |
| `nar_ko_5e6fdf34` | ko | `tut.flesh.0` | 1 | Clear, warm coaching delivery. |
| `nar_en_6a9c0645` | en | `tut.again.0` | 1 | Warm, encouraging delivery. |
| `nar_ko_6693c0a5` | ko | `tut.again.0` | 1 | Warm, encouraging delivery. |
| `nar_en_3bb523d` | en | `tut.done.0` | 1 | Warm, upbeat send-off. |
| `nar_ko_167394a4` | ko | `tut.done.0` | 1 | Warm, upbeat send-off. |
