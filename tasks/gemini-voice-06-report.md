# Delivery Report — gemini-voice-06

- **Task:** `tasks/gemini-voice-06.md` (fewer lines, a real human voice)
- **Branch:** `gemini/voice-06`
- **TTS System / Model:** Gemini Native TTS (`text_to_speech:generate_speech`, 24 kHz 16-bit mono WAV)
- **Selected Voice:** `Achernar` (single voice used across all 84 English and Korean lines)

## Audition Summary (`audio/inbox/voice/audition/`, 18 files)

Auditioned `Sulafat`, `Achernar`, and `Vindemiatrix` across `s34.freed`, `b2.defeat`, and `s43.why` in both English and Korean:

- **`Achernar` (Picked):** Most consistently human-sounding across both languages. Warm, understated, close-mic young-adult tone without announcer cadence or rising-note endings. Cleanly articulated proper nouns (`Wakppu Ball`, `왁뿌볼`, `또르`, `Chorong`, `초롱`) while keeping natural breaths and downward sentence endings (`~어`, `~야`, `~습니다`).
- **`Sulafat`:** Very soft and intimate on `s34.freed`, but occasionally overly breathy on Korean `b2.defeat` and slightly slurred `Wakppu Ball` in English `b2.defeat`.
- **`Vindemiatrix`:** Deeper, heavier register that felt slightly flatter and less intimate in Korean `s34.freed`.

## Style Prompts Used

- **English — Standard (`s24.*`, `s43.*`, `s44.*`, `s53.*`, `s54.*`, `b1.*`–`b4.*`):**
  > Speak like a young adult quietly telling a close friend what just happened, sitting close to the microphone. Completely natural, understated, conversational, real human cadence. No cheering, no sing-song, no exaggerated pitch, no announcer energy, and do not end lines on an artificial rising note. Leave small natural breaths and pauses at periods and ellipses.

- **English — Slower / Softer Story Moments (`book.*`, `s34.*`, `b5.*`):**
  > Speak like a young adult quietly telling a close friend a story late at night, sitting close to the microphone. Slower, softer, warm, completely natural and understated with real human cadence. No cheering, no sing-song, no exaggerated pitch, no announcer energy, and do not end lines on an artificial rising note. Leave small natural breaths and pauses at periods and ellipses.

- **Korean — Standard (`s24.*`, `s43.*`, `s44.*`, `s53.*`, `s54.*`, `b1.*`–`b4.*`):**
  > 가까운 친구에게 방금 있었던 일을 마이크 가까이에서 조용히 들려주는 20대 화자처럼, 완전히 자연스러운 일상 구어체 표준어로 말해 주세요. 과장된 억양이나 노래하듯 오르내리는 톤, 아나운서·동화 구연·어린이 방송 느낌 없이 담백하고 차분하게, '~어', '~야' 어미도 부드럽고 자연스럽게 내려 주세요. 마침표와 말줄임표에서는 실제 사람처럼 자연스럽게 짧은 호흡을 두세요.

- **Korean — Slower / Softer Casual Story Moments (`book.intro.*`, `book.outro.*`, `book.true.*`, `s34.*`, `b5.*`):**
  > 가까운 친구에게 방금 있었던 일을 마이크 가까이에서 조용히 들려주는 20대 화자처럼, 조금 더 천천히, 부드럽고 나지막하게 일상 구어체 표준어로 말해 주세요. 과장된 억양이나 노래하듯 오르내리는 톤, 아나운서·동화 구연·어린이 방송 느낌 없이 담백하고 차분하게, '~어', '~야' 어미도 부드럽고 자연스럽게 내려 주세요. 마침표와 말줄임표에서는 실제 사람처럼 자연스럽게 짧은 호흡을 두세요.

- **Korean — Slower / Softer Storybook Polite Lines (`book.open.*`, `book.end.*`):**
  > 가까운 친구에게 밤에 조용히 이야기를 들려주는 20대 화자처럼, 마이크 가까이에서 조금 더 천천히, 부드럽고 나지막하게 말해 주세요. 과장된 억양이나 아나운서·동화 구연 톤 없이 담백하고 실제 사람처럼 자연스럽게 읽되, 적혀 있는 '~습니다' 어미를 차분하고 따뜻하게 내려 주세요. 마침표와 말줄임표에서는 자연스럽게 짧은 호흡을 두세요.

## Delivered Files & Verification

- **Main voice lines (`audio/inbox/voice/<key>.wav`):** **84 files** total (**42 English**, **42 Korean**) matching 100% of `narration/lines.json`.
- **Audition takes (`audio/inbox/voice/audition/`):** **18 files** (3 voices × 3 lines × 2 languages).
- **Audio specs:** All 102 files verified as dry 24 kHz, 16-bit mono WAV, no music/effects. Leading/trailing silence exceeding `0.18 s` was trimmed to `0.08 s` with a `10 ms` fade (13 main files, 5 audition files) so every file stays strictly within the `<= 0.2 s` edge-silence limit.
- **Lines regenerated more than twice:** None (0). All 84 takes succeeded cleanly on the first pass and passed listening spot-checks across `book.open`, `book.end`, `book.intro`, `s34`, `s43`, `b2`, and `b5`.
