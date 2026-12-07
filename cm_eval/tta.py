import sys, json, numpy as np, os
sys.path.insert(0, '/home/claude/ext2/RavilesX_playit')
import chords as C, onnxruntime as ort
sess = ort.InferenceSession('/home/claude/ext2/EzraCerpac_solotrace/server/solotrace/resources/chordmini/chordnet.onnx', providers=['CPUExecutionProvider'])
T = json.load(open('/home/claude/bt/truth.json')); SH = [int(x) for x in sys.argv[1].split(',')]; out = sys.argv[2]; os.makedirs(out, exist_ok=True)
perm = {}
for s in SH:   # entrée montée de s demi-tons → l'accord prédit est s demi-tons trop haut : on le redescend
    p = np.arange(170)
    for i in range(168): r, q = divmod(i, 14); p[i] = ((r - s) % 12) * 14 + q
    perm[s] = p
for name in T:
    y = np.fromfile('d/' + name + '.y', dtype=np.float32)
    f = C.cqt_features(y); tt = len(f); acc = None
    for s in SH:
        g = np.roll(f, 2 * s, axis=1)
        if s > 0: g[:, :2 * s] = f[:, :1].min()
        if s < 0: g[:, 2 * s:] = f[:, -1:].min()
        nw = -(-tt // 108); z = np.zeros((nw * 108, 144), np.float32); z[:tt] = g
        lg = sess.run(None, {'features': z.reshape(nw, 108, 144)})[0].reshape(-1, 170)[:tt]
        e = np.exp(lg - lg.max(1, keepdims=True)); pr = e / e.sum(1, keepdims=True)
        un = np.zeros_like(pr); un[:, perm[s]] = pr   # pr[:, i] va dans la case perm[i]
        acc = un if acc is None else acc + un
    np.log(acc / len(SH) + 1e-9).astype(np.float32).tofile(out + '/' + name + '.lg')
print('ok')
