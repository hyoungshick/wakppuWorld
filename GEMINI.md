# Wak & Roll (wakppuWorld): notes for Gemini

Wakppu is a cute, fast, rhythmic side-scrolling action game for smartphones, built as one HTML5 file (`index.html`). The player presses squishy ground to roll a small jelly creature (Chorong) wrapped in a wax shell, launches it on release, and smashes wax. The beat runs at 126 BPM, and releasing on the beat gives a boost, so all music must sit on that grid.

Claude (Anthropic) writes and maintains the game code. Gemini's role in this repository is to produce audio assets. Tasks for Gemini live in `tasks/` as Markdown files whose names start with `gemini-`. Do every task with `Status: open`, oldest number first, each on its own branch as the task says.

## Rules

1. Do not edit `index.html`, `README.md`, `tools/`, or anything outside the paths a task names. Audio work goes in `audio/inbox/` and the task's report file.
2. Work on the branch the task names. Do not push to `main`.
3. Never commit API keys, tokens, or `.env` files. Read the key from the `GEMINI_API_KEY` environment variable.
4. Do not name existing games, franchises, composers, or artists in generation prompts, and do not imitate a specific existing song. The sound must be original.
5. Keep every raw generation you deliver, along with the exact prompt and model ID that produced it, so Claude can reproduce or regenerate it.
6. When finished, fill in the task's report file, set the task to `Status: delivered`, commit, and push the branch.

## 설계 규칙
코드를 고치기 전에 README.md의 "설계 규칙"을 읽고 지킨다. `node tools/qa/lint.js`와 `node tools/qa/regress.js --quick`이 모두 통과해야 PR을 올린다.
