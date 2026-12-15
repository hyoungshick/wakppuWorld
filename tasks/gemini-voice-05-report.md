# Task gemini-voice-05 Report

- **Branch:** `gemini/voice-05`
- **Delivered to:** `audio/inbox/voice/`
- **Files delivered:** **117 / 117** (`11` English + `106` Korean), total size ~19 MB
- **Lines not produced:** None (`0` missing, `0` failed; one transient backend retry on `nar_ko_54d99727` succeeded cleanly on retry)
- **Format:** 24 kHz, 16-bit PCM, mono WAV (`audio/inbox/voice/<key>.wav`), dry with no music or effects. Two files with >0.18 s leading or trailing silence were trimmed to <=0.08 s edge padding (strictly within the <=0.2 s limit, with a 10 ms edge fade) without altering speech content or dynamics.

---

## Model & Voice Configuration

- **Model ID:** Gemini Speech Generation / TTS (same Gemini TTS production model used in `gemini-voice-01`–`03`)
- **English Narrator Voice:** `Aoede` (`language_code: "en-US"`) — consistent across all 11 English lines
- **Korean Narrator Voice:** `Aoede` (`language_code: "ko-KR"`) — consistent across all 106 Korean lines

## Style Instructions Used

### English (`en-US`)
- **Boss & danger tip lines (11 lines):**
  > Read this like the bright, playful narrator of a cute mobile action game giving a quick, punchy boss or danger call (around 165 words per minute). Start with a lively burst of surprise or excitement on the first phrase, then deliver the gameplay tip clearly and crisply. Smiling, natural, not shouting.

### Korean (`ko-KR`)
- **Standard friendly spoken game-guide lines:**
  > 귀여운 모바일 액션 게임의 밝고 다정한 가이드처럼, 친구를 응원하듯 자연스러운 구어체 표준어로 경쾌하고 또박또박 읽어 주세요. '~어', '~야', '~해' 어미가 딱딱 끊기지 않고 가볍고 자연스럽게 들리게, 뉴스나 동화책 낭독이 아닌 게임 안내 톤으로 읽어 주세요.
- **Boss & danger lines (`b*.start`, `chase`, `crash`, `split`, punchy `!` calls):**
  > 귀여운 모바일 액션 게임의 밝고 경쾌한 가이드처럼, 첫 구절에 깜짝 놀란 생생한 에너지를 싣고 이어지는 팁을 또박또박 빠르게 전해 주세요. 자연스러운 구어체 표준어로, '~어', '~야', '~해' 어미가 가볍고 자연스럽게 들리되 소리치지는 마세요.
- **Story & quiet-moment lines (`book.*`, `s11.shell`, `s34.*` quiet beats, `s54.safe/exit`, `b5.wick/why/tap`, `...` lines):**
  > 귀여운 모바일 액션 게임의 따뜻한 가이드처럼, 평소 게임 대사보다 조금 더 부드럽고 여유 있는 속도로 자연스러운 구어체 표준어로 읽어 주세요. 말줄임표나 여운이 있는 부분은 살짝 호흡을 두고 따뜻하게 표현해 주세요.

## Quality Verification

- Verified 1-to-1 key match against all 117 entries in `narration/todo.json` (`11` `en`, `106` `ko`).
- Verified every file's format (`24000 Hz`, `16-bit`, `mono`), duration (`1.80 s–3.37 s` EN, avg `2.56 s`; `0.95 s–7.52 s` KO, avg `3.39 s`), RMS/peak levels, and edge silence (`<= 0.18 s`).
- Spot-checked friendly spoken Korean (`nar_ko_2e26fb01`), English and Korean boss tips (`nar_en_2a5705a7`, `nar_ko_38f37ad`), and quiet story moments (`nar_ko_770814b6`) to confirm natural `~어`/`~야`/`~해` endings, clear tip pacing, and zero clipped first or last syllables.
