from pathlib import Path
from PIL import Image, ImageOps
import json

src_dir = Path(r"C:\Users\91638\.cursor\projects\c-Users-91638-Downloads-spark-salon\assets")
out_dir = Path("public/photos")
out_dir.mkdir(parents=True, exist_ok=True)

picks = [
  ("IMG_0766-6bd9fc8f-466d-4001-a1fa-4fe5b896c3aa.jpg", "gallery-bridal-1", "Bridal", "Traditional South Indian bridal look with temple jewellery and jasmine"),
  ("IMG_0759-7c5cf189-6b07-4342-83ab-86936cd397bc.jpg", "gallery-bridal-2", "Bridal", "Bridal beauty portrait with gold jewellery and a warm smile"),
  ("IMG_0762-2a4eb643-1a38-4757-b6bd-c2a79103eb4e.jpg", "gallery-bridal-3", "Bridal", "Close bridal portrait with temple jewellery and jasmine gajra"),
  ("IMG_0763-1f95b473-3d44-4007-ba5e-d3c8cb85e3c3.jpg", "gallery-bridal-4", "Bridal", "Bridal studio portrait in pink silk saree with gold jewellery"),
  ("IMG_0589-09366e5e-de05-4493-b40b-0d3c841c6094.jpg", "gallery-bridal-5", "Bridal", "Bridal smile with gold maang tikka and temple jewellery"),
  ("IMG_0773-f0c53937-7149-4901-bfbd-804c9bf01b33.jpg", "gallery-bridal-6", "Bridal", "Bridal portrait in magenta silk saree with gold jewellery"),
  ("IMG_1444.JPG-d8c9c952-e3f8-49bc-a674-61927121f347.jpg", "gallery-bridal-7", "Bridal", "Outdoor bridal portrait in pink silk saree"),
  ("IMG_1434-8710d88a-486c-4284-b2a4-12d13e5afd20.jpg", "gallery-bridal-8", "Bridal", "Bridal portrait outdoors with henna and gold jewellery"),
  ("IMG_6932.JPG-73fc4dbb-d8b2-4ed4-980f-2c3d5d1ac6c9.jpg", "gallery-bridal-9", "Bridal", "Outdoor bridal look in pink silk saree"),
  ("IMG_1442.JPG-245bdd77-6f39-49d4-996a-5ac75747b5e1.jpg", "gallery-bridal-10", "Bridal", "Garden bridal portrait with temple jewellery"),
  ("IMG_0659-fd4159b2-dbc1-4da1-9db5-b2f39048a4ee.jpg", "gallery-hair-1", "Hair", "Layered haircut with glossy curls and soft volume"),
  ("IMG_0575-f6923849-ed8f-452f-86a8-37941f40a1b0.jpg", "gallery-beauty-1", "Beauty", "Occasion beauty look in green silk saree with jasmine"),
  ("IMG_8725-c758ba35-22e3-4e3d-9bcc-22a046ffbcab.jpg", "gallery-academy-1", "Academy", "Spark Academy advanced makeup course certificate presentation"),
  ("IMG_0581-821d5034-e795-4597-9447-9bbe00a30d10.jpg", "gallery-academy-2", "Academy", "Spark Academy graduates with course certificates"),
  ("IMG_0713-67e9d0ae-d273-400a-a370-74b478303e10.jpg", "gallery-academy-3", "Academy", "Spark Salon certificate presentation in the academy"),
]

entries = []
for filename, id_, category, alt in picks:
    src = src_dir / filename
    if not src.exists():
        raise SystemExit(f"missing {src}")
    img = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    w, h = img.size
    max_edge = 1600
    if max(w, h) > max_edge:
        if w >= h:
            nh = int(h * max_edge / w)
            img = img.resize((max_edge, nh), Image.Resampling.LANCZOS)
        else:
            nw = int(w * max_edge / h)
            img = img.resize((nw, max_edge), Image.Resampling.LANCZOS)
    out_name = f"{id_}.jpg"
    out = out_dir / out_name
    img.save(out, "JPEG", quality=88, optimize=True)
    tw, th = img.size
    entries.append({
        "id": id_,
        "src": f"/photos/{out_name}",
        "alt": alt,
        "credit": "Spark Salon",
        "sourceUrl": "",
        "category": category,
        "width": tw,
        "height": th,
        "date": "",
        "isPromotion": False,
        "enabled": True,
    })
    print(f"ok {out_name} {tw}x{th} {out.stat().st_size}")

Path("src/lib/gallery-owner-media.generated.json").write_text(json.dumps(entries, indent=2), encoding="utf-8")
print("wrote", len(entries), "entries")
