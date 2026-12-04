# Universo reel template v2 (Remotion motion graphics). Use this one.

Replaces the flat Python template in `../reels` (kept only for its voice script).

**Look:** the product's own design (navy #0B1F3A, gold #e9b949, teal "verified", Newsreader + Public Sans) and REAL captures of universo-edu.com inside a phone.
**Motion:** adapted from video-shotcraft cards (Apache-2.0, see SHOTCRAFT-LICENSE): blur-slide words, marker underline, scan-bracket-sweep ("checking the source"), score-slam verdict, DigitRoll numbers, PageCam-style push and scroll-brake into the real page with gold highlight boxes.

## Make a new video
1. Facts: verify every number and date on the official source the same day.
2. Voice: write 9 lines (claim, verdict, title, number, number, page detail, catch, dates, cta). Render each with `../reels` (kokoro `af_heart`, speed 1.2) into `public/v0..v8.wav`; put the durations in `src/spec.ts`.
3. Page: run the Universo server locally (`PORT=4555 node server.js`), point `capture.mjs` at the page that backs the claim. It hides the fixed bottom nav and writes `public/*.png` + `src/layout.json`. `cap2.mjs` captures the home page without the cookie banner.
4. Edit `src/spec.ts` (series, source, checked, verdict REAL / FAKE / HALF TRUE, catch items) and scene copy in `src/Reel.tsx` if the topic needs different labels.
5. Check stills: `npx remotion still src/index.ts Reel out/qa/f.png --frame=N --browser-executable=<chrome-headless-shell>`
6. Render: `npx remotion render src/index.ts Reel out/reel.mp4 --browser-executable=...`, then `ffmpeg -i out/reel.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5 -c:a aac final.mp4`.

SFX are synthesised (Freesound is blocked from the cloud box); regenerate `public/sfx.wav` if scene timings change.

## Rules
No clickbait, fake urgency or exaggeration. Source + date on screen. Key content between y≈230 and y≈1500 (platform buttons cover the rest). Captions always on. Ends with "Send this to a friend" + universo-edu.com. Remotion is free for teams of up to 3 people.
