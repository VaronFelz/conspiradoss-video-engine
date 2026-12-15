# Code-Driven Animated Vertical Videos

A small production engine for making animated vertical videos (1080×1920,
60 fps) entirely with code — [Remotion](https://www.remotion.dev) + React +
TypeScript — built by an independent creator in the Dominican Republic for
Spanish-language short-form content.

Instead of editing timelines by hand, each video is a React component. The
narration is the clock: the voice track is aligned word by word locally, and
every visual beat is triggered by the exact word that mentions it
(`cue("palabra")`), so image and voice stay in sync even if the recording
changes.

## What it does

- **Hand-drawn-style characters that interact with each other** and with
  their environment — pushing, grabbing props from each other's hands,
  reacting, pointing — not static mascots in a corner. Two recurring leads
  (a believer/investigator and a skeptic who brings the official version)
  plus a rotating supporting cast per scene.
- **Karaoke subtitles** synchronized word by word with the voice, with
  keyword highlighting, placed in the bottom safe zone so platform UI never
  covers them.
- **Local voice alignment** with
  [faster-whisper](https://github.com/SYSTRAN/faster-whisper)
  (`tools/alinear.py`): transcribes the recording, matches what was heard
  against the script, and outputs per-word timestamps. No paid APIs.
- **Fast scene turnover**: a significant visual change every few seconds,
  virtual camera moves, kinetic typography, and an explosive hook from
  frame zero.
- Renders at **1080×1920, 60 fps**, voice mastered around −14 LUFS with
  low background music underneath.

## Videos produced with this system

A conspiracy-theory shorts series (theory + cited "evidence" + official
version + closing debate question), published on Facebook/YouTube/TikTok:

1. Los Simpson predijeron el futuro (The Simpsons predictions)
2. Las pirámides (the pyramids)
3. Artistas que siguen vivos (artists who "are still alive")
4. Las conspiraciones del 11-S (9/11 conspiracies)
5. El Triángulo de las Bermudas (Bermuda Triangle)
6. Los reptilianos (reptilians) — scene code included in this repo

## Repository layout

```
src/
  engine/            Shared engine: voice clock (useVoz/cue), karaoke
                     subtitles, safe zones, root composition
  scenes/
    reptilianos/     Full scene code for the latest video (~1,500 lines,
                     10 scenes, 2 leads + supporting cast)
tools/
  alinear.py         Word-level voice/script alignment (faster-whisper)
examples/            Fictional sample script + alignment output format
```

## How to run

```bash
npm install
```

Each video is a project folder with a `video.tsx` scene component, a
`video.json` (size, fps, duration, subtitle style), a `palabras.json`
(word timestamps from `tools/alinear.py`) and a `public/` folder with the
voice track, music and fonts. The engine root composition
(`src/engine/Raiz.tsx`) receives that data as props; render with the
Remotion renderer, e.g. in ~20 s segments for low-memory machines, then
concatenate and master the audio (voice at 1.0, music low, loudnorm to
−14 LUFS).

Align a voice recording with its script:

```bash
pip install faster-whisper numpy   # plus ffmpeg on PATH
python tools/alinear.py voz.mp3 guion.txt palabras.json
```

## En español

Motor de producción de videos verticales animados por código
(Remotion/React/TypeScript): personajes dibujitos que interactúan entre
ellos y con el entorno, subtítulos karaoke sincronizados palabra a palabra
con la voz, alineación local con faster-whisper y render 1080×1920 a
60 fps. Creado por un creador independiente dominicano para contenido en
español; la idea es que otros creadores pequeños puedan producir video
animado de calidad sin editores caros ni plantillas genéricas.

## License

MIT — see [LICENSE](LICENSE).
