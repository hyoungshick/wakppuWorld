# Soundtrack source

One theme (Chorong's song, 16 bars in F major) arranged per world, all at 126 BPM so the beat judgement matches the music.

- `score.py`: the notes and arrangements (title, five worlds, boss, final, ending, stings)
- `engine.py`: small sequencer that renders with FluidSynth; loops are rendered three times and the middle pass is kept so reverb tails wrap seamlessly
- `build.py`: renders, masters and encodes to `out/*.mp3`, prints loop points for `audio/manifest.json`

Needs `pip install pyfluidsynth soundfile numpy`, libfluidsynth, ffmpeg and the GeneralUser GS 2.0.3 SoundFont
(https://github.com/mrbumpy409/GeneralUser-GS, licence allows commercial music) at the path in `engine.py`.
