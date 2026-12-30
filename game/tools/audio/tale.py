"""The campaign's music and sounds of its world, performed by recorded instruments (VSCO 2 CE, CC0).

  VSCO=/path/to/vsco-2-ce python3 tools/audio/tale.py [music|sfx] [tune ...]

Every tune has a base that may play alone and layers that join when the road gets harder. All layers of a tune are equally long.
"""
import json, subprocess, sys
from pathlib import Path
import render as R
from render import *

HERE = Path(__file__).resolve().parent
@lru_cache(maxsize=None)
def f0(path):
    a = load(path).mean(1)[int(.12 * SR):int(.62 * SR)]
    if len(a) < 4000: a = load(path).mean(1)[:int(.4 * SR)]
    a = low(a[:, None], 1800)[:, 0]; n = 1 << 16; s = np.abs(np.fft.rfft(a * np.hanning(len(a)), n)); fr = np.arange(len(s)) * SR / n
    best, at = 0, 100
    for m in range(24, 100):
        f = 440 * 2 ** ((m - 69) / 12); v = sum(s[max(0, int(k * f * n / SR * .985)):int(k * f * n / SR * 1.015) + 2].max(initial=0) / k ** .6 for k in range(1, 7) if k * f < 9000) - .5 * s[max(0, int(1.5 * f * n / SR * .985)):int(1.5 * f * n / SR * 1.015) + 2].max(initial=0)
        if v > best: best, at = v, m
    return at
