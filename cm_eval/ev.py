import sys, json, time, numpy as np
sys.path.insert(0, '/home/claude/ext2/RavilesX_playit')
import chords as C   # référence locale pour le test (GPL, non distribuée)
import onnxruntime as ort
from scipy.io import wavfile
cfg = json.load(open('/home/claude/ext2/EzraCerpac_solotrace/server/solotrace/resources/chordmini/config.json'))
V = cfg['chordVocab']
PC = {'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def lab(v):
    if v in ('N','X'): return None
    r, _, q = v.partition(':'); pc = (PC[r[0]] + r[1:].count('#') - r[1:].count('b')) % 12
    return (pc, 'min' if q in ('min','min6','min7','minmaj7','dim','hdim7','dim7') else 'maj')
VL = [lab(v) for v in V]
sess = ort.InferenceSession(sys.argv[1], providers=['CPUExecutionProvider'])
T = json.load(open('/home/claude/bt/truth.json')); CT = json.load(open('/home/claude/tommusic-site/tonality/_eval/chords_truth.json'))
ML = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else None   # temps de Beat This! (optionnel)
def load(path):
    sr, x = wavfile.read(path); x = x.astype(np.float32)
    if x.dtype != np.float32 or np.abs(x).max() > 2: x = x / 32768.0
    if x.ndim > 1: x = x.mean(axis=1)
    g = np.gcd(int(sr), 22050); return C._resample(x, 22050 // g, int(sr) // g)
def score(pred_fn, truth):
    ok = tot = 0
    for a, b, c in truth:
        if not c: continue
        for t in np.arange(a + 0.025, b, 0.05):
            tot += 1; p = pred_fn(t)
            if p and p[0] == c[0] and p[1] == c[1]: ok += 1
    return ok / max(1, tot)
res = {}
t0 = time.time()
for name, t in T.items():
    y = load('/home/claude/tommusic-site/tonality/_eval/audio/' + t['wav'].split('/')[-1])
    f = C.cqt_features(y)
    tt = len(f); nw = -(-tt // 108)
    x = np.zeros((nw * 108, 144), np.float32); x[:tt] = f
    lg = sess.run(None, {'features': x.reshape(nw, 108, 144)})[0].reshape(-1, 170)[:tt]
    k = 9; pad = np.pad(lg, ((k//2, k//2), (0,0)), mode='edge'); cs = np.cumsum(np.vstack([np.zeros((1,170)), pad]), 0); sm = (cs[k:] - cs[:-k]) / k
    am = sm.argmax(1); fd = cfg['frameDuration']
    frame = lambda s: VL[am[min(len(am)-1, int(s / fd))]]
    r = {'frame': score(frame, CT[name])}
    if ML and name in ML:
        beats = ML[name]
        bch = []
        for i, b in enumerate(beats):
            e = beats[i+1] if i + 1 < len(beats) else b + 0.5
            i0, i1 = int(b / fd), max(int(b / fd) + 1, int(e / fd))
            bch.append(VL[int(lg[i0:i1].mean(0).argmax())])
        def beat_fn(s):
            j = np.searchsorted(beats, s, side='right') - 1
            return bch[j] if j >= 0 else None
        r['beat'] = score(beat_fn, CT[name])
    res[name] = r
    print('.', end='', flush=True)
print(' %.0fs' % (time.time() - t0))
g = {}
for n, r in res.items(): g.setdefault(n.split('_')[1][:-1].rstrip('0123456789').replace('-', ''), []).append(r)
import re
g = {}
for n, r in res.items(): g.setdefault(re.search(r'_(BN|Funk|Jazz|Rock|SS)', n).group(1), []).append(r)
for k, a in list(g.items()) + [('TOUT', list(res.values()))]:
    print(k.ljust(5), len(a), ' '.join('%s %.1f %%' % (m, 100 * np.mean([x[m] for x in a])) for m in a[0]))
json.dump(res, open('res_' + sys.argv[1].split('/')[-1] + '.json', 'w'))
