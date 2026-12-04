"""Universo reel template — one JSON spec in, one finished 9:16 MP4 out.

Usage:
  python3 render.py videos/<id>.json            full render -> out/<id>.mp4 (+ caption sheet)
  python3 render.py videos/<id>.json --stills   key frames only -> out/<id>/stills.png

Format ("IS IT REAL?" series), built from 2026 short-video research:
  * voice starts in the first second (speech beats music-only for retention)
  * burnt-in captions for sound-off viewers
  * a new visual every ~2-3 s, top progress bar
  * ends on a "send this to a friend" ask (sends/saves drive reach)
  * source + date checked on every frame (trust is the whole brand)
"""
import json, math, os, subprocess, sys, wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1080, 1920, 30
NAVY = (16, 35, 63); NAVY2 = (8, 18, 36); WHITE = (255, 255, 255)
SOFT = (188, 198, 214); DIM = (125, 140, 165); GOLD = (244, 190, 80)
GREEN = (72, 205, 135); RED = (238, 96, 96)
FD = "/usr/share/fonts/opentype/inter/"
HERE = os.path.dirname(os.path.abspath(__file__))
TTS = os.environ.get("UNIVERSO_TTS_DIR", os.path.join(HERE, ".tts"))
_fonts = {}


def font(weight, size):
    name = {"black": "InterDisplay-Black.otf", "bold": "InterDisplay-Bold.otf",
            "semi": "InterDisplay-SemiBold.otf", "med": "InterDisplay-Medium.otf"}[weight]
    if not os.path.exists(FD + name):
        name = "InterDisplay-Bold.otf"
    key = (name, size)
    if key not in _fonts:
        _fonts[key] = ImageFont.truetype(FD + name, size)
    return _fonts[key]


def ease(t):
    t = max(0.0, min(1.0, t)); return 1 - (1 - t) ** 3


def mix(c, a):
    return tuple(int(c[i] * a + NAVY[i] * (1 - a)) for i in range(3))


# ---------------------------------------------------------------- voice
def make_voice(spec, workdir):
    from kokoro_onnx import Kokoro
    import soundfile as sf
    k = Kokoro(os.path.join(TTS, "kokoro-v1.0.int8.onnx"), os.path.join(TTS, "voices-v1.0.bin"))
    durs = []
    for i, sc in enumerate(spec["scenes"]):
        path = os.path.join(workdir, f"v{i}.wav")
        if not os.path.exists(path):
            samples, sr = k.create(sc["say"], voice=spec.get("voice", "af_heart"),
                                   speed=spec.get("speed", 1.12), lang="en-us")
            sf.write(path, samples, sr)
        with wave.open(path) as w:
            durs.append(w.getnframes() / w.getframerate())
    return durs


# ---------------------------------------------------------------- drawing
def background(t):
    y = np.linspace(0, 1, H)[:, None, None]
    grad = (np.array(NAVY) * (1 - y) + np.array(NAVY2) * y) * np.ones((1, W, 1))
    gx, gy = W * 0.78 + 90 * math.sin(t * 0.5), H * 0.2 + 70 * math.cos(t * 0.4)
    xx, yy = np.meshgrid(np.arange(W), np.arange(H))
    d = np.sqrt((xx - gx) ** 2 + (yy - gy) ** 2)
    glow = np.clip(1 - d / 520, 0, 1)[..., None] ** 2 * np.array([40, 60, 110])
    return Image.fromarray(np.clip(grad + glow, 0, 255).astype(np.uint8))


_BG_CACHE = {}


def bg(t):
    k = round(t * 6) / 6  # glow moves slowly; 6 updates/s is smooth enough
    if k not in _BG_CACHE:
        _BG_CACHE.clear(); _BG_CACHE[k] = background(k)
    return _BG_CACHE[k].copy()


def ctext(d, y, s, f, col, a=1.0, dy=0.0):
    w = d.textlength(s, font=f); d.text(((W - w) / 2, y + dy), s, font=f, fill=mix(col, a))


def ltext(d, x, y, s, f, col, a=1.0, dy=0.0):
    d.text((x, y + dy), s, font=f, fill=mix(col, a))


def pop(t, at, dur=0.3):
    e = ease((t - at) / dur); return e, (1 - e) * 70


def fit(d, s, weight, size, maxw):
    while size > 30 and d.textlength(s, font=font(weight, size)) > maxw:
        size -= 4
    return font(weight, size)


def chrome(d, spec, t, total):
    d.rectangle([0, 0, int(W * min(1, t / total)), 12], fill=GOLD)
    f = font("bold", 34); tag = spec["series"]
    w = d.textlength(tag, font=f)
    d.rounded_rectangle([60, 170, 60 + w + 48, 170 + 64], radius=32, outline=GOLD, width=3)
    d.text((84, 180), tag, font=f, fill=GOLD)
    d.text((60, 1800), "universo-edu.com", font=font("bold", 38), fill=SOFT)
    d.text((60, 1850), f"Checked against {spec['source']} · {spec['checked']}", font=font("med", 28), fill=DIM)


