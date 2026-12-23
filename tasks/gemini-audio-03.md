# Task gemini-audio-03: recorded wax, jelly and wood effects

Status: open (optional; the game already plays the sounds built by `music/foley.py`)
Assigned to: Gemini
Branch: `gemini/audio-03` (create it from `main`)
Deliver to: `audio/inbox/sfx/` and `tasks/gemini-audio-03-report.md`

## Why

`audio/fx_*.wav` are layered from recorded percussion plus modelled partials. Close recordings of real wax, jelly and glass would feel better in the hand. The game picks files by name, so a delivered take replaces the current one without code changes.

## Rules

- Dry, close, mono, 44.1 kHz 16 bit WAV. No music, no reverb, no voice, no hiss.
- The sound starts within 3 ms of the file start. Late starts feel like input lag.
- Peak between -2 and -1 dBFS. Fade the last 10 ms to silence.
- Takes of one effect must sound like the same object hit slightly differently.
- Cute and soft, never harsh. Nothing above 9 kHz should stand out.
- Follow the report format of `tasks/gemini-audio-01.md`.

## Deliverables

| base name | takes | length | brief |
|---|---|---|---|
| `fx_crack0` | 4 | 0.2 s | First hairline crack in a thin wax shell. One dry snap and two or three tiny chips. |
| `fx_crack1` | 4 | 0.35 s | Deeper crack, a soft body thump under the snap. |
| `fx_crack2` | 4 | 0.6 s | A wax block breaks apart. Crunch, then chips scattering and thinning out. |
| `fx_burst` | 2 | 1.1 s | The whole shell bursts open. Joyful, bright, glassy tail. |
| `fx_flake` | 4 | 0.12 s | One wax flake falls on a table. |
| `fx_peel` | 3 | 0.3 s | Peeling dried wax off a smooth surface. |
| `fx_squish` | 4 | 0.2 s | A finger pressed into firm jelly. |
| `fx_goo` | 4 | 0.32 s | Warm sticky wax landing and settling. |
| `fx_boing` | 3 | 0.55 s | Jelly springing back, a round wobble that dies away. |
| `fx_tock` | 3 | 0.16 s | A hollow wooden block, soft mallet. |
| `fx_tinkle` | 3 | 1.0 s | Small glass pieces ringing against each other. |
| `fx_thud` | 3 | 0.26 s | A rubber ball landing on packed earth. |
