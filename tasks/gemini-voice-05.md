# Task gemini-voice-05: new boss lines for the multi-part bosses

Status: open
Assigned to: Gemini
Branch: `gemini/voice-05` (create it from `main`)
Deliver to: `audio/inbox/voice/` and `tasks/gemini-voice-05-report.md`
Next step after delivery: Claude levels the files, encodes them, and adds them to `audio/manifest.json`. Until then these lines are read by the device voice.

## Why

Two stage lines changed too, because the shell can now stick to sticky walls and kick off walls. The first four bosses were rebuilt from several parts that move and break on their own: the Balloon General is now an airship with three balloons, a gondola and a shield; the Great Slurp has two arms; the Marble Serpent splits in two when a knot breaks; King Mallang fights with two giant hands. The tip lines at the start of each fight, and the lines when the fight changes, had to be rewritten.

## Lines

The 22 lines are in `narration/todo.json` (11 English, 11 Korean). Each entry has `key` (the file name to use, without extension), `lang`, `where` and `text`. Read the text exactly as written.

| where | English | Korean |
| --- | --- | --- |
| `b1.start.0` | Balloon General! A whole airship of wax! | 풍선 대장 등장! 왁스 비행선이다! |
| `b1.air.0` | Launch up from below and pop its three balloons! | 아래에서 쏘아 올라 풍선 셋을 터뜨려! |
| `b1.crash.0` | It crashed! Break the shield with a dash, or hit it from behind! | 추락했다! 질주로 방패를 깨거나 등 뒤를 쳐! |
| `b2.tip.0` | Smash its arms while they are stuck in the ground! | 팔이 땅에 박혀 있을 때 세게 부숴! |
| `b2.core.0` | No arms left! When it opens wide, hit the core! | 팔이 다 끊겼다! 입을 크게 벌리면 핵을 쏴! |
| `b3.tip.0` | Hop on the marbles and smash the glowing knots! | 구슬을 밟고 빛나는 매듭을 부숴! |
| `b3.split.0` | It split in two! Watch both heads! | 둘로 갈라졌다! 머리가 둘이야! |
| `b4.tip.0` | Break the hands while they are stuck or dizzy! | 손이 박히거나 어지러울 때 부숴! |
| `b4.crown.0` | No more hands! Bounce off the belly and smash the crown! | 손이 없다! 배를 밟고 뛰어올라 왕관을 부숴! |
| `s21.wall.0` | Jump at the sticky wall and you stick! Tap to kick your way up! | 끈적이 벽에 뛰어들면 찰싹 붙어! 그때 누르면 벽을 차고 올라! |
| `s24.chase.0` | It's rising! Kick up the sticky walls! | 차오른다! 끈적이 벽을 차고 올라! |

## Voice

Same model, same voice (`Aoede`, `en-US` and `ko-KR`) and same bright game-narrator character as gemini-voice-02, so the narrator does not change between stage lines and boss lines.

- These are said in the middle of a boss fight, so they are quick and punchy, like a coach shouting a tip. Keep each line under about 3 seconds.
- `b1.crash`, `b2.core`, `b3.split` and `b4.crown` mark a turn in the fight: start with a burst of surprise on the first phrase, then give the tip clearly.
- Pace: the same as gemini-voice-02 (English about 165 words per minute).
- Korean is 표준어, read exactly as written.

## Files

- One file per line: `audio/inbox/voice/<key>.wav` (24 kHz or higher, mono). No music, no effects, no more than 0.2 s of silence at each end.
- Listen to every take. Regenerate any take with a clipped first or last syllable or the wrong language.

## Report

Fill in `tasks/gemini-voice-05-report.md` with the model ID, voice names, the style instructions you used, the number of files for each language, and any line you could not produce. Then set this task to `Status: delivered`, commit, and push the branch. Follow the rules in `GEMINI.md`.
