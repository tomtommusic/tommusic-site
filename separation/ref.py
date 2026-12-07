import numpy as np, onnxruntime as ort, scipy.io.wavfile as W, scipy.signal as SS, time, sys
NFFT, HOP, L = 4096, 1024, 343980
win = 0.5 - 0.5*np.cos(2*np.pi*np.arange(NFFT)/NFFT)          # hann périodique
def stft(x):  # x [C,N] -> [C,F=2049,T] complexe, comme torch.stft(normalized, center, reflect)
    xp = np.pad(x, ((0,0),(NFFT//2,NFFT//2)), mode='reflect')
    T = 1 + (xp.shape[1]-NFFT)//HOP
    fr = np.stack([xp[:, t*HOP:t*HOP+NFFT]*win for t in range(T)], axis=-1)  # C,NFFT,T
    return np.fft.rfft(fr, axis=1) / np.sqrt(NFFT)
def istft(Z, length):  # Z [C,2049,T]
    C, F, T = Z.shape
    fr = np.fft.irfft(Z*np.sqrt(NFFT), n=NFFT, axis=1) * win[None,:,None]
    n = NFFT + HOP*(T-1); y = np.zeros((C,n)); ws = np.zeros(n)
    for t in range(T): y[:, t*HOP:t*HOP+NFFT] += fr[:,:,t]; ws[t*HOP:t*HOP+NFFT] += win**2
    y = y / np.where(ws > 1e-11, ws, 1)
    return y[:, NFFT//2: NFFT//2+length]
def spec(x):  # HTDemucs._spec
    le = int(np.ceil(x.shape[1]/HOP)); pad = HOP//2*3
    xp = np.pad(x, ((0,0),(pad, pad + le*HOP - x.shape[1])), mode='reflect')
    z = stft(xp)[:, :-1, :]
    assert z.shape[-1] == le + 4, z.shape
    return z[:, :, 2:2+le]
def ispec(z, length):  # z [S,C,2048,T]
    S,C,F,T = z.shape
    z = np.concatenate([z, np.zeros((S,C,1,T))], axis=2)
    z = np.pad(z, ((0,0),(0,0),(0,0),(2,2)))
    pad = HOP//2*3; le = HOP*int(np.ceil(length/HOP)) + 2*pad
    out = np.stack([istft(z[s], le) for s in range(S)])
    return out[:, :, pad:pad+length]
sess = ort.InferenceSession('htdemucs_6s.onnx', providers=['CPUExecutionProvider'])
def run_seg(seg):  # seg [2,L]
    z = spec(seg)
    mag = np.stack([z.real, z.imag], axis=1).reshape(4, 2048, -1)   # [ch0 re, ch0 im, ch1 re, ch1 im]
    so, to = sess.run(None, {'mix': seg[None].astype(np.float32), 'spec': mag[None].astype(np.float32)})
    so = so[0].reshape(6, 2, 2, 2048, -1); zc = so[:, :, 0] + 1j*so[:, :, 1]
    return ispec(zc, L) + to[0]
def separate(mix, overlap=0.25):  # mix [2,N] 44.1 kHz
    ref = mix.mean(0); m, s = ref.mean(), ref.std() + 1e-8
    x = (mix - m)/s; N = x.shape[1]
    stride = int((1-overlap)*L)
    w = np.concatenate([np.arange(1, L//2+1), np.arange(L - L//2, 0, -1)]).astype(np.float64); w /= w.max()
    out = np.zeros((6,2,N)); sw = np.zeros(N)
    for off in range(0, N, stride):
        n = min(L, N-off); delta = L-n; start = off - delta//2
        seg = np.zeros((2, L)); a0 = max(0,start); a1 = min(N, start+L); seg[:, a0-start:a1-start] = x[:, a0:a1]
        y = run_seg(seg)[:, :, delta//2:delta//2+n]
        out[:, :, off:off+n] += w[:n]*y; sw[off:off+n] += w[:n]
    return out/sw * s + m
if __name__ == '__main__':
    def load(f, n):
        sr, a = W.read(f); a = a.astype(np.float64)/32768
        if a.ndim > 1: a = a.mean(1)
        if sr != 44100: a = SS.resample_poly(a, 441, sr//100)
        return a[:n]
    N = 44100*20
    g = load('/home/claude/tommusic-site/tonality/_eval/audio/01_SS1-100-Cs_comp_mic.wav', N)
    d = load('/home/claude/scratch/batterie120.wav', N)
    g /= np.abs(g).max()*2; d /= np.abs(d).max()*2
    mix = np.stack([g+d, g+d])
    t=time.time(); out = separate(mix); dt=time.time()-t
    print('temps', round(dt,1), 's pour 20 s')
    names = ['drums','bass','other','vocals','guitar','piano']
    for i,nm in enumerate(names): print(nm, 'énergie', round(float((out[i]**2).mean()),5), 'corr guit', round(float(np.corrcoef(out[i,0], g)[0,1]),3), 'corr batt', round(float(np.corrcoef(out[i,0], d)[0,1]),3))
    sdr = lambda ref, est: 10*np.log10((ref**2).sum()/((ref-est)**2).sum())
    print('SDR batterie', round(sdr(d, out[0,0]),1), '| guitare (guitar+other)', round(sdr(g, out[4,0]+out[2,0]),1), '| somme vs mix', round(sdr(mix[0], out[:,0].sum(0)),1))
    np.save('mix.npy', mix.astype(np.float32)); np.save('out.npy', out.astype(np.float32))
