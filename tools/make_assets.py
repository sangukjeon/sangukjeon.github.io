"""사이트 그림과 글꼴을 만든다.

  python tools/make_assets.py          # 셋 다
  python tools/make_assets.py font     # 글꼴만 (index.html · app.js 글자를 바꾼 뒤)
  python tools/make_assets.py img og   # 그림 · 미리보기 그림만

원본은 tools/src/ 에 둔다 (저장소에는 올리지 않음):
  tools/src/img/*.jpg|png              -> assets/img/*.webp
  tools/src/fonts/PretendardVariable.woff2 + LICENSE.txt
                                       -> assets/fonts/sanguk-sans.woff2 + OFL.txt
  (글꼴 + 그림)                         -> assets/og-card.png (링크 미리보기, 1200x630)

필요한 것: tools/requirements.txt (Pillow · fonttools · brotli)
"""
from __future__ import annotations

import io
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "tools" / "src"
FONT_NAME = "Sanguk Sans"  # OFL 예약 이름(Pretendard)을 피하려고 줄인 글꼴은 이름을 바꾼다

# design.md 색
BG, TEXT, SUB, LINE, ACCENT, SOFT = "#FFFFFF", "#18181B", "#626A78", "#E4E7EC", "#2563EB", "#EFF4FF"


def make_images() -> None:
    from PIL import Image

    out_dir = ROOT / "assets" / "img"
    out_dir.mkdir(parents=True, exist_ok=True)
    before = after = 0
    for src in sorted((SRC / "img").glob("*")):
        if src.suffix.lower() not in {".jpg", ".jpeg", ".png"}:
            continue
        dst = out_dir / (src.stem + ".webp")
        with Image.open(src) as im:
            has_alpha = im.mode in ("RGBA", "LA") or "transparency" in im.info
            im = im.convert("RGBA" if has_alpha else "RGB")
            if src.stem == "profile-sketch":  # 선 그림은 손실 없이
                im.save(dst, "WEBP", lossless=True, method=6)
            else:
                im.save(dst, "WEBP", quality=80 if not has_alpha else 86, method=6)
        before += src.stat().st_size
        after += dst.stat().st_size
        print(f"  {src.name:28s} {src.stat().st_size // 1024:5d} KB -> {dst.stat().st_size // 1024:5d} KB")
    print(f"그림: {before // 1024} KB -> {after // 1024} KB")


def site_text() -> str:
    text = ""
    for name in ("index.html", "app.js", "tools/resume.html"):
        text += (ROOT / name).read_text(encoding="utf-8")
    text = re.sub(r"<svg[\s\S]*?</svg>", " ", text)  # 아이콘 경로 숫자는 빼도 됨 (어차피 ASCII)
    return text


def make_font() -> None:
    from fontTools import subset
    from fontTools.ttLib import TTFont

    src = SRC / "fonts" / "PretendardVariable.woff2"
    out_dir = ROOT / "assets" / "fonts"
    out_dir.mkdir(parents=True, exist_ok=True)

    chars = set(site_text())
    chars |= {chr(c) for c in range(0x20, 0x7F)}  # 영문 · 숫자 · 기호 전부
    chars |= set("·–—…“”‘’→←↑↓×°%₩ ⁠")  # app.js가 줄 넘김용으로 넣는 붙임 공백 · 붙임 기호
    hangul = sum(1 for c in chars if "가" <= c <= "힣")

    font = TTFont(src)
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.name_languages = ["*"]
    opts.notdef_outline = True
    opts.drop_tables += ["DSIG"]
    sub = subset.Subsetter(options=opts)
    sub.populate(unicodes={ord(c) for c in chars})
    sub.subset(font)

    # 이름 바꾸기 (OFL: 고친 판은 예약 이름 'Pretendard'를 쓰지 않는다)
    name = font["name"]
    for rec in name.names:
        try:
            s = rec.toUnicode()
        except UnicodeDecodeError:
            continue
        if "Pretendard" in s:
            rec.string = s.replace("Pretendard Variable", FONT_NAME).replace("PretendardVariable", FONT_NAME.replace(" ", "")).replace("Pretendard", FONT_NAME)
    dst = out_dir / "sanguk-sans.woff2"
    font.flavor = "woff2"
    font.save(dst)

    lic = (SRC / "fonts" / "LICENSE.txt").read_text(encoding="utf-8")
    (out_dir / "OFL.txt").write_text(
        "assets/fonts/sanguk-sans.woff2 는 Pretendard Variable 1.3.9 에서 이 사이트에 쓰인 글자만 남긴 판이에요.\n"
        "SIL Open Font License 1.1 의 예약 글꼴 이름(Pretendard)을 지키려고 이름을 'Sanguk Sans' 로 바꿨어요.\n"
        "원본: https://github.com/orioncactus/pretendard\n\n" + lic,
        encoding="utf-8",
    )
    print(f"글꼴: 글자 {len(chars)}개 (한글 {hangul}자) -> {dst.stat().st_size // 1024} KB")


