# Task gemini-audio-01 Report

- **Branch:** `gemini/audio-01`
- **Delivered to:** `audio/inbox/` (79 WAV files: 7 music tracks + 36 raw voice clips + 36 pitch-shifted voice clips)
- **Format:**
  - Music: 44.1 kHz, 16-bit, stereo WAV (losslessly decoded from the 44.1 kHz AAC audio stream returned by Lyria 3.5 to avoid double-lossy transcoding; no trimming, looping, normalization, or compression applied)
  - Voice: 44.1 kHz, 16-bit, mono WAV (raw 24 kHz TTS output resampled to 44.1 kHz as `*_raw.wav`, plus pitch-shifted takes via `ffmpeg` `rubberband`)

---

## 1. Music Deliverables

Model used for all music tracks: **Google Lyria 3.5** (`music_gen:generate_music`, returned as `.mp4` containing 44.1 kHz stereo AAC audio).

### 1.1 Stage Loop (`bgm_stage`)

| File | Model ID | Duration / BPM / Key | ffmpeg Command | How It Sounds |
|---|---|---|---|---|
| `audio/inbox/bgm_stage_take1.wav` | Lyria 3.5 (`sunday_in_the_toybox.mp4`) | 123.25s / 125 BPM / C major | `ffmpeg -y -i sunday_in_the_toybox.mp4 -vn -ar 44100 -ac 2 -c:a pcm_s16le bgm_stage_take1.wav` | Bright wooden marimba lead with sparkling glockenspiel, crisp hand claps, and round bouncy bass; steady toy-box groove throughout with a playful breakdown around 77s. |
| `audio/inbox/bgm_stage_take2.wav` | Lyria 3.5 (`the_bouncing_puddle.mp4`) | 76.46s / 126 BPM / G major | `ffmpeg -y -i the_bouncing_puddle.mp4 -vn -ar 44100 -ac 2 -c:a pcm_s16le bgm_stage_take2.wav` | Locked right at 126 BPM with lively ukulele strums and plucks leading over bubbly marimba harmony, woodblock pops, and crisp claps; super tight rhythmic drive. |
| `audio/inbox/bgm_stage_take3.wav` | Lyria 3.5 (`jellybean_jump.mp4`) | 71.22s / 125 BPM / C major | `ffmpeg -y -i jellybean_jump.mp4 -vn -ar 44100 -ac 2 -c:a pcm_s16le bgm_stage_take3.wav` | Purely instrumental marimba/ukulele opening, then a tiny, high-pitched wordless nonsense chorus ("la la loo, pa pa pa") enters at ~31s with zero real words before returning to instrumental. |

**Exact Prompts & Lyrics Used:**

- **`bgm_stage_take1.wav`** (`is_instrumental: true`, `duration_seconds: 75`):
  > Cheerful, bouncy marimba-led instrumental for a cute mobile action game about a tiny jelly creature. 126 BPM, 4/4, C major, strict steady tempo with no ritardando or tempo drift. Bright wooden marimba carrying the main melody, supported by ukulele strums, sparkling glockenspiel accents, crisp hand claps, a plucky round bass, light shaker and woodblock. A simple, catchy, singable melody with playful call-and-response phrases. Warm, squishy, toy-like sound. Strong clear beat on every quarter note. No lyrics, no vocals.

- **`bgm_stage_take2.wav`** (`is_instrumental: true`, `duration_seconds: 75`):
  > Cheerful, bouncy ukulele-led instrumental for a cute mobile action game about a tiny jelly creature. 126 BPM, 4/4, G major, strict steady tempo with no ritardando or tempo drift. Bright, cheerful ukulele strumming and plucking carrying the catchy main melody, supported by wooden marimba harmony, sparkling glockenspiel accents, crisp hand claps, a plucky round bass, light shaker and woodblock. Playful call-and-response phrases. Warm, squishy, toy-like sound. Strong clear beat on every quarter note. No lyrics, no vocals.

