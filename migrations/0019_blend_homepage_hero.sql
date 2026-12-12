UPDATE website_images
SET url = '/hero-model.jpg?v=blend',
    alt = 'Editorial beauty portrait with sculptural dark hair and luminous makeup',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = 'hero' AND (
  url LIKE '%/hero-model.jpg%'
  OR url LIKE '%spark-obsidian-beauty.webp%'
  OR url LIKE '%/photos/owner-hero.jpg%'
  OR url LIKE '%/placeholders/%'
  OR url LIKE '%/public/ai/%'
  OR url LIKE 'data:image/%'
  OR alt = 'Stylish modern beauty portrait with glowing skin and soft glam makeup'
  OR alt = 'Editorial beauty portrait with sculptural dark hair and luminous makeup'
);

UPDATE website_image_library
SET current_image = '/hero-model.jpg?v=blend',
    synced_image = '/hero-model.jpg?v=blend',
    image_description = 'Editorial beauty portrait with sculptural dark hair and luminous makeup'
WHERE id = 'hero' AND (
  current_image LIKE '%/hero-model.jpg%'
  OR current_image LIKE '%spark-obsidian-beauty.webp%'
  OR current_image LIKE '%/photos/owner-hero.jpg%'
  OR current_image LIKE '%/placeholders/%'
  OR current_image LIKE '%/public/ai/%'
  OR current_image LIKE 'data:image/%'
  OR image_description = 'Stylish modern beauty portrait with glowing skin and soft glam makeup'
  OR image_description = 'Editorial beauty portrait with sculptural dark hair and luminous makeup'
);
