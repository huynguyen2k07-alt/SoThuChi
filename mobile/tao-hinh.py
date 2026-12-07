#!/usr/bin/env python3
"""Vẽ icon và màn hình chờ cho bản web và bản Android (cùng kiểu icon với bản Java: ô xanh, chữ S).

Chạy lại khi muốn đổi icon:  python3 mobile/tao-hinh.py
Kết quả:
  web/icons/                      icon cho trình duyệt, iPhone, cài app từ web
  mobile/android-res/             ghi đè vào android/app/src/main/res khi build APK
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

GOC = Path(__file__).resolve().parent.parent
XANH = (0x5B, 0x8C, 0x5A, 255)
NEN = (0xF5, 0xF2, 0xEA, 255)
CHU_DAM = (0x2F, 0x3B, 0x30, 255)
TRANG = (255, 255, 255, 255)

FONT_DAM = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/ubuntu/Ubuntu-B.ttf",
]


def font(co):
    for duong_dan in FONT_DAM:
        if Path(duong_dan).exists():
            return ImageFont.truetype(duong_dan, co)
    raise SystemExit("Không tìm thấy font đậm (DejaVuSans-Bold)")


def ve_chu_giua(ve, hop, chu, co, mau):
    x0, y0, x1, y1 = hop
    f = font(co)
    b = ve.textbbox((0, 0), chu, font=f)
    w, h = b[2] - b[0], b[3] - b[1]
    ve.text((x0 + (x1 - x0 - w) / 2 - b[0], y0 + (y1 - y0 - h) / 2 - b[1]), chu, font=f, fill=mau)


def icon(co, kieu="bo-goc", ti_le_chu=0.64):
    """kieu: bo-goc (ô bo góc, nền trong), tron (hình tròn), day (phủ kín cả ô)."""
    to = co * 4  # vẽ to rồi thu nhỏ cho mịn
    anh = Image.new("RGBA", (to, to), (0, 0, 0, 0))
    ve = ImageDraw.Draw(anh)
    if kieu == "bo-goc":
        le = round(to * 0.03)
        ve.rounded_rectangle((le, le, to - le, to - le), radius=round(to * 0.22), fill=XANH)
    elif kieu == "tron":
        ve.ellipse((0, 0, to - 1, to - 1), fill=XANH)
    else:
        ve.rectangle((0, 0, to, to), fill=XANH)
    ve_chu_giua(ve, (0, 0, to, to), "S", round(to * ti_le_chu), TRANG)
    return anh.resize((co, co), Image.LANCZOS)


def tien_canh(co):
    """Lớp trước của adaptive icon Android: nền trong, chữ S nằm trong vùng an toàn 66/108."""
    to = co * 4
    anh = Image.new("RGBA", (to, to), (0, 0, 0, 0))
    ve_chu_giua(ImageDraw.Draw(anh), (0, 0, to, to), "S", round(to * 0.40), TRANG)
    return anh.resize((co, co), Image.LANCZOS)


def man_cho(rong, cao):
    anh = Image.new("RGBA", (rong, cao), NEN)
    canh = round(min(rong, cao) * 0.26)
    ic = icon(canh)
    x = (rong - canh) // 2
    y = (cao - canh) // 2 - round(canh * 0.25)
    anh.alpha_composite(ic, (x, y))
    ve = ImageDraw.Draw(anh)
    co_chu = max(12, round(canh * 0.2))
    ve_chu_giua(ve, (0, y + canh + round(canh * 0.12), rong, y + canh + round(canh * 0.12) + co_chu * 1.4),
                "Sổ Thu Chi", co_chu, CHU_DAM)
    return anh.convert("RGB")


def main():
    web = GOC / "web" / "icons"
    web.mkdir(parents=True, exist_ok=True)
    icon(192).save(web / "icon-192.png")
    icon(512).save(web / "icon-512.png")
    icon(512, "day", 0.46).save(web / "icon-maskable-512.png")
    icon(180, "day", 0.56).convert("RGB").save(web / "apple-touch-icon.png")

    res = GOC / "mobile" / "android-res"
    mat_do = {"mdpi": 1, "hdpi": 1.5, "xhdpi": 2, "xxhdpi": 3, "xxxhdpi": 4}
    for ten, k in mat_do.items():
        thu_muc = res / f"mipmap-{ten}"
        thu_muc.mkdir(parents=True, exist_ok=True)
        icon(round(48 * k)).save(thu_muc / "ic_launcher.png")
        icon(round(48 * k), "tron").save(thu_muc / "ic_launcher_round.png")
        tien_canh(round(108 * k)).save(thu_muc / "ic_launcher_foreground.png")

    (res / "values").mkdir(parents=True, exist_ok=True)
    (res / "values" / "ic_launcher_background.xml").write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n'
        '    <color name="ic_launcher_background">#5B8C5A</color>\n</resources>\n',
        encoding="utf-8")

    cho = {
        "drawable": (480, 320),
        "drawable-port-mdpi": (320, 480), "drawable-port-hdpi": (480, 800),
        "drawable-port-xhdpi": (720, 1280), "drawable-port-xxhdpi": (960, 1600),
        "drawable-port-xxxhdpi": (1280, 1920),
        "drawable-land-mdpi": (480, 320), "drawable-land-hdpi": (800, 480),
        "drawable-land-xhdpi": (1280, 720), "drawable-land-xxhdpi": (1600, 960),
        "drawable-land-xxxhdpi": (1920, 1280),
    }
    for ten, (r, c) in cho.items():
        thu_muc = res / ten
        thu_muc.mkdir(parents=True, exist_ok=True)
        man_cho(r, c).save(thu_muc / "splash.png", optimize=True)
    print("Đã vẽ icon vào", web, "và", res)


if __name__ == "__main__":
    main()