- **`bgm_stage_take3.wav`** (`is_instrumental: false`, `duration_seconds: 75`):
  > Cheerful, bouncy music for a cute mobile action game about a tiny jelly creature. 126 BPM, 4/4, C major, strict steady tempo with no ritardando or tempo drift. Purely instrumental in the first half with bright marimba, ukulele, glockenspiel, crisp hand claps, plucky round bass, light shaker and woodblock. In the second half, a cute, tiny, playful wordless chorus joins in singing only nonsense syllables (la la loo, pa pa pa) — strictly no real words in any language. Simple, catchy, singable melody, warm, squishy, toy-like sound, strong clear beat on every quarter note.
  - **Custom `lyrics` passed:**
    ```
    [Intro - Instrumental]

    [Verse - Instrumental]

    [Chorus]
    La la loo, pa pa pa!
    Doo bee doo, la la la!
    Pa pa poo, la la loo!
    Baa baa baa, la la la!

    [Outro - Instrumental]
    ```

### 1.2 Title Theme (`bgm_title`)

| File | Model ID | Duration / BPM / Key | ffmpeg Command | How It Sounds |
|---|---|---|---|---|
| `audio/inbox/bgm_title_take1.wav` | Lyria 3.5 (`the_clockwork_garden.mp4`) | 121.25s / 100 BPM / C major | `ffmpeg -y -i the_clockwork_garden.mp4 -vn -ar 44100 -ac 2 -c:a pcm_s16le bgm_title_take1.wav` | Cozy, dreamy music box melody over warm cloud-like synth pads and gentle wooden marimba pulse; easy to cut a clean 30s loop from the B1/D3 sections. |
| `audio/inbox/bgm_title_take2.wav` | Lyria 3.5 (`paper_boat_waltz.mp4`) | 65.55s / 96 BPM / G major | `ffmpeg -y -i paper_boat_waltz.mp4 -vn -ar 44100 -ac 2 -c:a pcm_s16le bgm_title_take2.wav` | Softer, storybook music box and celesta duet with warm airy pads and delicate harp plucks; slightly slower and more lullaby-like than take 1. |

**Exact Prompts Used:**

- **`bgm_title_take1.wav`** (`is_instrumental: true`, `duration_seconds: 30`):
  > Calm, dreamy instrumental title screen music for a cute mobile puzzle-action game. 100 BPM, 4/4, C major, gentle steady pulse. Music box melody, soft warm synth pads, gentle wooden marimba mallets, delicate glockenspiel sparkles. Warm, cozy, whimsical, cheerful mood. Instrumental only, no vocals.

- **`bgm_title_take2.wav`** (`is_instrumental: true`, `duration_seconds: 30`):
  > Dreamy, gentle instrumental title theme for a cute mobile game. 96 BPM, 4/4, G major, relaxed steady pulse. Delicate music box and soft celesta trading a sweet, cozy melody over warm airy pads, gentle wooden mallets, and soft plucked harp accents. Playful yet peaceful toy-box atmosphere. Instrumental only, no vocals.

### 1.3 Clear Fanfare (`sting_clear`)

| File | Model ID | Duration / BPM / Key | ffmpeg Command | How It Sounds |
|---|---|---|---|---|
| `audio/inbox/sting_clear_take1.wav` | Lyria 3.5 (`toy_box_triumph.mp4`) | 65.39s / 125 BPM / C major | `ffmpeg -y -i toy_box_triumph.mp4 -vn -ar 44100 -ac 2 -c:a pcm_s16le sting_clear_take1.wav` | Opens immediately with a punchy 3.8s toy trumpet + brassy synth + marimba + cymbal swell victory phrase in C major, then lands into a cheerful toy-box celebration groove. |
| `audio/inbox/sting_clear_take2.wav` | Lyria 3.5 (`three_gold_stars.mp4`) | 63.44s / 126 BPM / G major | `ffmpeg -y -i three_gold_stars.mp4 -vn -ar 44100 -ac 2 -c:a pcm_s16le sting_clear_take2.wav` | Opens immediately with a sparkling 3.8s brass-synth + toy trumpet + glockenspiel + xylophone + cymbal swell fanfare at 126 BPM in G major, followed by a bouncy ukulele/marimba groove. |

