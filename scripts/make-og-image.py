"""Compose the premium social share image from the official logo and salon portrait."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFont

ROOT = Path(__file__).resolve().parents[1]
LOGO = Path(r"C:\Users\91638\AppData\Local\Temp\spark-logo.jpg")
PORTRAIT = ROOT / "public" / "photos" / "owner-hero.jpg"
OUTPUT = ROOT / "public" / "og-image.jpg"

W, H = 1200, 630
GOLD = (214, 184, 112)
CREAM = (247, 244, 237)


def cover(image: Image.Image, width: int, height: int, focus_y: float = 0.28) -> Image.Image:
    scale = max(width / image.width, height / image.height)
    resized = image.resize((round(image.width * scale), round(image.height * scale)), Image.Resampling.LANCZOS)
    left = max(0, (resized.width - width) // 2)
    top = max(0, min(resized.height - height, round((resized.height - height) * focus_y)))
    return resized.crop((left, top, left + width, top + height))


def logo_mark() -> Image.Image:
    source = Image.open(LOGO).convert("RGBA")
    pixels = source.load()
    xs, ys = [], []
    for y in range(source.height):
        for x in range(source.width):
            r, g, b, _ = pixels[x, y]
            if r + g + b > 48:
                xs.append(x)
                ys.append(y)
    pad = 8
    box = (max(0, min(xs) - pad), max(0, min(ys) - pad), min(source.width, max(xs) + pad), min(source.height, max(ys) + pad))
    cropped = source.crop(box)
    cleaned = []
    for r, g, b, _ in cropped.getdata():
        luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b
        alpha = 0 if luminance < 16 else min(255, int((luminance - 16) * 3.2))
        cleaned.append((r, g, b, alpha))
    cropped.putdata(cleaned)
    target_w = 560
    target_h = round(cropped.height * target_w / cropped.width)
    return cropped.resize((target_w, target_h), Image.Resampling.LANCZOS)


def main() -> None:
    portrait = cover(Image.open(PORTRAIT).convert("RGB"), W, H, 0.18)
    portrait = ImageEnhance.Color(portrait).enhance(0.92)
    portrait = ImageEnhance.Brightness(portrait).enhance(0.42)
    canvas = portrait.convert("RGBA")

    shade = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    shade_draw = ImageDraw.Draw(shade)
    for x in range(W):
        edge = min(x, W - 1 - x) / (W / 2)
        alpha = int(118 + (1 - edge) * 70)
        shade_draw.line([(x, 0), (x, H)], fill=(12, 11, 10, min(210, alpha)))
    canvas = Image.alpha_composite(canvas, shade)

    draw = ImageDraw.Draw(canvas)
    draw.rectangle((28, 28, W - 29, H - 29), outline=GOLD + (210,), width=2)
    draw.rectangle((38, 38, W - 39, H - 39), outline=GOLD + (90,), width=1)

    mark = logo_mark()
    canvas.alpha_composite(mark, ((W - mark.width) // 2, 168))

    eyebrow = ImageFont.truetype(r"C:\Windows\Fonts\segoeui.ttf", 18)
    title = ImageFont.truetype(r"C:\Windows\Fonts\georgia.ttf", 28)
    tagline = ImageFont.truetype(r"C:\Windows\Fonts\georgiai.ttf", 26)

    def center(text: str, font: ImageFont.FreeTypeFont, y: int, fill: tuple[int, int, int, int]) -> None:
        box = draw.textbbox((0, 0), text, font=font)
        draw.text(((W - (box[2] - box[0])) / 2, y), text, font=font, fill=fill)

    center("SPARK SALON  &  ACADEMY", eyebrow, 118, GOLD + (255,))
    draw.line((470, 430, 730, 430), fill=GOLD + (200,), width=1)
    center("Premium salon and academy", title, 448, CREAM + (255,))
    center("Where Beauty Meets Artistry.", tagline, 488, GOLD + (255,))
    center("THANJAVUR", eyebrow, 532, CREAM + (220,))

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(OUTPUT, "JPEG", quality=88, optimize=True, progressive=True)
    print(OUTPUT, OUTPUT.stat().st_size)


if __name__ == "__main__":
    main()
