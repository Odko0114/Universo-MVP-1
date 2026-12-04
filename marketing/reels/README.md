# Universo reels — "IS IT REAL?" template

One JSON file per video in `videos/` → one finished 9:16 MP4 with voice and captions.

```bash
./setup.sh                                   # once
python3 render.py videos/<id>.json --stills  # check key frames first (out/<id>/stills.png)
python3 render.py videos/<id>.json           # full render -> out/<id>.mp4 (~30 s render)
```

## The format (keep it every time)
A claim students see online is checked against the official source.
1. **claim**: "You've seen this: “…” Is it real?" Voice starts at 0 s.
2. **verdict**: REAL / FAKE / HALF TRUE + one-line twist.
3. **title**: what it actually is.
4. **number** ×2-3: one big fact per scene, with a short qualifier.
5. **list**: the catch / who it's for.
6. **dates**: deadline or timing, honestly ("opening soon" if not announced).
7. **cta**: "Send this to a friend who…" + universo-edu.com.

Target 25-32 s, about 75-85 spoken words, a new visual every 2-4 s.

## Why (research, Dec 2026)
- Speech in the first 3 s lifts retention a lot vs music-only; text overlays add a smaller lift. So: voice + burnt-in captions.
- Instagram Reels rank mainly on watch time, then DM sends per reach, then likes; saves count too. So: tight pacing, progress bar, "send this to a friend" ending.
- Scene change every 2-3 s correlates with higher retention on faceless Shorts.
- About 1 in 3 students say they've seen misleading scholarship content on TikTok. "IS IT REAL?" + "Checked against <official source> · <date>" turns Universo's honesty into the hook.

## Rules (non-negotiable)
- Every number/date comes from the official source; put it in `source` + `checked`.
- No fake urgency, no clickbait, no exaggeration (docs/BRAND.md in universo-marketing-os). If a deadline isn't announced, say so.
- Every video links a real Universo page (`link_path`) that backs the claim.
- Keep key content between y≈250 and y≈1400 (platform buttons cover the edges).
- Video has voice only; add a trending sound at low volume inside TikTok/Instagram when posting.

## Spec fields
`id, series, claim ("line1 — line2"), source, checked, link_path, voice (af_heart), speed (1.2), scenes[]`
Scene types: `claim, verdict{verdict,sub}, title{kicker,title[2],sub}, number{prefix,value,suffix,label,small | big,label,small}, list{kicker,items[3]}, dates{rows[[label,value],…]}, cta{top}`. Every scene has `say`.