**Exact Prompts Used:**

- **`sting_clear_take1.wav`** (`is_instrumental: true`, `duration_seconds: 30`):
  > Short, bright, triumphant stage-clear fanfare for a cute mobile game, 126 BPM, 4/4, C major. Immediately in the very first 3 seconds, burst open with a joyful toy trumpet and warm brassy synth fanfare phrase, bright wooden marimba mallets, sparkling glockenspiel, and a crisp cymbal swell resolving on a celebratory chord. Then continue into a cheerful, bouncy toy-box celebration groove with hand claps and plucky bass. Warm, cute, never harsh. Instrumental only, no vocals.

- **`sting_clear_take2.wav`** (`is_instrumental: true`, `duration_seconds: 30`):
  > Bright, bubbly, triumphant stage-clear fanfare for a cute mobile game, 126 BPM, 4/4, G major. Immediately in the first 3 seconds, open with a punchy, joyful brass-like synth and toy trumpet fanfare, bright glockenspiel arpeggios, xylophone mallets, and a crisp cymbal swell landing on a sparkling victory chord. Then flow into a bouncy, cheerful celebration groove with ukulele, marimba, hand claps, and plucky round bass. Warm, playful, toy-like, never harsh. Instrumental only, no vocals.

---

## 2. Chorong's Voice Deliverables (`vo_<name>`)

Model used for all voice takes: **Gemini Speech Generation (TTS)** (`text_to_speech:generate_speech`, `language_code: "en-US"`, native output 24 kHz 16-bit mono WAV).
Three prebuilt voices were varied across takes: **Leda** (youthful), **Zephyr** (bright), and **Puck** (upbeat).

**Standard `ffmpeg` commands applied to every voice take:**
- **Raw (`vo_<name>_take<N>_raw.wav`):** resampled only, no pitch or dynamics processing:
  ```bash
  ffmpeg -y -i <tts_24k_raw.wav> -ar 44100 -ac 1 -c:a pcm_s16le vo_<name>_take<N>_raw.wav
  ```
- **Pitch-shifted (`vo_<name>_take<N>.wav`):**
  - For **Leda** and **Zephyr** (+5 semitones, pitch ratio `2^(5/12) = 1.33484`):
    ```bash
    ffmpeg -y -i <tts_24k_raw.wav> -af "rubberband=pitch=1.33484:formant=shifted" -ar 44100 -ac 1 -c:a pcm_s16le vo_<name>_take<N>.wav
    ```
  - For **Puck** (+6 semitones, pitch ratio `2^(6/12) = 1.41421`, to match the tiny critter register):
    ```bash
    ffmpeg -y -i <tts_24k_raw.wav> -af "rubberband=pitch=1.41421:formant=shifted" -ar 44100 -ac 1 -c:a pcm_s16le vo_<name>_take<N>.wav
    ```

