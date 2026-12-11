UPDATE website_images
SET url = '/hero-model.jpg',
    alt = 'Stylish modern beauty portrait with glowing skin and soft glam makeup',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = 'hero' AND (
  url LIKE '%spark-obsidian-beauty.webp%'
  OR url LIKE '%/photos/owner-hero.jpg%'
  OR url LIKE '%/placeholders/%'
  OR url LIKE '%/public/ai/%'
);

UPDATE website_image_library
SET current_image = '/hero-model.jpg',
    synced_image = '/hero-model.jpg',
    image_description = 'Stylish modern beauty portrait with glowing skin and soft glam makeup'
WHERE id = 'hero' AND (
  current_image LIKE '%spark-obsidian-beauty.webp%'
  OR current_image LIKE '%/photos/owner-hero.jpg%'
  OR current_image LIKE '%/placeholders/%'
  OR current_image LIKE '%/public/ai/%'
);
