UPDATE website_images
SET url = '/hero-model.jpg?v=2',
    alt = 'Stylish modern beauty portrait with glowing skin and soft glam makeup',
    updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
WHERE id = 'hero' AND url LIKE '%/photos/owner-hero.jpg%';

UPDATE website_image_library
SET current_image = '/hero-model.jpg?v=2',
    synced_image = '/hero-model.jpg?v=2',
    image_description = 'Stylish modern beauty portrait with glowing skin and soft glam makeup'
WHERE id = 'hero' AND current_image LIKE '%/photos/owner-hero.jpg%';
