"""Original score and sound effects, performed by recorded instruments from VSCO 2 Community Edition (CC0).

  VSCO=/path/to/vsco-2-ce python3 tools/audio/render.py [music|menu|sfx]

Music loops carry real sound past both seams, so the player may loop between any two matching points and decoder
padding never makes a gap. All fight stems share one length and start together.
"""
import json, os, re, subprocess, sys, wave
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from pathlib import Path
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
LIB = Path(os.environ.get('VSCO', '/home/user/sgossner/vsco-2-ce'))
OUT = Path(__file__).resolve().parents[2] / 'public/assets/audio'
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
PRE = 0.25  # seconds of music kept before the loop and after it

@lru_cache(maxsize=700)
def load(path):
    with wave.open(str(path)) as w:
        n, ch, width, rate = w.getnframes(), w.getnchannels(), w.getsampwidth(), w.getframerate()
        raw = np.frombuffer(w.readframes(n), np.uint8)
    if width == 3: a = (raw.reshape(-1, 3)[:, 0].astype(np.int32) << 8 | raw.reshape(-1, 3)[:, 1].astype(np.int32) << 16 | raw.reshape(-1, 3)[:, 2].astype(np.int32) << 24) / 2**31
    else: a = raw.view(np.int16) / 2**15
    a = a.reshape(-1, ch).astype(np.float32)
    if ch == 1: a = np.repeat(a, 2, 1)
    if rate != SR: a = shift(a, rate / SR)
    # Recordings start with room tone; cut to just before the attack so rhythm stays tight.
    e = np.abs(a).max(1); at = int(np.argmax(e > e.max() * 0.06)); return a[max(0, at - 180):]

def shift(a, ratio):
    t = np.arange(0, len(a) - 1, ratio); i = t.astype(int); f = (t - i)[:, None]
    return (a[i] * (1 - f) + a[np.minimum(i + 1, len(a) - 1)] * f).astype(np.float32)

@lru_cache(maxsize=None)
def bank(folder, pat, soft=False):
    """midi note -> round robins of the loudest (or softest) recorded layer"""
    found = {}
    for p in sorted((LIB / folder).glob('*.wav')):
        m = re.search(r'_([A-G])(#?)(\d)(?:_|$)', p.stem + '_')
        if not m or not re.search(pat, p.name): continue
        midi = NOTE[m[1]] + bool(m[2]) + (int(m[3]) + (1 if 'Harp' in folder else 2)) * 12  # measured: the harp is labelled an octave high
        v = re.search(r'_v(\d)', p.name); found.setdefault(midi, {}).setdefault(int(v[1]) if v else 1, []).append(p)
    return {k: v[min(v) if soft else max(v)] for k, v in found.items()}

class Track:
    def __init__(self, beats, bpm, wrap=True):
        self.beat = 60 / bpm; self.n = int(round(beats * self.beat * SR)); self.wrap = wrap
        self.dry = np.zeros((self.n + SR * 9, 2), np.float32); self.count = 0; self.rng = np.random.default_rng(4)
    def put(self, a, beat, gain=1, pan=0.0):
        at = int(beat * self.beat * SR + self.rng.normal(0, 0.0035) * SR); at = max(0, at); a = a[:len(self.dry) - at]
        self.dry[at:at + len(a)] += a * gain * np.array([min(1, 1 - pan), min(1, 1 + pan)], np.float32)
    def note(self, folder, midi, beat, length, gain=1, pan=0.0, pat='', soft=False, attack=0.004, release=0.12):
        b = bank(folder, pat, soft); root = min(b, key=lambda k: abs(k - midi)); self.count += 1
        a = load(b[root][self.count % len(b[root])])
        a = a / (np.abs(a).max() + 1e-6)
        need = int((length * self.beat + release) * SR)
        a = shift(a[:int(need * 2 ** ((midi - root) / 12)) + 2000], 2 ** ((midi - root) / 12))[:need].copy()
        n = len(a); r = min(n, int(release * SR)); k = min(n, int(attack * SR)) or 1
        a[:k] *= np.linspace(0, 1, k)[:, None]; a[-r:] *= np.linspace(1, 0, r)[:, None] ** 1.6
        self.put(a, beat, gain * self.rng.uniform(.93, 1.05), pan)
    def hit(self, path, beat, gain=1, pan=0.0, rate=1.0, cut=None):
        a = load(LIB / path); a = a / np.abs(a).max()
        if rate != 1: a = shift(a, rate)
        if cut: a = a[:int(cut * SR)].copy(); a[-2000:] *= np.linspace(1, 0, 2000)[:, None]
        self.put(a, beat, gain * self.rng.uniform(.94, 1.05), pan)
    def done(self, wet=.22, room=2.0, drive=1.0):
        a = reverb(self.dry, room, wet)
        if self.wrap:
            a[:SR * 9] += a[self.n:self.n + SR * 9]; a = a[:self.n]
        return np.tanh(a * drive)

