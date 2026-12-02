# Final render on your Mac ("The Warship That Stood Up")

Everything (picture, voice, word timings, sound mix) is done and committed on branch `claude/cartoon-short`.
The final render runs on a machine with a GPU; the cloud box measured 87 s/frame (about 47 h for 2K).

## 0. Requirements (once)
- macOS with Google Chrome, Node 20.19+ or 22, Python 3, ffmpeg:
  `brew install node python ffmpeg` then `python3 -m pip install numpy scipy pillow`
- Remotion downloads its own headless Chrome on the first render (about 100 MB).

## 1. Get the project
From GitHub (once the repo exists):
```
git clone -b claude/cartoon-short https://github.com/jyroscoped/cartoon-shorts.git
cd cartoon-shorts
```
or from the bundle file `cartoon-shorts.bundle`:
```
git clone -b claude/cartoon-short cartoon-shorts.bundle cartoon-shorts
cd cartoon-shorts
```

## 2. Install
```
npm install
```

## 3. Render the picture (2K, 1440x2560, 1,945 frames)
```
npx remotion render src/index.ts VasaShort out/vasa/video.mp4 --codec h264 --crf 16 --scale 1.3333 --gl=angle --concurrency=50%
```
If you see WebGL errors, try `--gl=swangle` (slower, CPU).

## 4. Mux the sound (Remotion writes a silent track, so map the mix explicitly)
```
ffmpeg -y -i out/vasa/video.mp4 -i audio/mix.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 320k -shortest out/vasa/final.mp4
```

## 5. QA (black / white / frozen / pop frames, loudness, contact sheets)
```
python3 scripts/bridge_shots.py src/videos/vasa/story.ts out/vasa/shots.json
python3 scripts/short_qa.py out/vasa/final.mp4 out/vasa/qa out/vasa/shots.json
```
Read `out/vasa/qa/report.md`. Expected: 1440x2560, 30 fps, 1945 frames, 64.833 s, about -15 LUFS, true peak <= -1 dBTP,
no black frames, white frames only at the planned flash (f125-128).

## Optional: regenerate audio or stills
- Sound: `cd audio && python3 mix.py` (writes `audio/mix.wav`, `audio/cues.md`).
- Stills: `COMP=VasaShort REMOTION_GL=angle node scripts/bridge-stills.mjs out/vasa/x_ 200,700,1500 0.5`
