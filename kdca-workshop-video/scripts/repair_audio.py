"""화면 녹화로 얻은 음원의 순간 끊김(디지털 무음)을 앞뒤 소리로 메우고 음량을 맞춘다.
사용: python3 scripts/repair_audio.py <src.f32(48k 스테레오)> <out.wav> <시작초> <끝초>"""
import sys, wave, numpy as np
src, out, t0, t1 = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
SR = 48000
a = np.fromfile(src, dtype=np.float32).reshape(-1, 2).copy()
n = len(a)
peak = float(np.abs(a[int(t0 * SR):int(t1 * SR)]).max())
z = np.abs(a).sum(1) < peak * 2e-3  # 최대 음량의 약 -54dB 아래면 '빠진 소리'로 본다
# 2ms 이내로 떨어진 무음끼리는 하나로 잇는다
gap = 96
zi = np.flatnonzero(z)
runs = []
if len(zi):
    s0 = prev_i = zi[0]
    for i in zi[1:]:
        if i - prev_i > gap:
            runs.append((s0, prev_i + 1)); s0 = i
        prev_i = i
    runs.append((s0, prev_i + 1))
def loud(lo, hi):
    lo = max(0, lo); hi = min(n, hi)
    return hi > lo and float(np.sqrt((a[lo:hi] ** 2).mean())) > peak * 0.02
# 1ms 이상이고, 앞뒤 30ms에 소리가 있는 곳만 '끊김'으로 본다 (곡의 자연스러운 쉼은 건드리지 않음)
runs = [(s - 12, e + 12) for s, e in runs if e - s >= 48 and loud(s - 1440, s - 24) and loud(e + 24, e + 1440)]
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
