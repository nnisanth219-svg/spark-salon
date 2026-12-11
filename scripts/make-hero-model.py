"""Compose a frameless hero portrait that fades into the dark homepage background."""
from pathlib import Path
import base64
from PIL import Image, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(r"C:\Users\91638\AppData\Local\Temp\spark-skin-model-glow-2.webp")
OUT = ROOT / "public" / "hero-model.jpg"
DATA = ROOT / "src" / "lib" / "hero-model-data.ts"
BACKGROUND = (20, 19, 17)

source = Image.open(SOURCE).convert("RGB")
portrait = source.crop((500, 0, 1440, 1024))
portrait = portrait.resize((1120, 1220), Image.Resampling.LANCZOS)
portrait = ImageEnhance.Contrast(portrait).enhance(1.04)
portrait = ImageEnhance.Color(portrait).enhance(1.03)
portrait = ImageEnhance.Sharpness(portrait).enhance(1.08)
portrait = portrait.filter(ImageFilter.UnsharpMask(radius=1.1, percent=70, threshold=3))

width, height = portrait.size
mask = Image.new("L", (width, height), 255)
pixels = mask.load()
fade_x = int(width * 0.16)
fade_top = int(height * 0.10)
fade_bottom = int(height * 0.14)
for y in range(height):
    top = min(1.0, y / fade_top)
    bottom = min(1.0, (height - 1 - y) / fade_bottom)
    for x in range(width):
        left = min(1.0, x / fade_x)
        right = min(1.0, (width - 1 - x) / fade_x)
        edge = min(left, right, top, bottom)
        pixels[x, y] = int(255 * (edge ** 1.15))
mask = mask.filter(ImageFilter.GaussianBlur(radius=18))

canvas = Image.new("RGB", (width, height), BACKGROUND)
canvas.paste(portrait, (0, 0), mask)
canvas.save(OUT, "JPEG", quality=88, optimize=True, progressive=True)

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
