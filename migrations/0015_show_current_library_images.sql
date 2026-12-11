UPDATE website_images
SET url = '/hero-model.jpg?v=2',
    alt = 'Stylish modern beauty portrait with glowing skin and soft glam makeup',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = 'hero' AND url LIKE '%/photos/owner-hero.jpg%';

UPDATE website_images
SET url = '/photos/owner-academy.jpg',
    alt = 'Spark Academy students holding their course certificates in the salon',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = 'academy' AND url LIKE '%spark-academy-editorial.webp%';

UPDATE website_images
SET url = '/photos/owner-academy-1.jpg',
    alt = 'Spark Academy student receiving a course certificate in the salon',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = 'photo-academy-1' AND (
  url LIKE '%spark-academy-editorial.webp%'
  OR url LIKE '%spark-hair-editorial.webp%'
  OR url LIKE '%spark-skin-editorial.webp%'
  OR url LIKE '%spark-nail-editorial.webp%'
  OR url LIKE '%spark-bridal-editorial.webp%'
  OR url LIKE '%spark-obsidian-beauty.webp%'
  OR url LIKE '%spark-skin-model-glow.webp%'
);

UPDATE website_images
SET url = '/photos/owner-academy-2.jpg',
    alt = 'Spark Academy student in a purple kurta holding a course certificate',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = 'photo-academy-2' AND (
  url LIKE '%spark-academy-editorial.webp%'
  OR url LIKE '%spark-hair-editorial.webp%'
  OR url LIKE '%spark-skin-editorial.webp%'
  OR url LIKE '%spark-nail-editorial.webp%'
  OR url LIKE '%spark-bridal-editorial.webp%'
  OR url LIKE '%spark-obsidian-beauty.webp%'
  OR url LIKE '%spark-skin-model-glow.webp%'
);

UPDATE website_images
SET url = '/photos/owner-academy-3.jpg',
    alt = 'Spark Academy student in a teal dress holding a course certificate',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = 'photo-academy-3' AND (
  url LIKE '%spark-academy-editorial.webp%'
  OR url LIKE '%spark-hair-editorial.webp%'
  OR url LIKE '%spark-skin-editorial.webp%'
  OR url LIKE '%spark-nail-editorial.webp%'
  OR url LIKE '%spark-bridal-editorial.webp%'
  OR url LIKE '%spark-obsidian-beauty.webp%'
  OR url LIKE '%spark-skin-model-glow.webp%'
);

UPDATE website_images
SET url = '/photos/owner-academy-4.jpg',
    alt = 'Spark Academy student in a pink saree holding a course certificate',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = 'photo-academy-4' AND (
  url LIKE '%spark-academy-editorial.webp%'
  OR url LIKE '%spark-hair-editorial.webp%'
  OR url LIKE '%spark-skin-editorial.webp%'
  OR url LIKE '%spark-nail-editorial.webp%'
  OR url LIKE '%spark-bridal-editorial.webp%'
  OR url LIKE '%spark-obsidian-beauty.webp%'
  OR url LIKE '%spark-skin-model-glow.webp%'
);

UPDATE website_images
SET url = '/photos/owner-academy-5.jpg',
    alt = 'Spark Academy graduate holding an advanced makeup course certificate',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = 'photo-academy-5' AND (
  url LIKE '%spark-academy-editorial.webp%'
  OR url LIKE '%spark-hair-editorial.webp%'
  OR url LIKE '%spark-skin-editorial.webp%'
  OR url LIKE '%spark-nail-editorial.webp%'
  OR url LIKE '%spark-bridal-editorial.webp%'
  OR url LIKE '%spark-obsidian-beauty.webp%'
  OR url LIKE '%spark-skin-model-glow.webp%'
);

UPDATE website_image_library
SET current_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/hero-model.jpg?v=2',
    synced_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/hero-model.jpg?v=2',
    image_description = 'Stylish modern beauty portrait with glowing skin and soft glam makeup'
WHERE id = 'hero' AND (
  current_image LIKE '%/photos/owner-hero.jpg%'
  OR current_image LIKE '%/hero-model.jpg%'
);

UPDATE website_image_library
SET current_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy.jpg',
    synced_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy.jpg',
    image_description = 'Spark Academy students holding their course certificates in the salon'
WHERE id = 'academy' AND (
  current_image LIKE '%spark-academy-editorial.webp%'
  OR current_image LIKE '%/photos/owner-academy.jpg%'
);

UPDATE website_image_library
SET current_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-1.jpg',
    synced_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-1.jpg',
    image_description = 'Spark Academy student receiving a course certificate in the salon'