def reverb(a, seconds, wet):
    r = np.random.default_rng(9); n = int(seconds * SR); t = np.arange(n) / SR
    ir = r.normal(size=(n, 2)) * np.exp(-t * 6.9 / seconds)[:, None]
    ir = sosfilt(butter(2, [180, 5200], 'band', fs=SR, output='sos'), ir, axis=0); ir[:int(.012 * SR)] = 0
    for i, g in ((.017, .5), (.029, .38), (.043, .3)): ir[int(i * SR)] += np.array([g, g * .8]) * 12
    ir /= np.sqrt((ir ** 2).sum(0))
    return (a + wet * np.stack([fftconvolve(a[:, c], ir[:, c])[:len(a)] for c in (0, 1)], 1)).astype(np.float32)
def band(a, lo, hi):
    return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), a, axis=0)
def high(a, f): return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), a, axis=0)
def low(a, f): return sosfilt(butter(2, f, 'low', fs=SR, output='sos'), a, axis=0)

def save(name, a, loop=False, rate='112k', level=.9, norm=None):
    a = a * (level / (norm or np.abs(a).max()))
    if loop: p = int(PRE * SR); a = np.concatenate([a[-p:], a, a[:p]])
    OUT.mkdir(parents=True, exist_ok=True); f = OUT / (name + '.mp3')
    pcm = (np.clip(a, -1, 1) * 32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', rate, str(f)], input=pcm, check=True)

# ---------------------------------------------------------------- instruments
CELLO, CELLOS, CTREM = 'Strings/Cello Section/spic', 'Strings/Cello Section/susvib', 'Strings/Cello Section/trem'
VLA, VLN, VLNS, VTREM = 'Strings/Viola Section/spic', 'Strings/Violin Section/Spic', 'Strings/Violin Section/susVib', 'Strings/Violin Section/Trem'
VLAS, BASS, BASSP, BASSS = 'Strings/Viola Section/susvib', 'Strings/Solo Contrabass/Spic', 'Strings/Solo Contrabass/Pizz', 'Strings/Solo Contrabass/SusVib'
HORN, HORNST, BONE, TPT = 'Brass/F Horn/sus', 'Brass/F Horn/stac', 'Brass/Tenor Trombone/stac', 'Brass/Trumpet/stac'
FLUTE, HARP = 'Woodwinds/Flute/expvib', 'Strings/Harp'
V1 = 'VSCO 1 Percussion/'
BIG = V1 + 'drums/other/ethnic/giant/'
giant = lambda i: BIG + ['mallet/EthnicLargeMallet_hit_ff_1.wav', 'mallet/EthnicLargeMallet_hit_ff_2.wav'][i % 2]
stick = lambda i: BIG + ['sticks/EthnicLargeSticks_hit_f_1.wav', 'sticks/EthnicLargeSticks_hit_f_2.wav', 'sticks/EthnicLargeSticks_hit_mf_1.wav'][i % 3]
rim = lambda i: BIG + f'EthnicLargeStick_rimshot_{i % 3 + 1}.wav'
tenor = lambda i: V1 + f'drums/tenor/tenor_lower/tenor_{["ff_1", "ff_2", "f_1", "f_2", "mf_1", "mf_2"][i % 6]}.wav'
snare = lambda i: V1 + f'drums/snare/drum1/snare1_{["f_1", "f_2", "f_3"][i % 3]}.wav'
shaker = lambda i: V1 + f'varWood/maraca{i % 4 + 1}.wav'
GONG, CRASH = V1 + 'varMetal/Gong/gong_hit_f.wav', V1 + 'varMetal/Cymbals/susp/susp_hit_hardmall_f.wav'
KICK, KICKM = V1 + 'drums/bass/bdrum_ff_1.wav', V1 + 'drums/bass/bdrum_muted_ff_1.wav'

# ---------------------------------------------------------------- "Red Silk", the fight theme. D minor with a flat second, 3+3+2.
BPM, BARS = 138, 24
D, Eb, F, G, A, Bb, C = 50, 51, 53, 55, 57, 58, 60
roots = [D, D, Bb - 12, C - 12, D, D, G - 12, A - 12] + [Bb - 12, C - 12, D, D, Bb - 12, C - 12, F - 12, A - 12] + [G - 12, G - 12, D, D, Eb, Eb, A - 12, A - 12]
thirds = {D: 3, Bb - 12: 4, C - 12: 4, G - 12: 3, A - 12: 4, F - 12: 4, Eb: 4}
# (beat, midi, length); two eight-bar sentences and a bridge
tune = {
 'A': [(0, 74, 1.5), (1.5, 77, 1.5), (3, 79, 1), (4, 81, 2.5), (6.5, 79, .5), (7, 77, .5), (7.5, 75, .5), (8, 74, 3), (11, 70, 1), (12, 72, 1.5), (13.5, 74, .5), (14, 67, 2),
       (16, 74, 1.5), (17.5, 77, 1.5), (19, 79, 1), (20, 82, 1.5), (21.5, 81, 1.5), (23, 79, 1), (24, 79, 1.5), (25.5, 77, .5), (26, 75, 2), (28, 73, 3.5)],
 'B': [(0, 86, 2), (2, 84, 1), (3, 82, 1), (4, 84, 2.5), (6.5, 82, .5), (7, 79, 1), (8, 81, 3), (11, 77, 1), (12, 74, 2.5), (14.5, 77, .5), (15, 79, 1),
       (16, 82, 2), (18, 81, 1), (19, 79, 1), (20, 79, 2.5), (22.5, 77, .5), (23, 76, 1), (24, 77, 2), (26, 81, 2), (28, 85, 3.5)],
}
def stem_pulse():
    t = Track(BARS * 4, BPM); k = 0
    for bar in range(BARS):
        b = bar * 4; r = roots[bar]
        for i, (p, g) in enumerate([(0, 1), (1.5, .72), (3, .8)]): t.hit(giant(k), b + p, g * .95, 0, .92); k += 1
        if bar % 2: [t.hit(stick(j), b + 3.5 + j * .25, .4 + j * .12, .15) for j in range(2)]
        if bar % 8 == 7: [t.hit(tenor(j), b + 2 + j * .25, .34 + j * .07, (-1) ** j * .3) for j in range(8)]
        if bar % 8 == 0: t.hit(GONG, b, .3, -.1); t.hit(CRASH, b, .26, .25)
        for i, p in enumerate([0, .5, 1, 1.5, 2, 2.5, 3, 3.5]):
            acc = p in (0, 1.5, 3); m = r - 12 if acc else r
            t.note(BASS, max(28, m - 12) if m > 40 else m, b + p, .32, .5 if acc else .3, .1); t.note(CELLO, m, b + p, .34, .5 if acc else .3, .22)
    return t.done(.17, 1.7)
def stem_drive():
    t = Track(BARS * 4, BPM)
    for bar in range(BARS):
        b, r = bar * 4, roots[bar] + 12; th = thirds[roots[bar]]
        cell = [0, 7, 12, 7, 12 + th, 12, 7, 12, 0, 7, 12, 12 + th, 14 if th == 3 else 16, 12, 7, 5 if bar % 4 == 3 else 7]
        for i, n in enumerate(cell):
            acc = i in (0, 6, 12); t.note(VLA, r + n - (12 if r + n > 76 else 0), b + i / 4, .2, .46 if acc else .24, -.28)
            if bar >= 8 or i % 2 == 0: t.note(VLN, r + n + 12 - (12 if r + n > 74 else 0), b + i / 4, .18, .3 if acc else .15, -.42)
        for i in range(16): t.hit(shaker(i), b + i / 4, .15 if i % 4 == 2 else .07, .45, 1.1, .16)
        for p, g in [(1, .32), (3, .36)] + ([(3.75, .16)] if bar % 2 else []): t.hit(snare(bar), b + p, g, .06, .94)
        for p in ([.75, 2.25] if bar % 2 else [.75, 2.5, 2.75]): t.hit(rim(bar), b + p, .24, -.35)
    return t.done(.18, 1.5)
def stem_lead():
    t = Track(BARS * 4, BPM)
    for part, at in (('A', 0), ('B', 32)):
        for beat, m, n in tune[part]:
            t.note(VLNS, m, at + beat, n * .97, .5, -.3, attack=.03, release=.2); t.note(VLNS, m - 12, at + beat, n * .97, .3, -.12, attack=.03, release=.2)
            t.note(FLUTE, m, at + beat, n * .95, .3, .3, attack=.02, release=.18)
            if part == 'B': t.note(HORN, m - 24, at + beat, n * .97, .4, .24, attack=.02, release=.2)
    for bar in range(BARS):
        b, r = bar * 4, roots[bar] + 12; th = thirds[roots[bar]]
        stab = [(0, 1), (1.5, .8)] if bar % 2 == 0 else [(0, .9), (2.5, .7), (3, .9)]
        if bar >= 16: stab = [(0, 1), (.75, .7), (1.5, .9), (3, 1)]
        for p, g in stab:
            for n, pan in ((0, .3), (7, .36), (th, .22)):
                m = r + n; m -= 12 if m > 70 else 0
                t.note(BONE, m - 12, b + p, .42, .34 * g, pan); t.note(HORNST, m, b + p, .42, .3 * g, .1)
            if bar >= 16: t.note(TPT, r + th + (12 if r < 60 else 0), b + p, .3, .24 * g, .44)
    # Bridge: low strings climb while the brass hammers
    for i, m in enumerate([55, 57, 58, 60, 62, 60, 62, 65, 63, 65, 67, 70, 69, 70, 73, 76]): t.note(CELLOS, m, 64 + i * 2, 1.95, .5, .2, attack=.05, release=.2); t.note(VLNS, m + 12, 64 + i * 2, 1.95, .36, -.3, attack=.05, release=.2)
    return t.done(.27, 2.2)
def stem_danger():
    t = Track(BARS * 4, BPM)
    for bar in range(0, BARS, 2):
        r, b = roots[bar] + 12, bar * 4
        for m, pan in ((r + 12, -.4), (r + 13 if bar % 8 == 6 else r + 19, .1)): t.note(VTREM, m, b, 7.9, .32, pan, attack=.3, release=.4)
        t.note(CTREM, r - 12, b, 7.9, .42, .3, attack=.3, release=.4)
    for bar in range(BARS):
        for i in range(8): t.hit(KICKM, bar * 4 + i / 2, .5 if i % 2 == 0 else .26, 0, 1.05, .4)
        for i in (0.5, 1, 2, 2.5, 3.25, 3.5, 3.75): t.hit(tenor(int(i * 4)), bar * 4 + i, .3, .3 if i % 1 else -.3)
    return t.done(.22, 1.9)
def music():
    names = ['pulse', 'drive', 'lead', 'danger']
    with ProcessPoolExecutor(4) as ex: parts = list(ex.map(run, ['stem_' + n for n in names]))
    # One gain for the whole set: the balance is written in the score, not left to each file's peak.
    peak = np.abs(parts[0] + parts[1] + parts[2]).max()
    for n, p in zip(names, parts): save('fight-' + n, p, True, '96k', .86, peak)
def run(name): return globals()[name]()

def menu():
    """"Before the Wind": harp, solo flute and low strings at a walking pace."""
    t = Track(64, 76); prog = [(50, 3), (46, 4), (53, 4), (48, 4), (50, 3), (43, 3), (51, 4), (45, 4)] * 2
    for bar, (r, th) in enumerate(prog):
        b = bar * 4
        for i, n in enumerate([0, 7, 12, 12 + th, 19, 12 + th, 12, 7]): t.note(HARP, r + n, b + i / 2, 2.4, .42 if i == 0 else .27, -.3 + i * .08, release=.7)
        for m, pan in ((r - 12, .2), (r + 7, .3)): t.note(CELLOS, m, b, 3.98, .24, pan, soft=True, attack=.35, release=.6)
        if bar >= 8: t.note(VLAS, r + 12 + th, b, 3.98, .19, -.2, soft=True, attack=.5, release=.7); t.note(VLNS, r + 24, b, 3.98, .15, -.4, soft=True, attack=.6, release=.7)
        if bar % 4 == 0: t.hit(V1 + 'varMetal/Gong/gong_hit_pp.wav', b, .3, 0, .9)
        if bar % 2 == 0: t.hit(BIG + 'hand/EthnicLargeHand_hit_mp_1.wav', b, .34); t.hit(BIG + 'hand/EthnicLargeHand_hit_p_1.wav', b + 2.5, .3)
    air = [(0, 74, 3), (3, 77, 1), (4, 74, 2), (6, 70, 2), (8, 72, 3), (11, 69, 1), (12, 67, 3.5), (16, 74, 2), (18, 77, 2), (20, 82, 2.5), (22.5, 79, 1.5), (24, 75, 2), (26, 79, 2), (28, 76, 3.6)]
    for rep in (0, 32):
        for b, m, n in air: t.note(FLUTE, m, rep + b, n * .97, .36, .12, attack=.04, release=.3)
    for b, m, n in air[7:]: t.note(VLNS, m - 12, 32 + b, n * .97, .24, -.3, attack=.12, release=.4)
    save('menu', t.done(.42, 3.0), True, '96k', .8)

# ---------------------------------------------------------------- effects: every one starts from a recording
class Fx:
    def __init__(self, seconds): self.a = np.zeros((int(seconds * SR), 2), np.float32); self.r = np.random.default_rng(int(seconds * 1000))
    def add(self, path, at=0, gain=1, rate=1.0, cut=None, lo=None, hi=None, fade=.06, pan=0, start=0):
        a = load(LIB / path)[int(start * SR):]; a = a / (np.abs(a).max() + 1e-6)
        if rate != 1: a = shift(a, rate)
        if cut: a = a[:int(cut * SR)]
        if lo: a = high(a, lo)
        if hi: a = low(a, hi)
        i = int(at * SR); a = np.array(a[:len(self.a) - i]); n = min(len(a), int(fade * SR)); a[-n:] *= np.linspace(1, 0, n)[:, None]
        self.a[i:i + len(a)] += (a * gain * np.array([min(1, 1 - pan), min(1, 1 + pan)])).astype(np.float32); return self
    def air(self, at, length, gain, f0, f1, shape=2.0):
        """Air moved by cloth or a limb: noise whose colour follows the speed of the swing."""
        n = int(length * SR); x = self.r.normal(size=(n, 2)); t = np.linspace(0, 1, n); env = (np.sin(np.pi * t ** .6) ** shape)[:, None]
        steps = 8; out = np.zeros_like(x)
        for k in range(steps):
            f = f0 * (f1 / f0) ** (k / (steps - 1)); w = np.clip(1 - np.abs(t * (steps - 1) - k), 0, 1)[:, None]; out += band(x, f * .7, min(18000, f * 1.6)) * w
        i = int(at * SR); out = (out * env * gain * .8)[:len(self.a) - i]; self.a[i:i + len(out)] += out.astype(np.float32); return self
    def save(self, name, level=.9, wet=.08, room=.5, drive=1.5):
        a = reverb(self.a, room, wet); a = np.tanh(a / np.abs(a).max() * drive); n = int(.02 * SR); a[-n:] *= np.linspace(1, 0, n)[:, None]; save(name, a, False, '96k', level)

def sfx():
    slap, body, wood = BIG + 'hand/EthnicLargeHand_hit_ff_1.wav', KICKM, V1 + 'varWood/claves_ff.wav'
    clash = 'VSCO 1 Percussion/varMetal/Cymbals/clash'; clash = next(str(p.relative_to(LIB)) for p in sorted((LIB / clash).glob('*.wav')))
    scrape = V1 + 'varMetal/Cymbals/susp/susp_FX_scrape_1.wav'; anvil = next(str(p.relative_to(LIB)) for p in sorted((LIB / 'Percussion').glob('Anvil*.wav')))
    brush = BIG + 'hand/EthnicLargeHand_brush_1.wav'
    for i in range(3):
        k = 1 + (i - 1) * .07
        Fx(.34).add(slap, 0, 1, 1.7 * k, .16, 160).add(snare(i), 0, .55, 1.25 * k, .09, 500, 7000).add(body, 0, .8, 1.5 * k, .2).air(0, .06, .4, 2500, 900).save(f'hit-light-{i}', .72)
        Fx(.5).add(slap, 0, 1, 1.25 * k, .22, 90).add(body, 0, 1, 1.1 * k, .34).add(snare(i + 1), .002, .6, .95 * k, .13, 300, 6000).add(tenor(i), .004, .5, .8 * k, .3).save(f'hit-mid-{i}', .85, drive=1.9)
        Fx(1.1).add(KICK, 0, 1, .92 * k, .9).add(slap, 0, .9, .9 * k, .35).add(rim(i), 0, .7, .8 * k, .2).add(giant(i), .004, 1, .8 * k, .9).add(CRASH, .01, .12, 1.3, .5, 2500).save(f'hit-heavy-{i}', .95, .16, 1.1, 2.3)
        Fx(.3).air(0, .19 + i * .02, 1, 420 * k, 1500 * k).save(f'swing-light-{i}', .3, .02, drive=1)
        Fx(.42).air(0, .3 + i * .02, 1, 230 * k, 1050 * k, 2.4).add(brush, .02, .3, 1.3, .24).save(f'swing-heavy-{i}', .42, .03, drive=1)
        Fx(.16).add(BIG + 'hand/EthnicLargeHand_hit_p_1.wav', 0, 1, 2.1 * k, .09, 120, 3500).add(brush, 0, .22, 2.2 * k, .08, 900).save(f'step-{i}', .26, .03, drive=1)
    Fx(.4).add(BIG + 'hand/EthnicLargeHand_hit_mp_1.wav', 0, 1, 1.25, .28, 60, 2800).add(brush, 0, .4, 1.4, .2).save('land', .5)
    Fx(.36).air(0, .24, .8, 300, 950).add(brush, 0, .45, 1.6, .16).save('jump', .34, .03, drive=1)
    Fx(.42).air(0, .32, 1, 700, 260, 1.4).add(brush, 0, .4, 1.1, .3).save('dash', .46, .04, drive=1)
    Fx(.4).add(wood, 0, .7, .62, .14).add(slap, 0, 1, 1.05, .2, 100, 2600).add(body, 0, .7, 1.25, .2).save('block', .66)
    Fx(1.5).add(anvil, 0, .7, 1.35, 1.3).add(clash, 0, .4, 1.25, .8, 1200).add(wood, 0, .5, 1, .12).save('parry', .72, .2, 1.4, 1.2)
    # Silk: a rope of cloth cracking, tightening, letting go
    Fx(.55).air(0, .3, 1, 500, 3400, 1.6).add(brush, 0, .5, 1.9, .2).add(rim(1), .17, .28, 1.7, .07, 1200).save('scarf-throw', .55, .05, drive=1.2)
    Fx(.5).add(rim(0), 0, .8, 1.15, .1, 500).add(brush, .01, .7, 1.25, .3).add(BIG + 'hand/EthnicLargeHand_hit_f_1.wav', 0, .7, 1.4, .2).save('scarf-catch', .7)
    Fx(.6).air(0, .4, 1, 260, 1900, 2.2).add(brush, .05, .5, .8, .4).save('scarf-whirl', .5, .04, drive=1.1)
    Fx(.9).add(V1 + 'varMetal/triangle/1/' + sorted(os.listdir(LIB / V1 / 'varMetal/triangle/1'))[0], 0, .4, .8, .8).add(rim(2), 0, .7, 1.3, .1).air(0, .35, .6, 700, 2000).save('ring', .5, .18, 1.2, 1.1)
    Fx(1.2).add(wood, 0, .8, .8, .1).add(wood, .05, .6, 1.1, .1, pan=.4).add(wood, .11, .5, .9, .1, pan=-.4).add(V1 + 'varWood/guiro_short.wav', .01, .8, .9, .4).add(slap, 0, .8, 1.1, .2).add(brush, 0, .9, 1.5, .5).air(0, .3, .5, 3500, 1200).save('break-paper', .78)
    Fx(1.2).add(rim(0), 0, 1, .62, .2).add(rim(1), .06, .7, .8, .2, pan=.3).add(V1 + 'varWood/guiro_long.wav', 0, .8, .55, .6).add(wood, .14, .6, .55, .16, pan=-.4).add(KICKM, 0, .8, .9, .4).add(wood, .23, .4, .7, .16, pan=.4).save('break-wood', .85, drive=1.8)
    Fx(.7).add(V1 + 'varWood/guiro_short2.wav', 0, .9, .5, .5).add(rim(2), 0, .4, .7, .1).add(rim(1), .2, .3, .9, .08).save('creak', .5)
    Fx(1.9).add(KICK, 0, 1, .66, 1.8).add(giant(1), 0, 1, .55, 1.6).add(slap, 0, .8, .7, .4).add(GONG, 0, .22, .8, 1.6).add(rim(0), .05, .5, .5, .3).save('slam', .98, .2, 1.6, 2.6)
    Fx(3.2).add(GONG, 0, .7, .85, 3).add(KICK, 0, 1, .8, 1.8).add(giant(0), 0, .9, .65, 1.6).add(CRASH, 0, .4, .9, 2.4).save('ko', .98, .28, 2.2, 2.0)
    Fx(1.5).add(KICK, 0, 1, .5, 1.4).add(snare(1), 0, .6, .5, .5, None, 3000).add(CRASH, 0, .4, .6, 1.2).air(0, .8, .8, 1800, 160, .8).save('boom', .98, .2, 1.4, 2.8)
    Fx(.6).add(V1 + 'drums/tenor/tenor_higher/' + sorted(os.listdir(LIB / V1 / 'drums/tenor/tenor_higher'))[2], 0, 1, 1.5, .4).air(0, .3, .4, 500, 1800).save('spring', .6)
    Fx(1.6).add(CRASH, 0, .5, 1.1, 1.4).air(0, .6, .9, 200, 2600, 1.2).add(giant(0), .3, 1, .9, 1).save('fury', .85, .2, 1.5, 1.8)
    Fx(.25).add(rim(1), 0, .4, 2, .05).add(anvil, 0, .25, 2.4, .08, 1500).save('shot', .5)
    Fx(.09).add(wood, 0, 1, 1.35, .05).save('ui-move', .22, .0); Fx(.4).add(BIG + 'hand/EthnicLargeHand_hit_mp_2.wav', 0, 1, 1.5, .3).add(wood, 0, .4, 1, .08).save('ui-ok', .45, .1)
    # Stings
    t = Track(4, 100, False); [t.hit(giant(i), b, g) for i, (b, g) in enumerate([(0, .7), (.5, .8), (.75, .85), (1, 1.1)])]; t.hit(GONG, 1, .5); [t.note(BONE, m, 1, .8, .4) for m in (38, 45, 50)]; save('round', t.done(.25, 2)[:int(SR * 3)], False, '96k', .8)
    t = Track(8, 118, False)
    for i, (b, r) in enumerate([(0, 50), (.75, 50), (1.5, 53), (2, 55), (3, 57)]):
        for n in (0, 7, 12): t.note(HORNST if b < 3 else HORN, r + n, b, .5 if b < 3 else 3.4, .4, .2); t.note(BONE, r - 12 + n, b, .5, .36, .3)
        t.note(VLNS, r + 24, b, .6 if b < 3 else 3.4, .4, -.3, attack=.02); t.hit(giant(i), b, .8)
    t.hit(CRASH, 3, .5); t.hit(GONG, 3, .4); save('victory', t.done(.3, 2.4)[:int(SR * 5)], False, '96k', .85)

if __name__ == '__main__':
    what = sys.argv[1:] or ['music', 'menu', 'sfx']
    for w in what: globals()[w]()
    json.dump({'bpm': BPM, 'pre': PRE, 'fight': round(BARS * 4 * 60 / BPM * SR) / SR, 'menu': round(64 * 60 / 76 * SR) / SR}, open(OUT / 'music.json', 'w'))
