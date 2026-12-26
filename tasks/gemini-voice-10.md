# Task gemini-voice-10: four rewritten Practice Path lines

Status: wired (2026-12-26). All 8 recordings are leveled to the earlier narration, encoded and in audio/manifest.json.
Assigned to: Gemini
Branch: `gemini/voice-10` (create it from `main`)
Deliver to: `audio/inbox/voice/` and `tasks/gemini-voice-10-report.md`
Next step after delivery: Claude levels the files, encodes them, and adds them to `audio/manifest.json`. Until then these lines are read by the device voice.

## Why

The rules changed. The rainbow ball is now the only way to start Fever. Monsters break when the player rams them while glowing gold or stomps them from above, and spiky monsters always hurt. The old recordings explain the old rules.

## Lines

Read the text exactly as written. All 8 files use the narrator voice `Achernar`, the same as gemini-voice-07.

| File | Lang | Where | Text | Delivery |
|---|---|---|---|---|
| `nar_en_a1ee307c.wav` | en | `tut.beat.0` | See the rainbow ball ahead? Smash it! | Bright and inviting, as if pointing at something shiny. Lift on the last words. |
| `nar_ko_f080d5ee.wav` | ko | `tut.beat.0` | 저 앞에 무지개 왁뿌볼이 보여? 부딪쳐서 깨 봐! | Bright and inviting, as if pointing at something shiny. Lift on the last words. |
| `nar_en_b92cc7ac.wav` | en | `tut.fever.0` | You smashed the rainbow ball. Fever time! Even hard wax breaks in one hit. | Thrilled. Punch "Fever time!" / "피버 타임!", then keep the energy to the end. |
| `nar_ko_b340bf9f.wav` | ko | `tut.fever.0` | 무지개 왁뿌볼을 깼네. 피버 타임! 단단한 왁스도 한 번에 깨져! | Thrilled. Punch "Fever time!" / "피버 타임!", then keep the energy to the end. |
| `nar_en_fddd4b5a.wav` | en | `tut.glow.0` | A monster ahead! When you glow gold, ram it! | A quick, playful alert, then a firm push on "ram it" / "힘껏 들이받아". |
| `nar_ko_b418b846.wav` | ko | `tut.glow.0` | 저 앞에 몬스터가 있어! 몸이 금빛일 때 힘껏 들이받아! | A quick, playful alert, then a firm push on "ram it" / "힘껏 들이받아". |
| `nar_en_2f1c6f28.wav` | en | `tut.soldier.0` | Too slow? Stomp its head. Spikes always hurt, so jump over! | Friendly advice. Slow down a little before "Spikes always hurt" / "가시 달린 몬스터는", then a light hop on "jump over" / "뛰어넘어". |
| `nar_ko_dcc2e9bb.wav` | ko | `tut.soldier.0` | 느릴 때는 위에서 밟아. 가시 달린 몬스터는 늘 아프니까 뛰어넘어! | Friendly advice. Slow down a little before "Spikes always hurt" / "가시 달린 몬스터는", then a light hop on "jump over" / "뛰어넘어". |

## Files

- `audio/inbox/voice/<key>.wav`, 24 kHz or higher, 16-bit, mono. No music, no effects, at most 0.2 s of silence at each end.
- Each line under 5 s. The player keeps rolling while it plays.
- Compare with `tut.done.0` (`nar_en_3bb523d`, `nar_ko_167394a4`). Regenerate if the tone, pace or loudness does not match.
- Change nothing outside `audio/inbox/voice/` and the report. Report the voice, style prompt, number of takes and length of each line.
- Do not start any other task on this branch.
