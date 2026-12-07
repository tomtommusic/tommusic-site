import sys, json, numpy as np, os
sys.path.insert(0, '/home/claude/ext2/RavilesX_playit')
import chords as C, onnxruntime as ort
from scipy.io import wavfile
sess = ort.InferenceSession('/home/claude/ext2/EzraCerpac_solotrace/server/solotrace/resources/chordmini/chordnet.onnx', providers=['CPUExecutionProvider'])
T = json.load(open('/home/claude/bt/truth.json')); os.makedirs('d', exist_ok=True)
for name, t in T.items():
    sr, x = wavfile.read('/home/claude/tommusic-site/tonality/_eval/audio/' + t['wav'].split('/')[-1]); x = x.astype(np.float32)
    if np.abs(x).max() > 2: x /= 32768.0
    if x.ndim > 1: x = x.mean(1)
    g = np.gcd(int(sr), 22050); y = C._resample(x, 22050 // g, int(sr) // g).astype(np.float32)
    f = C.cqt_features(y); tt = len(f); nw = -(-tt // 108)
    z = np.zeros((nw * 108, 144), np.float32); z[:tt] = f
    lg = sess.run(None, {'features': z.reshape(nw, 108, 144)})[0].reshape(-1, 170)[:tt].astype(np.float32)
    y.tofile('d/' + name + '.y'); lg.tofile('d/' + name + '.lg')
print('ok')
