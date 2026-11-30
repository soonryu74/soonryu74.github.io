"""화면 녹화로 얻은 음원의 순간 끊김(디지털 무음)을 앞뒤 소리로 메우고 음량을 맞춘다.
사용: python3 scripts/repair_audio.py <src.f32(48k 스테레오)> <out.wav> <시작초> <끝초>"""
import sys, wave, numpy as np
src, out, t0, t1 = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
SR = 48000
a = np.fromfile(src, dtype=np.float32).reshape(-1, 2).copy()
z = np.abs(a).sum(1) < 1e-7
# 무음 구간 찾기 (2ms 이상)
runs = []; i = 0; n = len(z)
edges = np.flatnonzero(np.diff(np.concatenate([[0], z.view(np.int8), [0]])))
for s, e in zip(edges[::2], edges[1::2]):
    if e - s >= 96: runs.append((s, e))
fixed = 0
for s, e in runs:
    L = e - s
    if L > SR * 0.4 or s < t0 * SR - SR or e > t1 * SR + SR: continue  # 긴 무음(곡 앞뒤)은 그대로
    if s - L < 0 or e + L > n: continue
    prev = a[s - L:s]; nxt = a[e:e + L]
    t = np.linspace(0, 1, L, dtype=np.float32)[:, None]
    a[s:e] = prev * (1 - t) + nxt * t  # 앞 소리에서 뒤 소리로 자연스럽게 이어 붙임
    # 경계 2ms 부드럽게
    for b in (s, e):
        w = 96; seg = a[b - w:b + w]
        k = np.ones(9, dtype=np.float32) / 9
        for c in (0, 1): seg[:, c] = np.convolve(np.pad(seg[:, c], 4, mode="edge"), k, "valid")
    fixed += 1
    print(f"  메움 {s/SR:8.3f}s  {L/SR*1000:6.1f}ms")
seg = a[int(t0 * SR):int(t1 * SR)]
gain = 0.89 / float(np.abs(seg).max())
seg = seg * gain
f = int(SR * 1.2); seg[-f:] *= np.linspace(1, 0, f, dtype=np.float32)[:, None]
w = wave.open(out, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.clip(seg, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
print(f"끊김 {fixed}곳 메움, 음량 x{gain:.2f}, 길이 {len(seg)/SR:.2f}s")
