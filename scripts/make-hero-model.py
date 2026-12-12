"""Compose a seamless dark-luxury hero portrait that merges into the site background."""
from pathlib import Path
import base64
from PIL import Image, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(r"C:\Users\91638\AppData\Local\Temp\spark-obsidian-beauty.webp")
OUT = ROOT / "public" / "hero-model.jpg"
DATA = ROOT / "src" / "lib" / "hero-model-data.ts"
# Match .cinematic-hero background #141311
BACKGROUND = (20, 19, 17)

source = Image.open(SOURCE).convert("RGB")
# Model lives on the right of the landscape original; keep her and a dark margin on the left.
crop = source.crop((780, 0, 1792, 1024))
canvas_w, canvas_h = 1200, 1400
scale = max(canvas_w / crop.width, canvas_h / crop.height)
fitted = crop.resize((round(crop.width * scale), round(crop.height * scale)), Image.Resampling.LANCZOS)
# Bias the crop toward the face / shoulder so cover placement stays elegant.
left = max(0, fitted.width - canvas_w)
top = max(0, (fitted.height - canvas_h) // 5)
portrait = fitted.crop((left, top, left + canvas_w, top + canvas_h))

# Gentle luxury grade: slightly deeper shadows, preserve skin.
portrait = ImageEnhance.Brightness(portrait).enhance(0.97)
portrait = ImageEnhance.Contrast(portrait).enhance(1.06)
portrait = ImageEnhance.Color(portrait).enhance(0.98)

# Soft radial-edge merge into the hero background (stronger on the left toward copy).
mask = Image.new("L", (canvas_w, canvas_h), 255)
pixels = mask.load()
fade_left = int(canvas_w * 0.28)
fade_right = int(canvas_w * 0.10)
fade_top = int(canvas_h * 0.14)
fade_bottom = int(canvas_h * 0.18)
for y in range(canvas_h):
    top_t = min(1.0, y / fade_top) if fade_top else 1.0
    bottom_t = min(1.0, (canvas_h - 1 - y) / fade_bottom) if fade_bottom else 1.0
    for x in range(canvas_w):
        left_t = min(1.0, x / fade_left) if fade_left else 1.0
        right_t = min(1.0, (canvas_w - 1 - x) / fade_right) if fade_right else 1.0
        # Ease the left more aggressively so the photo dissolves into the headline field.
        left_eased = left_t ** 1.35
        edge = min(left_eased, right_t, top_t ** 1.1, bottom_t ** 1.15)
        pixels[x, y] = int(255 * edge)
mask = mask.filter(ImageFilter.GaussianBlur(radius=42))

canvas = Image.new("RGB", (canvas_w, canvas_h), BACKGROUND)
canvas.paste(portrait, (0, 0), mask)
canvas.save(OUT, "JPEG", quality=90, optimize=True, progressive=True)

encoded = base64.b64encode(OUT.read_bytes()).decode("ascii")
chunks = [encoded[i:i + 120] for i in range(0, len(encoded), 120)]
lines = ",\n".join(f"'{chunk}'" for chunk in chunks)
DATA.write_text(
    "const HERO_MODEL_BASE64 = [\n"
    + lines
    + "\n].join('')\n\n"
    "export function heroModelJpeg() {\n"
    "  const binary = atob(HERO_MODEL_BASE64)\n"
    "  const bytes = new Uint8Array(binary.length)\n"
    "  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)\n"
    "  return bytes\n"
    "}\n",
    encoding="utf-8",
)
print(OUT, OUT.stat().st_size, canvas.size)
print(DATA, DATA.stat().st_size)
