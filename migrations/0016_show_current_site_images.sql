UPDATE website_images
SET url = 'https://files.monstarx.app/pdp6m2imxo/public/images/spark-obsidian-beauty.webp?v=home-20261211',
    alt = 'Editorial beauty portrait with sculptural dark hair and luminous makeup',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = 'hero' AND (
  url LIKE '%/photos/owner-hero.jpg%'
  OR url LIKE '%/hero-model.jpg%'
  OR url LIKE '%/placeholders/%'
  OR url LIKE '%/public/ai/%'
);

UPDATE website_images
SET url = '/spark-logo.svg?v=4',
    alt = 'SPARK Salon & Academy official logo',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = 'logo' AND (
  url LIKE '%/placeholders/%'
  OR url LIKE '%spark-salon-academy%'
  OR url LIKE '%/public/ai/%'
);

UPDATE website_images
SET url = '/photos/owner-hair.jpg',
    alt = 'Long, straight, glossy black hair after a smoothing treatment',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = 'hair' AND (url LIKE '%/placeholders/%' OR url LIKE '%/public/ai/%');

UPDATE website_images
SET url = '/photos/owner-nails.jpg',
    alt = 'Burgundy and gold nail art with a red stone and pearls',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = 'nails' AND (url LIKE '%/placeholders/%' OR url LIKE '%/public/ai/%');

UPDATE website_images
SET url = '/photos/owner-bridal.jpg',
    alt = 'Bridal makeup with a maang tikka, jhumkas and a coral silk saree',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = 'bridal' AND (url LIKE '%/placeholders/%' OR url LIKE '%/public/ai/%');

UPDATE website_images
SET url = '/photos/owner-academy.jpg',
    alt = 'Spark Academy students holding their course certificates in the salon',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = 'academy' AND (
  url LIKE '%/placeholders/%'
  OR url LIKE '%/public/ai/%'
  OR url LIKE '%spark-academy-editorial.webp%'
);

UPDATE website_images
SET url = '/photos/owner-academy-1.jpg',
    alt = 'Spark Academy student receiving a course certificate in the salon',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = 'photo-academy-1' AND (
  url LIKE '%/placeholders/%'
  OR url LIKE '%/public/ai/%'
  OR url LIKE '%spark-academy-editorial.webp%'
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
  url LIKE '%/placeholders/%'
  OR url LIKE '%/public/ai/%'
  OR url LIKE '%spark-academy-editorial.webp%'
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
  url LIKE '%/placeholders/%'
  OR url LIKE '%/public/ai/%'
  OR url LIKE '%spark-academy-editorial.webp%'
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
  url LIKE '%/placeholders/%'
  OR url LIKE '%/public/ai/%'
  OR url LIKE '%spark-academy-editorial.webp%'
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
  url LIKE '%/placeholders/%'
  OR url LIKE '%/public/ai/%'
  OR url LIKE '%spark-academy-editorial.webp%'
  OR url LIKE '%spark-hair-editorial.webp%'
  OR url LIKE '%spark-skin-editorial.webp%'
  OR url LIKE '%spark-nail-editorial.webp%'
  OR url LIKE '%spark-bridal-editorial.webp%'
  OR url LIKE '%spark-obsidian-beauty.webp%'
  OR url LIKE '%spark-skin-model-glow.webp%'
);

UPDATE website_image_library
SET current_image = 'https://files.monstarx.app/pdp6m2imxo/public/images/spark-obsidian-beauty.webp?v=home-20261211',
    synced_image = 'https://files.monstarx.app/pdp6m2imxo/public/images/spark-obsidian-beauty.webp?v=home-20261211',
    image_description = 'Editorial beauty portrait with sculptural dark hair and luminous makeup'
WHERE id = 'hero' AND (
  current_image LIKE '%/photos/owner-hero.jpg%'
  OR current_image LIKE '%/hero-model.jpg%'
  OR current_image LIKE '%/placeholders/%'
  OR current_image LIKE '%/public/ai/%'
);

UPDATE website_image_library
SET current_image = '/spark-logo.svg?v=4',
    synced_image = '/spark-logo.svg?v=4',
    image_description = 'SPARK Salon & Academy official logo'
WHERE id = 'logo' AND (
  current_image LIKE '%/placeholders/%'
  OR current_image LIKE '%spark-salon-academy%'
  OR current_image LIKE '%/public/ai/%'
);

UPDATE website_image_library
SET current_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-hair.jpg',
    synced_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-hair.jpg',
    image_description = 'Long, straight, glossy black hair after a smoothing treatment'
WHERE id = 'hair' AND (current_image LIKE '%/placeholders/%' OR current_image LIKE '%/public/ai/%');

UPDATE website_image_library
SET current_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-nails.jpg',
    synced_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-nails.jpg',
    image_description = 'Burgundy and gold nail art with a red stone and pearls'
