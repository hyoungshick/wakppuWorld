# 이펙트 굽기

`vfx/*.webp`는 [Eteru-ThreeJS-VFX](https://github.com/SunneV/Eteru-ThreeJS-VFX) 2026.12.23 (SunneV, Apache License 2.0)의 프리셋을 게임 색으로 바꿔 구운 16장짜리 그림이다. 그 프로그램의 코드, 글꼴, 소리는 게임에 들어 있지 않다.

| 파일 | 원본 프리셋 | 쓰는 곳 |
|---|---|---|
| blast | #327 Fire Impact | 폭탄, 폭발 |
| dust | #27 Soft Landing | 높은 데서 내려앉을 때 |
| pop | #345 Crystal Shatter | 두꺼운 왁스, 껍질 터짐, 보스 마지막 |
| quake, violet | #587 Seismic Wave | 보스 내려찍기, 구슬 뱀이 땅을 뚫을 때 |
| heal | #703 Healing Flash | 샘에서 껍질을 다시 입을 때 |

다시 굽기: 원본 저장소를 받아 `npm ci`를 한 뒤 `mcp.mjs`, `sheet.mjs`, `pack.py`의 경로를 맞추고 `node sheet.mjs "" 400`, `python3 pack.py` 순서로 돌린다. 칸 크기가 바뀌면 `fxsheet.js`의 `cw`, `ch`도 고친다.