def captions(d, say, t, dur):
    words = say.split(); chunks = []
    i = 0
    while i < len(words):
        chunks.append(" ".join(words[i:i + 4])); i += 4
    weights = [len(c) + 6 for c in chunks]; tot = sum(weights); acc = 0
    for c, wgt in zip(chunks, weights):
        start, end = acc / tot * dur, (acc + wgt) / tot * dur; acc += wgt
        if start <= t < end or (c is chunks[-1] and t >= end):
            f = fit(d, c, "black", 64, W - 160)
            w = d.textlength(c, font=f); x = (W - w) / 2; y = 1290
            d.rounded_rectangle([x - 28, y - 14, x + w + 28, y + 88], radius=22, fill=(0, 0, 0))
            d.text((x, y), c, font=f, fill=WHITE)
            break


def check(d, x, y, ok, a, size=64):
    col = mix(GREEN if ok else RED, a); s = size
    d.ellipse([x, y, x + s, y + s], outline=col, width=6)
    if ok:
        d.line([(x + s * .25, y + s * .52), (x + s * .44, y + s * .72), (x + s * .77, y + s * .31)], fill=col, width=8)
    else:
        d.line([(x + s * .31, y + s * .31), (x + s * .69, y + s * .69)], fill=col, width=8)
        d.line([(x + s * .69, y + s * .31), (x + s * .31, y + s * .69)], fill=col, width=8)


# ---------------------------------------------------------------- scene layouts
def s_claim(d, sc, spec, t, dur):
    a, dy = pop(t, 0)
    ctext(d, 430, "You've seen this:", font("med", 58), SOFT, a, dy)
    lines = spec["claim"].split(" — ")
    lines = [("“" if j == 0 else "") + ln + ("”" if j == len(lines) - 1 else "") for j, ln in enumerate(lines)]
    y = 560; f = fit(d, max(lines, key=lambda s: d.textlength(s, font=font("black", 104))), "black", 104, W - 140)
    for j, txt in enumerate(lines):
        a, dy = pop(t, 0.1 + j * 0.2)
        ctext(d, y, txt, f, WHITE, a, dy); y += 140
    a, dy = pop(t, 0.9)
    ctext(d, y + 90, "Is it real?", font("black", 120), GOLD, a, dy)


def s_verdict(d, sc, spec, t, dur):
    e = ease(t / 0.25); scale = 1.6 - 0.6 * e
    f = font("black", int(230 * scale)); s = sc["verdict"]
    w = d.textlength(s, font=f)
    col = mix(GREEN, e)
    x, y = (W - w) / 2, 700 - (scale - 1) * 120
    d.rounded_rectangle([x - 50, y - 10, x + w + 50, y + 280 * scale], radius=36, outline=col, width=12)
    d.text((x, y), s, font=f, fill=col)
    a, dy = pop(t, 0.5)
    ctext(d, 1080, sc["sub"], font("bold", 76), WHITE, a, dy)


def s_title(d, sc, spec, t, dur):
    a, dy = pop(t, 0); ctext(d, 560, sc["kicker"], font("med", 62), SOFT, a, dy)
    for j, line in enumerate(sc["title"]):
        a, dy = pop(t, 0.2 + j * 0.15)
        ctext(d, 680 + j * 170, line, fit(d, line, "black", 150, W - 120), GOLD if j else WHITE, a, dy)
    a, dy = pop(t, 0.8); ctext(d, 1060, sc["sub"], font("med", 56), SOFT, a, dy)


def s_number(d, sc, spec, t, dur):
    if sc.get("value") is None:
        big = sc["big"]
    else:
        v = sc["value"] * ease(t / 0.7)
        big = f"{sc['prefix']}{round(v)}{sc['suffix']}"
    a, dy = pop(t, 0)
    ctext(d, 640, big, fit(d, big, "black", 260, W - 120), GOLD, a, dy)
    a, dy = pop(t, 0.25); ctext(d, 960, sc["label"], fit(d, sc["label"], "bold", 84, W - 140), WHITE, a, dy)
    a, dy = pop(t, 0.5); ctext(d, 1080, sc["small"], fit(d, sc["small"], "med", 46, W - 140), SOFT, a, dy)


