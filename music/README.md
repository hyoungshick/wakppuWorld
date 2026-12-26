# Soundtrack source

One theme (Chorong's song, 16 bars in F major) arranged per world, all at 126 BPM so the beat judgement matches the music.

- `score.py`: the notes and arrangements (title, five worlds, boss, final, ending, stings), plus eight songs with their own tunes (dash, bubble, samba, march, chase, boss2, boss3, boss4)
- `engine.py`: small sequencer that renders with FluidSynth; loops are rendered three times and the middle pass is kept so reverb tails wrap seamlessly
- `firework.py`: the fireworks of the ending, from GlobeRun's boom with added layers
- `build.py`: renders, masters and encodes to `out/*.mp3`, prints loop points for `audio/manifest.json`

Needs `pip install pyfluidsynth soundfile numpy`, libfluidsynth, ffmpeg and the GeneralUser GS 2.0.3 SoundFont
(https://github.com/mrbumpy409/GeneralUser-GS, licence allows commercial music) at the path in `engine.py`.

## Sound effects and ambience

`foley.py` builds `audio/fx_*.wav` and `audio/amb_w*.mp3` and writes their manifest entries. It layers recorded percussion and nature samples from the same soundfont (GeneralUser GS 2.0.3) with modelled wax and jelly partials. `sound.js` plays them, with the per-effect volume in `FXG`; if a file is missing the old synthesised effect plays instead.

`wax_foley.py` then replaces every wax-breaking sound (`fx_crack0..2`, `fx_snap`, `fx_burst`, `fx_flake`, `fx_tinkle`, `fx_peel`) with a thick, crumbly and slightly gooey crunch synthesised from scratch. Run it after `foley.py`; do not let `foley.py` overwrite these, its versions ring like glass.
