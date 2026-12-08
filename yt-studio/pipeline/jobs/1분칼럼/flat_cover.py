"""1분 칼럼 표지·첫 움직임을 SCIC 그룹탐방 영상과 통일한다 — 단색 바탕 + 왼쪽 위 시리즈·알약 꼬리표 + 이모지 + 큰 두 줄 (promo169 의 표지 그대로).
사용: cd yt-studio/pipeline && python jobs/1분칼럼/flat_cover.py 1207
eps.py 의 편에 "flat": {"color": "#7B1E3C", "emoji": "🎁", "lines": ["…", "…"], "series": "…", "sec": 5.0} 가 있어야 한다.
결과: projects/…/{key}/{key}_가로.mp4 (본편 앞 sec 초를 움직이는 단색 표지로 덮음) · {key}_표지_가로.jpg (썸네일)"""
import subprocess, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE)); sys.path.insert(0, str(HERE.parents[3] / ".claude/skills/video-factory/scripts"))
import promo169 as P
from eps import EPS
R = Path("projects/saga/column/1분칼럼")
for ep in EPS:
    if ep["key"] not in sys.argv[1:]:
        continue
    fl = ep["flat"]; W = R / ep["key"]; sec = fl.get("sec", 5.0); FADE = 0.45
    sp = {"colors": {"dark": fl["color"], "tint": "#FFFFFF", "ink": "#1B1B1B"}, "series": fl.get("series", "FEBC 극동방송 1분 칼럼"),
          "group": ep["speaker"], "cover": {"emoji": fl["emoji"], "lines": fl["lines"]}}
    pr = P.Promo(sp, W)
    clip = W / "flat_cover.mov"
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{P.W}x{P.H}", "-r", str(P.FPS), "-i", "-",
                            "-c:v", "qtrle", str(clip)], stdin=subprocess.PIPE)
    for fi in range(int(sec * P.FPS)):
        t = fi / P.FPS
        im = pr.cover(t)
        if t > sec - FADE:                                   # 끝에서 서서히 사라지며 본편으로
            a = im.getchannel("A").point(lambda v, k=(sec - t) / FADE: int(v * k)); im.putalpha(a)
        enc.stdin.write(im.tobytes())
        if fi == int(1.6 * P.FPS):
            im.convert("RGB").save(W / f"{ep['key']}_표지_가로.jpg", quality=93)
    enc.stdin.close(); enc.wait()
    raw, out = W / f"{ep['key']}_가로_본편.mp4", W / f"{ep['key']}_가로.mp4"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(raw), "-i", str(clip), "-filter_complex",
                    f"[0:v][1:v]overlay=0:0:enable='lt(t,{sec})':eof_action=pass[v]", "-map", "[v]", "-map", "0:a",
                    "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", str(out)], check=True)
    print("DONE", out)