| File (Pitched + Raw Pair) | Voice | Shift | Script | Style Instruction | Duration (Raw / Pitched) | How It Sounds |
|---|---|---|---|---|---|---|
| `vo_jump_take1.wav` / `_raw.wav` | Puck | +6 st | `pwing!` | High-pitched, tiny, playful, childlike cartoon jelly critter voice, light, happy, bouncy, very short single utterance, completely dry with no background noise | 0.60s / 0.59s | Crisp, springy "pwing!" with a playful upward inflection. |
| `vo_jump_take2.wav` / `_raw.wav` | Leda | +5 st | `pwing!` | High-pitched, tiny, playful, childlike cartoon jelly critter voice, light, happy, bouncy, very short single utterance, dry with no background noise | 0.81s / 0.80s | Round, bubbly, extra-cute cartoon "pwing!" with a sweet bright tail. |
| `vo_jump_take3.wav` / `_raw.wav` | Zephyr | +5 st | `pwing!` | High-pitched, tiny, playful, childlike cartoon jelly critter voice, light, happy, bouncy, very short single utterance, dry with no background noise | 0.61s / 0.60s | Light, airy, snappy "pwing!" with clean transient attack. |
| `vo_jump2_take1.wav` / `_raw.wav` | Leda | +5 st | `ya!` | High-pitched, tiny, energetic, childlike cartoon critter voice, bright, sharp, excited launch shout, very short single utterance, dry | 0.35s / 0.35s | Sharp, punchy, adorable "ya!" right in the 0.35s sweet spot. |
| `vo_jump2_take2.wav` / `_raw.wav` | Zephyr | +5 st | `ya!` | Same as `jump2` take 1 | 0.47s / 0.47s | Bright, enthusiastic "ya!" with slightly longer ring. |
| `vo_jump2_take3.wav` / `_raw.wav` | Puck | +6 st | `ya!` | Same as `jump2` take 1 | 0.29s / 0.28s | Ultra-snappy, energetic tiny launch "ya!" under 0.3s. |
| `vo_yahoo_take1.wav` / `_raw.wav` | Leda | +5 st | `ya-hoo!` | High-pitched, tiny, thrilled, joyful childlike cartoon jelly critter voice, celebratory and bouncy, very short single utterance, completely dry | 1.43s / 1.43s | Joyful, drawn-out celebratory "ya-hoo!"; slightly long, easy to trim. |
| `vo_yahoo_take2.wav` / `_raw.wav` | Zephyr | +5 st | `ya-hoo!` | Same as `yahoo` take 1 | 1.19s / 1.18s | Bright, cheerful "ya-hoo!" with lifted second syllable. |
| `vo_yahoo_take3.wav` / `_raw.wav` | Puck | +6 st | `ya-hoo!` | Same as `yahoo` take 1 | 0.83s / 0.82s | Tight, thrilled, bouncy cartoon "ya-hoo!" closest to the 0.8s target. |
| `vo_giggle_take1.wav` / `_raw.wav` | Leda | +5 st | `he-he-het!` | High-pitched, tiny, mischievous, playful childlike cartoon jelly critter giggle, cheeky and cute, very short single utterance, completely dry | 0.47s / 0.47s | Super cheeky, crisp three-beat "he-he-het!" critter giggle. |
| `vo_giggle_take2.wav` / `_raw.wav` | Zephyr | +5 st | `he-he-het!` | Same as `giggle` take 1 | 0.41s / 0.41s | Quick, bright, mischievous tiny chuckle. |
| `vo_giggle_take3.wav` / `_raw.wav` | Puck | +6 st | `he-he-het!` | Same as `giggle` take 1 | 0.41s / 0.40s | Playful, bouncy cartoon snicker with sharp final consonant. |
| `vo_ouch_take1.wav` / `_raw.wav` | Leda | +5 st | `ow!` | High-pitched, tiny, surprised but not hurt childlike cartoon jelly critter voice, cute startled yelp, very short single utterance, completely dry | 0.45s / 0.45s | Cute, startled, round "ow!"—surprised without sounding painful. |
| `vo_ouch_take2.wav` / `_raw.wav` | Zephyr | +5 st | `ow!` | Same as `ouch` take 1 | 0.40s / 0.40s | Crisp, quick cartoon "ow!" with light comic pop. |
| `vo_ouch_take3.wav` / `_raw.wav` | Puck | +6 st | `ow!` | Same as `ouch` take 1 | 0.59s / 0.58s | Slightly wider, expressive startled "ow!". |
| `vo_pop_take1.wav` / `_raw.wav` | Leda | +5 st | `ppo-ing!` | High-pitched, tiny, relieved and bouncy childlike cartoon jelly critter voice, squishy pop sound, very short single utterance, completely dry | 0.53s / 0.52s | Elastic, relieved, super-cute "ppo-ing!" with great bouncy contour. |
| `vo_pop_take2.wav` / `_raw.wav` | Zephyr | +5 st | `ppo-ing!` | Same as `pop` take 1 | 0.55s / 0.54s | Bright, airy "ppo-ing!" with clean syllable bounce. |
| `vo_pop_take3.wav` / `_raw.wav` | Puck | +6 st | `ppo-ing!` | Same as `pop` take 1 | 0.42s / 0.41s | Compact, punchy "ppo-ing!" ideal for fast shell breaks. |
| `vo_wow_take1.wav` / `_raw.wav` | Leda | +5 st | `woo-wah!` | High-pitched, tiny, amazed and delighted childlike cartoon jelly critter voice, full of wonder, very short single utterance, completely dry | 1.09s / 1.09s | Warm, wide-eyed, delighted "woo-wah!" full of cartoon wonder. |
| `vo_wow_take2.wav` / `_raw.wav` | Zephyr | +5 st | `woo-wah!` | Same as `wow` take 1 | 1.19s / 1.18s | Bright, expressive amazed "woo-wah!" with airy rise. |
| `vo_wow_take3.wav` / `_raw.wav` | Puck | +6 st | `woo-wah!` | Same as `wow` take 1 | 0.66s / 0.65s | Compact, sparkling "woo-wah!" fitting right under 0.8s. |
| `vo_hehe_take1.wav` / `_raw.wav` | Leda | +5 st | `he-he!` | High-pitched, tiny, shy and pleased childlike cartoon jelly critter chuckle, proud and cute, very short single utterance, completely dry | 0.96s / 0.95s | Sweet, shy, pleased "he-he" with gentle trailing warmth. |
| `vo_hehe_take2.wav` / `_raw.wav` | Zephyr | +5 st | `he-he!` | Same as `hehe` take 1 | 0.46s / 0.45s | Quick, bright, proud little "he-he!" chuckle. |
| `vo_hehe_take3.wav` / `_raw.wav` | Puck | +6 st | `he-he!` | Same as `hehe` take 1 | 0.50s / 0.49s | Playful, round, pleased "he-he!" right at 0.5s. |
| `vo_sad_take1.wav` / `_raw.wav` | Leda | +5 st | `hi-iing...` | High-pitched, tiny, cute small whimper of a childlike cartoon jelly critter, mildly sad and pouty, very short single utterance, completely dry | 1.15s / 1.15s | Adorable, tiny pouty "hi-iing" whimper—cute rather than distressing. |
| `vo_sad_take2.wav` / `_raw.wav` | Zephyr | +5 st | `hi-iing...` | Same as `sad` take 1 | 1.31s / 1.31s | Softer, breathier small whimper with gentle downward droop. |
| `vo_sad_take3.wav` / `_raw.wav` | Puck | +6 st | `hi-iing...` | Same as `sad` take 1 | 0.87s / 0.86s | Shortest, tightest small whimper, closest to 0.8s. |
| `vo_hey_take1.wav` / `_raw.wav` | Leda | +5 st | `hey!` | High-pitched, tiny, snappy, rhythmic childlike cartoon jelly critter call, crisp and upbeat, very short single utterance, completely dry | 0.54s / 0.53s | Crisp, upbeat rhythmic "hey!" with clear beat attack. |
| `vo_hey_take2.wav` / `_raw.wav` | Zephyr | +5 st | `hey!` | Same as `hey` take 1 | 0.39s / 0.39s | Extra-snappy, tight 0.39s "hey!"—great for on-beat release feedback. |
| `vo_hey_take3.wav` / `_raw.wav` | Puck | +6 st | `hey!` | Same as `hey` take 1 | 0.53s / 0.52s | Punchy, cheerful cartoon "hey!" with strong presence. |
| `vo_strain_take1.wav` / `_raw.wav` | Leda | +5 st | `nnngh!` | High-pitched, tiny, cute effort grunt of a childlike cartoon jelly critter pushing playfully, adorable and strained, very short single utterance, completely dry | 0.79s / 0.79s | Cute, expressive tiny effort grunt ("nnngh!") with clear playful strain. |
| `vo_strain_take2.wav` / `_raw.wav` | Zephyr | +5 st | `nnngh!` | Same as `strain` take 1 | 0.57s / 0.57s | Shorter, tighter pushing grunt at 0.57s. |
| `vo_strain_take3.wav` / `_raw.wav` | Puck | +6 st | `nnngh!` | Same as `strain` take 1 | 1.14s / 1.13s | Longer, more dramatic comical effort squeeze. |
| `vo_sleep_take1.wav` / `_raw.wav` | Leda | +5 st | `ku-uu...` | High-pitched, tiny, soft, drowsy sleepy murmur of a childlike cartoon jelly critter dozing off, gentle and cozy, very short single utterance, completely dry | 1.66s / 1.66s | Soft, cozy drowsy sleepy murmur ("mm-hmm / ku-uu"); gentle and adorable, needs trimming if <0.8s is required. |
| `vo_sleep_take2.wav` / `_raw.wav` | Zephyr | +5 st | `ku-uu...` | Same as `sleep` take 1 | 2.25s / 2.24s | Longer, airy drowsy sigh/murmur; best trimmed to the softest syllable. |
| `vo_sleep_take3.wav` / `_raw.wav` | Puck | +6 st | `ku-uu...` | Same as `sleep` take 1 | 2.36s / 2.35s | Gentle, sleepy cartoon hum; longest of the three takes. |