@lru_cache(maxsize=None)
def tuned(folder, pat='', soft=False):
    """midi note -> recordings, with the octave of the file names checked against what is heard"""
    if folder.startswith('Keys/Organ'):
        files = sorted((LIB / folder).glob('*.wav')); out = {}
        first = f0(files[len(files) // 2]); num = lambda p: int(re.findall(r'_(\d+)', p.stem)[0]); mid = num(files[len(files) // 2])
        for p in files: out[first + num(p) - mid] = [p]
        return {k: v for k, v in out.items() if k >= 36 and (f0(v[0]) - k) in (0, 12, 19)}
    b = bank(folder, pat, soft); keys = sorted(b); some = keys[len(keys) // 4: len(keys) * 3 // 4 + 1]
    off = int(round(np.median([(f0(b[k][0]) - k) / 12 for k in some]))) * 12
    return {k + off: v for k, v in b.items()}
R.bank = lambda folder, pat='', soft=False: tuned(folder, pat, soft)

CLAR, CLARS, OBOE, PICC, FAG, FAGS = 'Woodwinds/Clarinet/susLong', 'Woodwinds/Clarinet/stac', 'Woodwinds/Oboe/Vib', 'Woodwinds/Piccolo/Sus', 'Woodwinds/Bassoon/vib', 'Woodwinds/Bassoon/stac'
TUBA, TUBAL, FIDDLE, PLUCK, PIZZ, PIZZV, PIZZC, ORGAN = 'Brass/Tuba/stac', 'Brass/Tuba/sus', 'Strings/Solo Violin/Arco Vib', 'Strings/Solo Violin/Pizz', 'Strings/Violin Section/Pizz', 'Strings/Viola Section/pizz', 'Strings/Cello Section/pizzT', 'Keys/Organ/Quiet'
GLOCK, FALL = 'Percussion/Glock', 'Brass/OldTrombone/Fall'
def pitched(name):
    d = LIB / 'Percussion' / name; return str(d.relative_to(LIB)) if d.is_dir() else None

def lead(t, inst, line, m, b, d, v, pan):
    """One written part, given to the player who suits it."""
    N = lambda f, dm, g, p=0, **k: t.note(f, m + dm, b, k.pop('d', d * .97), g * v, max(-.7, min(.7, pan + p)), **k)
    if inst == 'pluck': N(HARP, 0, 1.35, release=.7, d=max(d, 1.6)); N(PIZZ if m > 58 else PIZZV, 0, .28, .1)
    elif inst == 'zither': N(HARP, 0, .95, release=.6, d=max(d, 1.1))
    elif inst == 'mando': N(PLUCK, 0, 1.15); N(HARP, 0, .4, -.1, release=.4)
    elif inst == 'pizz': N(PIZZ if m >= 62 else PIZZV if m >= 52 else PIZZC, 0, 1.15); N(CLARS, 0, .22, .12, soft=True) if line == 'lead' else None
    elif inst == 'box': N(GLOCK, 12 if m < 84 else 0, .75, release=1.6, d=max(d, 3)); N(HARP, 0, .6, release=.8, d=max(d, 2))
    elif inst == 'whistle': N(FLUTE, 0 if m <= 96 else -12, 1.5, attack=.02, release=.16)
    elif inst == 'wood': N(CLARS, 0, 1.05, d=min(d, .8)); N(FAGS, -12, .5, .1, d=min(d, .8))
    elif inst == 'slide': N(FALL, 0, 1.2, release=.3, d=max(d, 1))
    elif inst == 'tuba' and line == 'solo': N(TUBAL if d > .7 else TUBA, 0, 1.2, release=.12)
    elif inst == 'tuba': N(TUBA if d < 1.2 else TUBAL, 0, .72, release=.14); N(BASSP, 0, .62, .08, d=max(d, .8), release=.3)
    elif inst == 'harm' and line == 'lead': N(CELLOS, 0, 1.4, attack=.05, release=.22); N(HORN, 0, .7, .15, attack=.03, release=.2)
    elif inst == 'harm': N(VLAS if m >= 50 else CELLOS, 0, 1.15, soft=True, attack=.09, release=.3); N(ORGAN, 0, .42, .2, attack=.05, release=.25)
    elif inst == 'reed' and line == 'lead': N(FIDDLE, 0, .82, -.12, attack=.02, release=.14); N(CLAR, 0, .62, .16, attack=.02, release=.14); N(ORGAN, 0, .16, attack=.03)
    elif inst == 'reed' and line == 'fig': N(CLARS, 0, 1.3, soft=True, d=min(d, .5)); N(VLA, 0, .5, -.2, d=.3)
    elif inst == 'reed': N(OBOE if 58 <= m <= 86 else CLAR, 0, 1.0, .1, attack=.03, release=.2); N(VLAS, 0, .5, -.2, soft=True, attack=.07, release=.25)
W = V1 + 'varWood/'
def drum(t, n, b, v, pan, k):
    H = lambda p, g=1, r=1.0, c=None, q=0: t.hit(p, b, g * v, max(-.7, min(.7, pan + q)), r, c)
    if n == 'k': H(KICKM, .95, 1.1, .4); H(BIG + 'hand/EthnicLargeHand_hit_mf_1.wav' if (LIB / (BIG + 'hand/EthnicLargeHand_hit_mf_1.wav')).exists() else BIG + 'hand/EthnicLargeHand_hit_mp_1.wav', .6, 1.05, .5)
    elif n == 'd': H(giant(k), 1.05, .85, 1.6)
    elif n == 'h': H(W + ['wood_click_f.wav', 'wood_click_f2.wav'][k % 2], .3, .8, .2)
    elif n == 'p': H(V1 + 'drums/other/Bongos/' + ['LowBongo1.wav', 'LowBongo2.wav'][k % 2], .62, .95, .5)
    elif n == 'n': H(V1 + 'drums/other/Bongos/' + ['HighBongo1.wav', 'HighBongo2.wav'][k % 2], .4, .9, .3)
    elif n == 't': H(W + ['claves_mp.wav', 'claves_mf_2.wav'][k % 2], .16, .85, .12)
    elif n == 'b': H(shaker(k), .3, 1.1, .14)
    elif n == 'r': H(snare(k), .34, .95, .22)
    elif n == 's': H(W + 'maraca_shake.wav', .3, 1, .5)

def tune(job):
    name, q = job; stems = {'base': [], 'work': [], 'hard': []}
    for e in q['notes']: stems['base' if e[2] == 0 else 'work' if e[2] == 1 else 'hard'].append(e)
    done = {}
    for stem, notes in stems.items():
        if not notes: continue
        t = Track(q['beats'], q['bpm'])
        for k, (inst, line, lo, hi, v, pan, b, d, n, j) in enumerate(notes):
            v *= (1.07 if b % q['bar'] == 0 else .92 if b % 1 else 1) * (.8 if line == 'fig' else 1)
            if inst == '-': drum(t, n, b, v, pan, k)
            else: lead(t, inst, line, n, b + j * .025, d, v, pan)
        done[stem] = t.done(min(.42, .1 + q['wet'] * .75), 1.4 + q['wet'] * 3)
    mix = sum(done.values()); rms = np.sqrt((done['base'] ** 2).mean()); want = .125 if q['bpm'] > 90 else .095
    gain = min(want / rms, .97 / np.abs(mix).max() * 1.25)
    for stem, a in done.items(): save(f'tale-{name}-{stem}', np.tanh(a * gain * 1.05) / 1.05, True, '80k' if stem != 'hard' else '64k', 1, 1)
    return name, {'bpm': q['bpm'], 'len': len(mix) / SR, 'bar': q['bar'], 'stems': list(done), 'sea': q['sea'], 'rms': round(float(20 * np.log10(rms * gain)), 1)}

def music(only=()):
    score = json.loads(subprocess.run(['node', str(HERE / 'score.mjs')], capture_output=True, check=True, text=True).stdout)
    jobs = [(k, v) for k, v in score.items() if k != 'menu' and (not only or k in only)]
    at = OUT / 'tales.json'; meta = json.loads(at.read_text()) if at.exists() else {}
    with ProcessPoolExecutor(4) as ex:
        for name, m in ex.map(tune, sorted(jobs, key=lambda j: -len(j[1]['notes']))): print(name, m, flush=True); meta[name] = m
    at.write_text(json.dumps(dict(sorted(meta.items()))))

# ---------------------------------------------------------------- the world: wood, water, cloth and people
def water(n, seed=3):
    """Water has no pitch: a slow swell over many small runs, joined to itself so it never ends."""
    r = np.random.default_rng(seed); x = r.normal(size=(n + SR, 2)); t = np.arange(n + SR) / n * 2 * np.pi
    a = band(x, 90, 520) * (.62 + .38 * np.sin(t * 2 + 1))[:, None] * 2.2 + band(x, 500, 2600) * (.4 + .4 * np.sin(t * 3))[:, None] ** 2 * .9 + band(x, 2600, 8000) * (.25 + .25 * np.sin(t * 3 + .5))[:, None] ** 2 * .5
    k = np.linspace(0, 1, SR)[:, None]; a[:SR] = a[:SR] * np.sqrt(k) + a[n:] * np.sqrt(1 - k); return a[:n]
def sfx():
    hand = lambda k: BIG + f'hand/EthnicLargeHand_hit_{k}.wav'; brush = BIG + 'hand/EthnicLargeHand_brush_1.wav'; wood = W + 'claves_ff.wav'; click = W + 'wood_click_f.wav'; creak = [W + f'guiro_{n}.wav' for n in ('short', 'short2', 'long')]
    def tone(fx, folder, midi, at, length, gain, pan=0, soft=False):
        b = tuned(folder, '', soft); root = min(b, key=lambda k: abs(k - midi)); a = load(b[root][0]); a = shift(a / np.abs(a).max(), 2 ** ((midi - root) / 12))[:int(length * SR)].copy()
        n = min(len(a), int(.12 * SR)); a[-n:] *= np.linspace(1, 0, n)[:, None]; i = int(at * SR); a = a[:len(fx.a) - i]; fx.a[i:i + len(a)] += a * gain * np.array([min(1, 1 - pan), min(1, 1 + pan)], np.float32); return fx
    def claps(fx, people, seconds, gain=.5):
        for k in range(people):
            at, step = fx.r.uniform(0, .18), fx.r.uniform(.19, .27); rate, pan = fx.r.uniform(1.7, 2.7), fx.r.uniform(-.6, .6)
            while at < seconds: fx.add(W + ['slapstick_quiet1.wav', 'slapstick_quiet2.wav'][k % 2], at, gain * fx.r.uniform(.4, 1) * min(1, (seconds - at) * 1.6), rate, .05, 500, 6000, pan=pan); at += step * fx.r.uniform(.93, 1.08)
        return fx
    Fx(.7).add(wood, 0, .5, .5, .2).add(BIG + 'hand/EthnicLargeHand_hit_mp_1.wav', 0, 1, 1.4, .3, 90).add(creak[0], .04, .35, .5, .4).add(wood, .22, .4, .62, .16).save('w-plank', .6)
    Fx(1.0).add(creak[2], 0, .9, .42, .9, None, 2600).save('w-creak', .4, .12)
    f = Fx(1.4); f.air(0, .5, 1, 1600, 300, .9).air(.1, .9, .6, 3400, 1200, 1.4).add(KICKM, 0, .7, .8, .3); [f.air(.22 + i * .1, .09, .5, 500 + i * 160, 1300 + i * 120) for i in range(5)]; f.save('w-splash', .7, .12)
    f = Fx(1.6).air(0, .3, 1, 500, 3000).add(brush, .05, .7, 1.4, .3).add(hand('f_1'), .13, .8, .9, .3); [tone(f, HARP, m, .15 + i * .045, 1.3, .5, -.2 + i * .13) for i, m in enumerate([50, 57, 62, 66, 69])]; f.save('w-catch', .75, .2, 1.4, 1.2)
    f = Fx(.9).air(0, .3, .7, 2000, 600); tone(f, FAGS, 52, .04, .35, .6); tone(f, FAGS, 47, .24, .5, .6); f.save('w-late', .45, .12)
    f = Fx(1.0).air(0, .45, .8, 600, 1500); tone(f, HARP, 69, .08, .9, .5); f.save('w-offer', .4, .2, 1.3, 1)
    f = Fx(1.2).add(brush, 0, .6, 1.7, .2); tone(f, HARP, 69, .05, .8, .5); tone(f, HARP, 74, .19, 1, .55); f.save('w-took', .5, .22, 1.4, 1)
    for name, n, s in (('few', 2, 1.1), ('some', 7, 1.8), ('many', 20, 2.6)): claps(Fx(s + .3), n, s).save('w-clap-' + name, .55 if n > 2 else .45, .15, 1)
    f = claps(Fx(2.4), 9, 2.1, .35)
    for k in range(14):
        n = int(f.r.uniform(.5, 1.5) * SR); x = f.r.normal(size=(n, 2)); c = f.r.uniform(420, 980); e = np.sin(np.linspace(0, np.pi, n))[:, None] ** 1.5; v = (band(x, c * .9, c * 1.12) * 2.4 + band(x, c * 2.4, c * 2.9)) * e; i = int(f.r.uniform(0, .7) * SR); v = v[:len(f.a) - i]; f.a[i:i + len(v)] += (v * .5).astype(np.float32)
    f.save('w-crowd', .6, .25, 1.6)
    f = Fx(.75)
    for at, m, g in ((0, 65, 1), (.24, 61, .85)):
        for folder, k in ((OBOE, 1), ('Brass/Trumpet/harmonM-sus', .9)): tone(f, folder, m, at, .2, g * k)
    f.a = band(f.a, 500, 3800).astype(np.float32) * 1.3; f.save('w-goose', .6, .06, drive=3.2)
    f = Fx(1.6); [f.air(.02 + i * .05, .1, .4 + .1 * (i % 3), 700 + i * 45, 1500 + i * 60) for i in range(20)]; tone(f, GLOCK, 98, 1.1, .5, .35); f.save('w-tea', .35, .06, drive=1)
    f = Fx(.7); [f.add(hand('mf_1') if (LIB / hand('mf_1')).exists() else hand('mp_1'), i * .17, 1 - i * .08, 2.1, .12, 140).add(wood, i * .17, .5, .6, .1) for i in range(3)]; f.save('w-knock', .6, .1)
    f = Fx(5.5).add(GONG, 0, .35, 1.3, 4).add(next(str(p.relative_to(LIB)) for p in sorted((LIB / 'Percussion').glob('Anvil*.wav'))), 0, 1, .22, 5, None, 2400).add(KICKM, 0, .3, .7); f.save('w-bellbig', .8, .35, 3, 1.2)
    f = Fx(1.5).air(0, .2, .8, 2000, 5000).air(.08, .6, .5, 480, 240); tone(f, GLOCK, 81, .15, 1.2, .3); tone(f, GLOCK, 88, .23, 1.1, .2); f.save('w-lampon', .42, .2, 1.4, 1)
    Fx(.1).add(click, 0, 1, 1.2, .06).save('w-beat', .3, 0)
    Fx(1.8).add(creak[2], 0, 1, .24, 1.7, None, 1400).add(giant(0), 0, .35, .4, 1.6).save('w-tilt', .6, .2)
    f = Fx(.6); [f.air(.0 + i * .035, .06, .5 + .5 * f.r.random(), 1800 + 900 * f.r.random(), 5200) for i in range(12)]; f.add(brush, 0, .6, 1.5, .4).save('w-rip', .5, .05)
    Fx(.7).add(giant(1), 0, .8, .6, .4).add(creak[1], .02, .5, .5, .4).add(wood, .05, .4, .5, .1).add(wood, .2, .3, .55, .1).save('w-wheel', .5)
    Fx(1.4).air(0, 1.0, .9, 2600, 1300, 1.2).air(.25, 1.0, .5, 5000, 3200).save('w-foam', .35, .08)
    Fx(2.0).air(0, 1.3, 1.2, 260, 820, 1.2).air(.55, 1.3, .9, 800, 240, 1.2).air(.2, 1.5, .25, 1900, 1100).save('w-gust', .6, .1, 1)
    f = Fx(.6); tone(f, GLOCK, 94, 0, .3, .6); tone(f, GLOCK, 99, .06, .5, .8); f.save('w-coin', .4, .08, drive=1)
    f = Fx(2.0); f.air(0, .85, 1, 180, 320, 1.4).add(creak[2], .05, .5, .2, .7, None, 600).air(1.0, .8, .6, 950, 600, 1.4).save('w-snore', .4, .08)
    f = Fx(.75); [tone(f, PICC, 86 + (i % 2), i * .06, .08, .8) for i in range(5)]; tone(f, PICC, 86, .31, .25, 1); f.save('w-whistle', .4, .15)
    Fx(.4).add(hand('ff_1'), 0, 1, .9, .3, None, 1800).add(KICKM, 0, .8, 1, .2).save('w-stamp', .7)
    Fx(1.0).add(creak[2], 0, .7, .36, .5, None, 2200).add(giant(0), .52, .7, .9, .3).add(wood, .52, .8, .45, .2).save('w-door', .6, .14)
    n = SR * 9; a = water(n); save('w-sea', a, True, '64k', .5)

if __name__ == '__main__':
    what = sys.argv[1:] or ['music', 'sfx']
    if what[0] == 'music': music(tuple(what[1:]))
    if 'sfx' in what: sfx()
