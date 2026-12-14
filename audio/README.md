# Audio

The game reads `manifest.json` in this folder when sound starts. Any sound listed there with a file that loads replaces the synthesized placeholder. Anything missing falls back to the synth, so the game always works.

`inbox/` holds raw generations delivered by Gemini (see `tasks/`). Claude picks takes, trims, loops, and levels them, puts the final files here, and registers them in the manifest.

## Manifest entries

```json
{
  "version": 1,
  "sounds": {
    "bgm_stage": { "files": ["bgm_stage.mp3"], "bpm": 126, "downbeat": 0.42, "loopStart": 0.42, "loopEnd": 61.37, "gain": 0.8 },
    "vo_jump":   { "files": ["vo_jump_1.mp3", "vo_jump_2.mp3"], "pitchVar": 0.04, "gain": 1 },
    "sting_clear": { "files": ["sting_clear.mp3"] }
  }
}
```

- `files`: one or more variants. A random one plays each time.
- `pitchVar`: random playback-rate spread so repeats sound less mechanical (default 0.04).
- `bgm_stage` only: `bpm` (playback is rate-matched to the game's 126 BPM), `downbeat` (seconds to the first bar line), `loopStart` and `loopEnd` (bar-aligned loop points in seconds). The loop starts on a bar line of the game's beat clock.
- Voice keys are `vo_` plus the phrase name used in `say()` in `index.html`: jump, jump2, yahoo, giggle, ouch, pop, wow, hehe, sad, hey, strain, sleep.

## 지금 들어 있는 음원 (gemini-audio-01에서 고름)

Gemini 보고서의 BPM은 실제와 달라서 박자 격자로 다시 쟀습니다. 스테이지 곡은 음높이를 유지한 채 126 BPM으로 늘이거나 줄였고, 마디 단위로 루프를 잡아 이음매를 겹쳐 이었습니다. 루프 앞뒤에 같은 소리를 0.3초씩 덧대어 MP3 디코더 지연이 있어도 이음매가 튀지 않게 했습니다.

| 키 | 원본 | 실제 BPM | 루프 |
|---|---|---|---|
| bgm_stage | bgm_stage_take3 (합창) | 119.98 | 16마디 |
| bgm_stage_alt1 | bgm_stage_take1 (마림바) | 120.00 | 32마디 |
| bgm_stage_alt2 | bgm_stage_take2 (우쿨렐레) | 133.00 | 32마디 |
| bgm_title | bgm_title_take1 | 박 단위 | 20.6초, 1.5초 겹침 |
| sting_clear | sting_clear_take2 | | 앞 20초, 끝 3초 줄임 |

목소리는 Gemini 추천 테이크의 앞뒤 무음을 자르고 최고치를 맞췄습니다.