WHERE id = 'nails' AND (current_image LIKE '%/placeholders/%' OR current_image LIKE '%/public/ai/%');

UPDATE website_image_library
SET current_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-bridal.jpg',
    synced_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-bridal.jpg',
    image_description = 'Bridal makeup with a maang tikka, jhumkas and a coral silk saree'
WHERE id = 'bridal' AND (current_image LIKE '%/placeholders/%' OR current_image LIKE '%/public/ai/%');

UPDATE website_image_library
SET current_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy.jpg',
    synced_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy.jpg',
    image_description = 'Spark Academy students holding their course certificates in the salon'
WHERE id = 'academy' AND (
  current_image LIKE '%/placeholders/%'
  OR current_image LIKE '%/public/ai/%'
  OR current_image LIKE '%spark-academy-editorial.webp%'
);

UPDATE website_image_library
SET current_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-1.jpg',
    synced_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-1.jpg',
    image_description = 'Spark Academy student receiving a course certificate in the salon'
WHERE id = 'photo-academy-1' AND (
  current_image LIKE '%/placeholders/%'
  OR current_image LIKE '%/public/ai/%'
  OR current_image LIKE '%spark-academy-editorial.webp%'
  OR current_image LIKE '%spark-hair-editorial.webp%'
  OR current_image LIKE '%spark-skin-editorial.webp%'
  OR current_image LIKE '%spark-nail-editorial.webp%'
  OR current_image LIKE '%spark-bridal-editorial.webp%'
  OR current_image LIKE '%spark-obsidian-beauty.webp%'
  OR current_image LIKE '%spark-skin-model-glow.webp%'
);

UPDATE website_image_library
SET current_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-2.jpg',
    synced_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-2.jpg',
    image_description = 'Spark Academy student in a purple kurta holding a course certificate'
WHERE id = 'photo-academy-2' AND (
  current_image LIKE '%/placeholders/%'
  OR current_image LIKE '%/public/ai/%'
  OR current_image LIKE '%spark-academy-editorial.webp%'
  OR current_image LIKE '%spark-hair-editorial.webp%'
  OR current_image LIKE '%spark-skin-editorial.webp%'
  OR current_image LIKE '%spark-nail-editorial.webp%'
  OR current_image LIKE '%spark-bridal-editorial.webp%'
  OR current_image LIKE '%spark-obsidian-beauty.webp%'
  OR current_image LIKE '%spark-skin-model-glow.webp%'
);

UPDATE website_image_library
SET current_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-3.jpg',
    synced_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-3.jpg',
    image_description = 'Spark Academy student in a teal dress holding a course certificate'
WHERE id = 'photo-academy-3' AND (
  current_image LIKE '%/placeholders/%'
  OR current_image LIKE '%/public/ai/%'
  OR current_image LIKE '%spark-academy-editorial.webp%'
  OR current_image LIKE '%spark-hair-editorial.webp%'
  OR current_image LIKE '%spark-skin-editorial.webp%'
  OR current_image LIKE '%spark-nail-editorial.webp%'
  OR current_image LIKE '%spark-bridal-editorial.webp%'
  OR current_image LIKE '%spark-obsidian-beauty.webp%'
  OR current_image LIKE '%spark-skin-model-glow.webp%'
);

UPDATE website_image_library
SET current_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-4.jpg',
    synced_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-4.jpg',
    image_description = 'Spark Academy student in a pink saree holding a course certificate'
WHERE id = 'photo-academy-4' AND (
  current_image LIKE '%/placeholders/%'
  OR current_image LIKE '%/public/ai/%'
  OR current_image LIKE '%spark-academy-editorial.webp%'
  OR current_image LIKE '%spark-hair-editorial.webp%'
  OR current_image LIKE '%spark-skin-editorial.webp%'
  OR current_image LIKE '%spark-nail-editorial.webp%'
  OR current_image LIKE '%spark-bridal-editorial.webp%'
  OR current_image LIKE '%spark-obsidian-beauty.webp%'
  OR current_image LIKE '%spark-skin-model-glow.webp%'
);

UPDATE website_image_library
SET current_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-5.jpg',
    synced_image = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public/photos/owner-academy-5.jpg',
    image_description = 'Spark Academy graduate holding an advanced makeup course certificate'
WHERE id = 'photo-academy-5' AND (
  current_image LIKE '%/placeholders/%'
  OR current_image LIKE '%/public/ai/%'
  OR current_image LIKE '%spark-academy-editorial.webp%'
  OR current_image LIKE '%spark-hair-editorial.webp%'
  OR current_image LIKE '%spark-skin-editorial.webp%'
  OR current_image LIKE '%spark-nail-editorial.webp%'
  OR current_image LIKE '%spark-bridal-editorial.webp%'
  OR current_image LIKE '%spark-obsidian-beauty.webp%'
  OR current_image LIKE '%spark-skin-model-glow.webp%'
);
