# Source for TikTok 01

- `index.html`, `film.js`: the animation. `seek(t)` draws any moment in seconds, so frames are exact.
- `data.js`: scene timings and the outline of Italy.
- `a/`: cutouts, fonts and paper texture.
- `tools/render.cjs`: `node tools/render.cjs <worker> <workers> 30 <frames-dir>` captures sub-frames with Playwright, run from the folder above a copy of this one named `film`.
- `tools/enc.py`: averages the sub-frames into motion blur and encodes the video.
- `tools/music.py`: builds the music and sound effects.