def static_font(weight: int):
    """가변 글꼴에서 한 굵기만 뽑아 Pillow에 넘긴다."""
    from fontTools.ttLib import TTFont
    from fontTools.varLib import instancer

    font = TTFont(SRC / "fonts" / "PretendardVariable.woff2")
    inst = instancer.instantiateVariableFont(font, {"wght": weight})
    inst.flavor = None
    buf = io.BytesIO()
    inst.save(buf)
    buf.seek(0)
    return buf


def mix(fg: str, bg: str, a: float) -> tuple:
    f = [int(fg[i:i + 2], 16) for i in (1, 3, 5)]
    b = [int(bg[i:i + 2], 16) for i in (1, 3, 5)]
    return tuple(round(b[k] + (f[k] - b[k]) * a) for k in range(3))


def make_og() -> None:
    from PIL import Image, ImageDraw, ImageFont

    W, H = 1200, 630
    im = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(im)
    f_name = ImageFont.truetype(static_font(800), 168)
    f_lead = ImageFont.truetype(static_font(600), 40)
    f_small = ImageFont.truetype(static_font(500), 28)

    pad = 80
    # 오른쪽: 기여 점 그래프 느낌의 점 (크기 = 그날의 양)
    radii = [2.2, 3.6, 4.4, 5.1, 5.8]
    pattern = "0001000201000010003000102300100024300012434001234410234442"
    cell, cols, rows = 30, 9, 7
    gx, gy = W - pad - cols * cell, 150
    for i in range(cols * rows):
        lv = int(pattern[(i * 7 + i // cols) % len(pattern)])
        cx, cy = gx + (i % cols) * cell + cell / 2, gy + (i // cols) * cell + cell / 2
        r = radii[lv] * 1.9
        # 사이트의 .c-dot 과 같게: 0은 선 색, 1~4는 강조색을 옅게(.35 · .55 · .78 · 1)
        color = LINE if lv == 0 else mix(ACCENT, BG, [0, .35, .55, .78, 1][lv])
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=color)

    d.text((pad, 92), "STUDENT DEVELOPER · HARDWARE · SOFTWARE · INFRA", font=f_small, fill=SUB)
    d.text((pad, 150), "전상욱", font=f_name, fill=TEXT)
    w = d.textlength("전상욱", font=f_name)
    d.ellipse([pad + w + 14, 290, pad + w + 50, 326], fill=ACCENT)  # 이름 뒤 점

    d.text((pad, 380), "직접 만들어 보며 배우는 학생 개발자", font=f_lead, fill=TEXT)
    d.text((pad, 436), "펠로바 PELOVA · DOTCI · 감정 일기장 · 우송대 학식", font=f_small, fill=SUB)

    # 아래 띠: 북경이공대 수료 (강조 옅게)
    d.rectangle([0, H - 96, W, H], fill=SOFT)
    d.text((pad, H - 68), "북경이공대학교 여름학기 2026 수료  ·  DOTCI 1위  ·  github.com/sangukjeon", font=f_small, fill=ACCENT)

    dst = ROOT / "assets" / "og-card.png"
    im.save(dst, "PNG", optimize=True)
    print(f"미리보기 그림: {dst.relative_to(ROOT)} ({dst.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    jobs = sys.argv[1:] or ["img", "font", "og"]
    if "img" in jobs:
        make_images()
    if "font" in jobs:
        make_font()
    if "og" in jobs:
        make_og()
