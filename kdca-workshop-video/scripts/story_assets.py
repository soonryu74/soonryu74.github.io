"""보도자료 PDF → 표지(첫 장) 이미지, 사진 추출. 사용: python3 -I scripts/story_assets.py <첨부파일 폴더>"""
import os, subprocess, sys, glob
src = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "story")
# 장면 key → 후보 첨부파일 번호 (PDF인 것을 고른다)
MAP = {
 "e0122": [304775, 304774], "e0202": [305050, 305049], "e0417": [306395, 306394], "e0517": [307119, 307118],
 "e0604": [307492, 307491], "e0610": [307620, 307619, 307776, 307775], "e0714": [308344, 308343, 308345],
 "e0818": [309003, 309002, 309082], "e0827": [309271, 309270], "e0915": [309730, 309729],
 "e1001": [310083, 310082], "e1127": [311013, 311012],
}
def is_pdf(p): return os.path.exists(p) and open(p, "rb").read(4) == b"%PDF"
for key, ids in MAP.items():
    pdf = next((os.path.join(src, f"{i}.bin") for i in ids if is_pdf(os.path.join(src, f"{i}.bin"))), None)
    if not pdf: print("MISSING", key); continue
    base = os.path.join(out, "covers", key)
    subprocess.run(["pdftoppm", "-f", "1", "-l", "1", "-r", "120", "-jpeg", "-jpegopt", "quality=88", "-singlefile", pdf, base], check=True)
    print("cover", key, os.path.basename(pdf))
