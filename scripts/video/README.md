# Tutorial video

A 75-second 3D film in German and English, drawn frame by frame with three.js in headless Chromium.
Every frame depends only on its time, so frames can be rendered in any order and in parallel.

| File | Purpose |
| --- | --- |
| `capture.mjs` | Phone screenshots of the site, used on the phone in the film |
| `scene.js`, `scene.css`, `scene.html` | The film itself: `renderAt(seconds)` |
| `textures.js` | Planets, moon, glows and small mesh helpers |
| `copy.js` | On-screen text with start and end times |
| `audio.py` | Synthesizes the music (numpy) |
| `render.mjs` | Renders frames and encodes them with ffmpeg |

Chapter times and the transcript for the page are in `src/lib/video.js`. Keep them in step with `copy.js`.

## Render again

Needs Node, ffmpeg, python3 with numpy, and Playwright at the path imported in `capture.mjs` and `render.mjs`.

```sh
npm install                                   # once in the repository root and once in scripts/video
npm run build && npx astro preview --port 4321   # in the repository root, leave it running

cd scripts/video
node capture.mjs http://localhost:4321/StarSigned /tmp/shots
python3 audio.py /tmp/music.wav
for l in de en; do
  node render.mjs --lang $l --shots /tmp/shots --audio /tmp/music.wav --kbps 820 --out ../../public/video/tutorial-$l.mp4
  node render.mjs --lang $l --shots /tmp/shots --stills 5.4 --poster --out ../../public/video/poster-$l.jpg
done
```

Quick checks: `--width 960` renders a small preview, `--from 18 --to 24` a part, and `--stills 4,20,40 --out sheet.jpg` a contact sheet.
If the site changes its markup, `capture.mjs` stops and names the selector that no longer matches.