def s_list(d, sc, spec, t, dur):
    a, dy = pop(t, 0); ltext(d, 90, 460, sc["kicker"] + ":", font("black", 120), GOLD, a, dy)
    step = max(0.5, (dur - 0.6) / (len(sc["items"]) + 0.5))
    for j, it in enumerate(sc["items"]):
        a, dy = pop(t, 0.4 + j * step)
        if a > 0:
            check(d, 90, 708 + j * 190 + dy, False, a)
            ltext(d, 190, 700 + j * 190, it, fit(d, it, "bold", 70, W - 260), WHITE, a, dy)


def s_dates(d, sc, spec, t, dur):
    for j, (lab, val) in enumerate(sc["rows"]):
        a, dy = pop(t, j * max(0.6, dur / 3))
        ctext(d, 540 + j * 330, lab, font("med", 62), SOFT, a, dy)
        ctext(d, 630 + j * 330, val, fit(d, val, "black", 136, W - 120), GOLD if j else WHITE, a, dy)


def s_cta(d, sc, spec, t, dur):
    a, dy = pop(t, 0); ctext(d, 500, "Send this to a friend", font("black", 92), WHITE, a, dy)
    a, dy = pop(t, 0.15); ctext(d, 615, "who wants to study abroad", font("bold", 66), SOFT, a, dy)
    a, dy = pop(t, 0.7); ctext(d, 840, sc["top"], fit(d, sc["top"], "med", 54, W - 140), SOFT, a, dy)
    a, dy = pop(t, 0.9)
    if a > 0:
        f = font("black", 92); s = "universo-edu.com"; w = d.textlength(s, font=f)
        x, y = (W - w) / 2 - 44, 940 + dy
        d.rounded_rectangle([x, y, x + w + 88, y + 150], radius=44, fill=mix(GOLD, a))
        d.text((x + 44, y + 22), s, font=f, fill=NAVY)


LAYOUTS = {"claim": s_claim, "verdict": s_verdict, "title": s_title, "number": s_number,
           "list": s_list, "dates": s_dates, "cta": s_cta}


def frame(spec, i, t, dur, start, total):
    img = bg(start + t); d = ImageDraw.Draw(img)
    LAYOUTS[spec["scenes"][i]["type"]](d, spec["scenes"][i], spec, t, dur)
    chrome(d, spec, start + t, total)
    captions(d, spec["scenes"][i]["say"], t, dur - PAD)
    return img


PAD = 0.35  # breath after each line


# ---------------------------------------------------------------- render
def render(spec_path, stills=False):
    spec = json.load(open(spec_path)); vid = spec["id"]
    work = os.path.join(HERE, "out", vid); os.makedirs(work, exist_ok=True)
    durs = [x + PAD for x in make_voice(spec, work)]
    starts = [sum(durs[:i]) for i in range(len(durs))]; total = sum(durs)
    if stills:
        shots = [frame(spec, i, min(durs[i] - 0.05, 1.6), durs[i], starts[i], total).resize((360, 640))
                 for i in range(len(durs))]
        sheet = Image.new("RGB", (360 * 5, 640 * math.ceil(len(shots) / 5)), NAVY)
        for j, s in enumerate(shots):
            sheet.paste(s, ((j % 5) * 360, (j // 5) * 640))
        sheet.save(os.path.join(work, "stills.png")); print("stills", round(total, 1), "s"); return
    files = []
    for i, dur in enumerate(durs):
        out = os.path.join(work, f"scene{i}.mp4"); tmp = out[:-4] + ".tmp.mp4"
        p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
                              "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "18",
                              "-preset", "veryfast", "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
        for k in range(round(dur * FPS)):
            p.stdin.write(frame(spec, i, k / FPS, dur, starts[i], total).tobytes())
        p.stdin.close(); assert p.wait() == 0; os.replace(tmp, out); files.append(out)
    # voice track: each line + pad, normalised for phones
    import soundfile as sf
    parts = []
    for i, dur in enumerate(durs):
        s, sr = sf.read(os.path.join(work, f"v{i}.wav")); n = round(dur * sr)
        parts.append(np.pad(s, (0, max(0, n - len(s))))[:n])
    sf.write(os.path.join(work, "voice.wav"), np.concatenate(parts), sr)
    with open(os.path.join(work, "list.txt"), "w") as f:
        f.writelines(f"file '{x}'\n" for x in files)
    silent = os.path.join(work, "video.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i",
                    os.path.join(work, "list.txt"), "-c", "copy", silent], check=True)
    final = os.path.join(HERE, "out", f"{vid}.mp4"); tmp = final[:-4] + ".tmp.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", silent, "-i", os.path.join(work, "voice.wav"),
                    "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-af", "loudnorm=I=-14:TP=-1.5",
                    "-c:a", "aac", "-b:a", "192k", "-shortest", tmp], check=True)
    os.replace(tmp, final); print(final, round(total, 1), "s")


if __name__ == "__main__":
    render(sys.argv[1], stills="--stills" in sys.argv)