---

## 3. Recommended Takes

### Music
- **`bgm_stage`:** **`bgm_stage_take2.wav`** (primary) and **`bgm_stage_take3.wav`** (alternate / second-half flavor). `take2` sits at an exact **126.0 BPM** (zero rate-matching needed) with super clear quarter-note bounce and warm ukulele/marimba interplay; `take3` adds an adorable wordless nonsense chorus in the second half with zero real words, and `take1` is a rock-solid pure marimba backup (125 BPM, easily rate-matched to 126 BPM).
- **`bgm_title`:** **`bgm_title_take1.wav`**. Its 100 BPM music box + gentle marimba pulse connects naturally to the stage music's wooden mallet timbre while staying calm and dreamy; Claude can extract a clean 30s loop from the B1 or D3 section.
- **`sting_clear`:** **`sting_clear_take2.wav`**. Exact **126.0 BPM** in G major (matching `bgm_stage_take2.wav`'s key and tempo!) with an immediate, sparkling 3.8s brass/toy-trumpet + glockenspiel + cymbal swell victory fanfare right at `0.0s`. (`take1` is equally clean in C major if paired with `bgm_stage_take1` or `take3`.)

### Voice (`vo_<name>`)
- **`vo_jump`:** `vo_jump_take2.wav` (Leda +5st) — roundest, bubbliest cartoon "pwing!"; pair with `take3` for random `pitchVar` variety.
- **`vo_jump2`:** `vo_jump2_take1.wav` (Leda +5st) & `vo_jump2_take3.wav` (Puck +6st) — ultra-snappy (0.28–0.35s) bright launch shouts.
- **`vo_yahoo`:** `vo_yahoo_take3.wav` (Puck +6st) — tightest (0.82s) and most immediately celebratory cartoon "ya-hoo!".
- **`vo_giggle`:** `vo_giggle_take1.wav` (Leda +5st) — unmistakable cheeky three-syllable "he-he-het!" giggle at 0.47s.
- **`vo_ouch`:** `vo_ouch_take1.wav` (Leda +5st) & `vo_ouch_take2.wav` (Zephyr +5st) — cute, startled, non-painful "ow!" right around 0.40–0.45s.
- **`vo_pop`:** `vo_pop_take1.wav` (Leda +5st) — best elastic, bouncy "ppo-ing!" contour for shell breaking.
- **`vo_wow`:** `vo_wow_take3.wav` (Puck +6st) — compact (0.65s) and sparkly; `take1` is great if a slightly longer amazed reaction works.
- **`vo_hehe`:** `vo_hehe_take2.wav` (Zephyr +5st) & `vo_hehe_take3.wav` (Puck +6st) — tight (0.45–0.49s), shy, proud little chuckles.
- **`vo_sad`:** `vo_sad_take1.wav` (Leda +5st) — cutest pouty whimper (`take3` is shorter at 0.86s if tighter timing is preferred).
- **`vo_hey`:** `vo_hey_take2.wav` (Zephyr +5st) — crispest 0.39s attack for exact on-beat release feedback.
- **`vo_strain`:** `vo_strain_take1.wav` (Leda +5st) & `vo_strain_take2.wav` (Zephyr +5st) — adorable effort grunts with zero real words.
- **`vo_sleep`:** `vo_sleep_take1.wav` (Leda +5st) — shortest and coziest drowsy murmur (Claude should trim leading/trailing silence or isolate one breath).

---

## 4. What Did Not Work / Caveats

1. **Initial `bgm_title_take1` prompt rejection:** The first `bgm_title_take1` prompt (which included the phrases "candle wax" and "lullaby-like") triggered an automated content filter (`GRANULAR_FINISH_REASON_PROHIBITED_INPUT_CONTENT`) in Lyria 3.5. Simplifying the prompt to focus purely on instrumentation and mood succeeded immediately with no quality loss.
2. **Tempo rounding on 3 tracks:** Lyria 3.5 generated `bgm_stage_take1`, `bgm_stage_take3`, and `sting_clear_take1` at **125.0 BPM** instead of 126.0 BPM (while `bgm_stage_take2` and `sting_clear_take2` hit **126.0 BPM** exactly). Per `audio/README.md`, `manifest.json` supports rate-matching `bgm_stage` via the `bpm` field, or Claude can time-stretch by `126/125` (+0.8%) with negligible audible effect.
3. **Duration longer than 30s on short-clip requests:** Even with `duration_seconds: 30`, Lyria 3.5 generated full 60–121s tracks for `bgm_title` and `sting_clear`. Both `sting_clear` tracks still place their full triumphant fanfare cleanly inside the first **3.8 seconds** (`0.0s–3.8s`) as requested so Claude can cut the opening 3–5s directly.
4. **Expressive voice durations above 0.8s:** Most voice clips landed cleanly in the 0.28–0.80s window, while naturally drawn-out expressions (`vo_yahoo_take1/2`, `vo_wow_take1/2`, `vo_sad_take1/2`, `vo_strain_take3`, and all `vo_sleep` takes) ran 1.0–2.3s due to trailing breath/silence or slow drowsy delivery. No files were trimmed per task rules; Claude can trim leading/trailing silence during final processing.
5. **No TTS refusals or real words:** All 36 voice generations succeeded cleanly on the first attempt with nonsense/onomatopoeic utterances only, and `bgm_stage_take3`'s chorus stayed strictly on nonsense syllables.

---

## 5. Terms of Use for Commercial Use

All assets were generated using Google's Gemini tools (Lyria 3.5 music generation and Gemini speech generation), governed by the **Google Terms of Service** (updated May 22, 2024 to incorporate AI-generated content terms, superseding the standalone Generative AI Additional Terms of Service for standard users):

- **Google Terms of Service (Your Content / Generated Content):** https://policies.google.com/terms
  - Under *Your content*, Google states that *"Some of our services allow you to generate original content. Google won't claim ownership over that content."*
- **Generative AI Additional Terms of Service (reference / archived notice):** https://policies.google.com/terms/generative-ai
  - Notes that the May 22, 2024 Google Terms of Service update covers AI-related topics (and remains applicable only where referenced by a separate business agreement).

**Practical note for release:** While Google does not claim ownership over generated outputs under the Terms of Service, Google does not provide an express third-party copyright indemnity for consumer-tier outputs, and platform/storefront AI disclosure rules (e.g., App Store / Google Play / YouTube) should be checked prior to commercial publication.
