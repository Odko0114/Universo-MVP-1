# Universo reel template v3 (APPROVED by Odko, 4 Dec 2026). Use exactly this.

Example: "IS IT REAL? — Stipendium Hungaricum" (26 s, 1080×1920, no voiceover).

## Structure (keep it; change topic, footage, facts, page)
| # | Scene | Frames | What happens |
|---|---|---|---|
| 0 | Hook | 72 | Big CAPS claim ON SCREEN AT FRAME 0, white flash + crash zoom + bass hit + shake; gold serif follow-up; "Is it real?" highlighter; "We checked the official source ↓" |
| 1 | Verdict | 84 | Real Universo page in phone over blurred footage, gold scan brackets, REAL / FAKE / HALF TRUE stamp slam |
| 2 | Name | 60 | Camera pushes into the page title + verified pill (gold boxes from layout.json) |
| 3-4 | Numbers | 54 + 84 | Full-bleed footage, giant serif number (DigitRoll), CAPS label with highlighter, small honest qualifier |
| 5 | Proof | 78 | Scroll-brake down the real page, highlight the section that proves it |
| 6 | The catch | 102 | Coral marker underline + 3 glass cards |
| 7 | Dates | 96 | Calendar footage, deadline → next round (say "not announced" if it isn't) |
| 8 | CTA | 78 | "Before you apply: FULL CHECKLIST" + shining universo-edu.com pill + "free · link in bio" |
| 9 | End | 72 | Universo logo + universo-edu.com + "Send this to a friend who's applying" |

## Per video
1. Facts from the official source the same day. Put `source` + `checked` in src/spec.ts.
2. Footage: free Pexels clips (vertical preferred). Download: `curl -sL $(curl -s -o /dev/null -w "%{redirect_url}" https://www.pexels.com/download/video/<ID>/)` then
   `ffmpeg -i raw.mp4 -t 9 -an -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30" -c:v libx264 -crf 20 public/b_<ID>.mp4`.
   Check a frame of every clip: wrong currency/country/year = reject. Add credits to public/CREDITS.txt.
3. Page: run the Universo server locally and capture the page that backs the claim (capture.mjs → public/sh-full.png + src/layout.json; cap2.mjs → home).
4. Edit the copy and footage for the new video in src/spec.ts only: `SPEC` (source, verdict, catch cards, captions) and `V` (every on-screen line, big numbers, clip per scene, which layout rect the zoom scene pushes into). src/Reel.tsx is the fixed template — touch it only to change the design. Check stills at the busiest frames (`npx remotion still src/index.ts Reel out/s.png --frame=N --scale=0.3 --browser-executable=<chrome-headless-shell>`).
5. Render in two halves (the box runs out of memory otherwise):
   `npx remotion render src/index.ts Reel out/a.mp4 --frames=0-389 --concurrency=1 --offthreadvideo-cache-size-in-bytes=400000000 --muted --browser-executable=<chrome-headless-shell>` and `--frames=390-779`,
   concat, then mux public/sfx.wav (regenerate SFX if timings change) with `loudnorm=I=-16:TP=-1.5`.

## Rules
Hook must be honest (true + the catch is shown). No fake urgency. Source + date on screen after the hook. Key content between y≈230 and y≈1500. Always end with logo + universo-edu.com. Add a trending sound when posting.