WHERE id = 'photo-academy-1' AND (
  current_image LIKE '%spark-academy-editorial.webp%'
  OR current_image LIKE '%spark-hair-editorial.webp%'
  OR current_image LIKE '%spark-skin-editorial.webp%'
  OR current_image LIKE '%spark-nail-editorial.webp%'
  OR current_image LIKE '%spark-bridal-editorial.webp%'
  OR current_image LIKE '%spark-obsidian-beauty.webp%'
  OR current_image LIKE '%spark-skin-model-glow.webp%'
  OR current_image LIKE '%/photos/owner-academy-1.jpg%'
);

UPDATE website_image_library
SET current_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-2.jpg',
    synced_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-2.jpg',
    image_description = 'Spark Academy student in a purple kurta holding a course certificate'
WHERE id = 'photo-academy-2' AND (
  current_image LIKE '%spark-academy-editorial.webp%'
  OR current_image LIKE '%spark-hair-editorial.webp%'
  OR current_image LIKE '%spark-skin-editorial.webp%'
  OR current_image LIKE '%spark-nail-editorial.webp%'
  OR current_image LIKE '%spark-bridal-editorial.webp%'
  OR current_image LIKE '%spark-obsidian-beauty.webp%'
  OR current_image LIKE '%spark-skin-model-glow.webp%'
  OR current_image LIKE '%/photos/owner-academy-2.jpg%'
);

UPDATE website_image_library
SET current_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-3.jpg',
    synced_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-3.jpg',
    image_description = 'Spark Academy student in a teal dress holding a course certificate'
WHERE id = 'photo-academy-3' AND (
  current_image LIKE '%spark-academy-editorial.webp%'
  OR current_image LIKE '%spark-hair-editorial.webp%'
  OR current_image LIKE '%spark-skin-editorial.webp%'
  OR current_image LIKE '%spark-nail-editorial.webp%'
  OR current_image LIKE '%spark-bridal-editorial.webp%'
  OR current_image LIKE '%spark-obsidian-beauty.webp%'
  OR current_image LIKE '%spark-skin-model-glow.webp%'
  OR current_image LIKE '%/photos/owner-academy-3.jpg%'
);

UPDATE website_image_library
SET current_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-4.jpg',
    synced_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-4.jpg',
    image_description = 'Spark Academy student in a pink saree holding a course certificate'
WHERE id = 'photo-academy-4' AND (
  current_image LIKE '%spark-academy-editorial.webp%'
  OR current_image LIKE '%spark-hair-editorial.webp%'
  OR current_image LIKE '%spark-skin-editorial.webp%'
  OR current_image LIKE '%spark-nail-editorial.webp%'
  OR current_image LIKE '%spark-bridal-editorial.webp%'
  OR current_image LIKE '%spark-obsidian-beauty.webp%'
  OR current_image LIKE '%spark-skin-model-glow.webp%'
  OR current_image LIKE '%/photos/owner-academy-4.jpg%'
);

UPDATE website_image_library
SET current_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-5.jpg',
    synced_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-5.jpg',
    image_description = 'Spark Academy graduate holding an advanced makeup course certificate'
WHERE id = 'photo-academy-5' AND (
  current_image LIKE '%spark-academy-editorial.webp%'
  OR current_image LIKE '%spark-hair-editorial.webp%'
  OR current_image LIKE '%spark-skin-editorial.webp%'
  OR current_image LIKE '%spark-nail-editorial.webp%'
  OR current_image LIKE '%spark-bridal-editorial.webp%'
  OR current_image LIKE '%spark-obsidian-beauty.webp%'
  OR current_image LIKE '%spark-skin-model-glow.webp%'
  OR current_image LIKE '%/photos/owner-academy-5.jpg%'
);

UPDATE website_image_library
SET synced_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public' || current_image,
    current_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public' || current_image
WHERE current_image LIKE '/photos/%' OR current_image LIKE '/videos/%';

UPDATE website_image_library
SET current_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/hero-model.jpg?v=2',
    synced_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/hero-model.jpg?v=2'
WHERE id = 'hero' AND current_image LIKE '/hero-model.jpg%';

CREATE TRIGGER IF NOT EXISTS website_image_library_live AFTER UPDATE OF current_image ON website_image_library
WHEN NEW.current_image IS NOT OLD.current_image
BEGIN
  UPDATE website_publication SET published_at = strftime('%Y-%m-%dT%H:%M:%fZ','now') WHERE id = 'website';
END;
