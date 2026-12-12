"""Embed public/og-image.jpg as a TypeScript base64 module for hosted fallback."""
from __future__ import annotations

import base64
from pathlib import Path

root = Path(__file__).resolve().parents[1]
jpg = (root / "public" / "og-image.jpg").read_bytes()
b64 = base64.b64encode(jpg).decode("ascii")
chunk_size = 120
chunks = [b64[i : i + chunk_size] for i in range(0, len(b64), chunk_size)]
lines = [f"  '{chunk}'," for chunk in chunks]
content = (
    "const OG_IMAGE_BASE64 = [\n"
    + "\n".join(lines)
    + "\n].join('')\n\n"
    "export function ogImageJpeg() {\n"
    "  const binary = atob(OG_IMAGE_BASE64)\n"
    "  const bytes = new Uint8Array(binary.length)\n"
    "  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)\n"
    "  return bytes\n"
    "}\n"
)
out = root / "src" / "lib" / "og-image-data.ts"
out.write_text(content, encoding="utf-8", newline="\n")
print(f"wrote {out} ({len(jpg)} jpeg bytes, {len(chunks)} chunks)")
