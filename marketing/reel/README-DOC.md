# Universo reel template v4 — "Genre hook → match cut → Universo" (APPROVED 2026-12-10)

This is the ONLY reel format we post from 2026-12-10. The older "IS IT REAL?" template (`src/Reel.tsx`,
README.md) is retired for posting; keep it only as a code reference.
First approved video: `src/Doc.tsx` — "Nature documentary" (meerkats). Odko: "hook and transition is really good".

## The format (why it works)
1. **0–16 s HOOK = a genre people already watch to the end**, played completely straight and funny.
   Episode 1 was a wildlife documentary with deadpan narrator subtitles about "the international student".
   It must be entertaining for someone who has never heard of Universo. Universo is NOT named before the cut.
2. **The cut (~16 s)**: a motivated move inside the genre (zoom into the subject's eye / a door / a screen /
   a ball…) + 3-frame white flash + whoosh → we come OUT of that move inside a phone showing the real site.
3. **16–27 s PAYOFF = real universo-edu.com**, still in the genre's voice (same subtitle style, same narrator
   tone, the genre's world blurred behind the phone). Real captures only. Show what the site really does:
   search (2,899 universities), compare (fees side by side, "Not on file" instead of guessing), scholarships.
4. **27–30 s**: back to the genre for the punchline ("Finally calm.") + `universo-edu.com · free` pill.
5. **End card 2 s**: Universo mark + wordmark + domain.
30–32 s total, no voiceover (Odko dislikes AI voices) — burnt-in subtitles carry it, original synthesized music.

## Rules (non-negotiable)
- **Every episode uses a DIFFERENT hook genre.** Never repeat a genre within 4 weeks. Keep a list in memory.
  Ideas (each needs its own joke that maps onto a real student problem):
  nature documentary · cooking show / recipe ("the recipe for an affordable degree") · airport arrivals board /
  plane landing · sports replay with commentator captions · heist movie planning · true-crime "case file" ·
  weather forecast ("100% chance of deadlines") · unboxing · ASMR/satisfying (sorting, slicing) · horror-movie
  tension (opening the tuition page) · dating-show / "choose your match" · gym transformation montage ·
  auction / price reveal · nature time-lapse · old silent film with title cards · cartoon-style AI visuals.
- **No reposted copyrighted clips** (movies, celebrities, TV, other creators). Instagram cuts reach to
  non-followers for unoriginal/near-duplicate content and platforms mute/strike it. Use free Pexels footage,
  our own motion graphics, or AI-generated visuals (Kling connector). If a real trending clip is wanted, the
  legal way is the platform's own Stitch/Remix done by Odko in the app — then post only our half.
- **Honesty**: every number/claim in the Universo half must be visible on the real captured page that day.
  No invented features. Jokes in the hook may exaggerate the *student's* situation, never Universo's.
- **Quality bar = Episode 1**: full-bleed footage, warm grade, grain, serif-italic subtitles with shadow,
  subject-centred push-ins, one motivated transition, phone with real page, gold/navy brand only at the payoff.
- Check every footage clip: no wrong country, readable wrong text, watermarks, zoo fences if avoidable.
  Check stills at the busiest frames before the full render.

## How to make the next one
```bash
cd marketing/reel && npm ci
# 1. footage: find vertical clips via the built-in browser on pexels.com/search/videos/<q>/?orientation=portrait
tools/cut_footage.sh <pexels_id> <start_s> <dur_s> s0      # → public/doc/s0.mp4 (repeat per shot)
# 2. site captures (run the repo server locally: PORT=4555 node server.js in a worktree of origin/main)
node tools/cap_pages.mjs && node tools/cap_compare.mjs     # → public/doc/*.png
# 3. copy src/Doc.tsx → src/<Genre>.tsx, change the shots, subtitles, transition, timeline T; register in Root.tsx
# 4. stills first, then render in two halves (memory) and mux music
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
npx remotion still src/index.ts <Id> out/st.jpg --frame=480 --scale=0.5 --browser-executable=$B
npx remotion render src/index.ts <Id> out/a.mp4 --frames=0-474 --concurrency=1 --muted --crf=17 --browser-executable=$B
npx remotion render src/index.ts <Id> out/b.mp4 --frames=475-<end> --concurrency=1 --muted --crf=17 --browser-executable=$B
python3 tools/music_doc.py   # edit tempo/mood/cut time per genre → out/music.wav ; then ffmpeg loudnorm I=-15
# concat a+b (-c copy), add music, then a ≤10 MB posting copy (-crf 23 -maxrate 4000k) and a ~4.5 MB Drive copy (-crf 27 -maxrate 2100k)
```
Footage of episode 1 (Pexels, free licence): 37769188, 37784239, 35321957, 36800272, 37888004 (meerkats).
Footage mp4s are not committed (gitignored) — re-cut them with tools/cut_footage.sh.

## Posting (researched 2026-12-10; replace with our own analytics after ~3 weeks)
- Big studies disagree on TikTok times (Sprout: weekday afternoons; Buffer: Sunday 9am / evenings). So we
  TEST: rotate 3 windows in the AUDIENCE's local time (South Asia = PKT/IST/BST; West Africa = WAT; Maghreb =
  CET+0/1): 12:00–13:00, 18:00–20:00, 21:00–22:00. After 3 weeks keep the window with the best 3-second hold +
  shares in TikTok Studio / Instagram insights. Same video, same day on TikTok + Instagram + YouTube Shorts.
- Instagram ranks Reels by watch time, then sends per reach (DM shares), then likes. Write captions that invite
  a send ("send this to the friend with 40 tabs open"), first line = the joke, then one plain line about what
  Universo does + "link in bio". 3–5 specific hashtags. Upload clean files — never a TikTok-watermarked copy.
  When the account reaches 1,000 followers use Trial Reels to test hooks on non-followers first.
- TikTok: keyword-rich caption (study in Europe, scholarships, cheap universities), ≤5 hashtags, post native.
- YouTube Shorts: title = the joke + keyword ("Nature documentary: the international student | study in Europe").

## Episodes 2–4 (10 Dec 2026) — src/Genre.tsx
`src/Genre.tsx` is the reusable version: one `Episode` spec per reel (shots, subtitle style, transition, lines,
site copy, payoff). Subtitle styles so far: `recipe` (cooking-show card), `tv` (LIVE weather lower third),
`board` (airport split-flap). Add a style when a new genre needs one. Episodes: COOKING (Kitchen Abroad,
whisk spin → phone), WEATHER (Student Weather, lightning flash → phone), AIRPORT (Flight UNI 2027 delayed,
zoom into the plane window → phone). Music: `python3 tools/music_genre.py <cooking|weather|airport> <total>
<cut> <payoff> <end> out.wav` (frames). Footage (Pexels): cooking 12691857 7601423 38008313 8051335 40801691
6811656 8179546 · weather 40768102 31410686 12742709 39831591 30098016 · airport 30641139 35839565 13879888
34467289. Cut with -ss/-t as in the episode specs (public/g/*.mp4, gitignored).
