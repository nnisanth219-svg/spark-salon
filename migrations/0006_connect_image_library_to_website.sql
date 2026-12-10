ALTER TABLE website_image_library ADD COLUMN synced_image TEXT NOT NULL DEFAULT '';
UPDATE website_image_library SET synced_image = current_image;
CREATE TRIGGER IF NOT EXISTS website_image_library_publish BEFORE UPDATE OF current_image ON website_image_library
WHEN NEW.current_image IS NOT OLD.current_image AND NEW.synced_image IS OLD.synced_image
BEGIN
  SELECT CASE WHEN trim(NEW.current_image) <> NEW.current_image OR NOT (NEW.current_image LIKE 'https://_%' OR (NEW.current_image LIKE '/_%' AND NEW.current_image NOT LIKE '//%' AND NEW.current_image NOT LIKE '/api/files/%')) THEN RAISE(ABORT, 'Use a public HTTPS image address or a public website image path.') END;
  INSERT INTO website_images (id, url, alt, updated_at, operation_id, credit, source_url, taken_on, archive)
  VALUES (NEW.id, NEW.current_image, NEW.image_description, strftime('%Y-%m-%dT%H:%M:%fZ','now'), '', '', '', '', 0)
  ON CONFLICT(id) DO UPDATE SET url=excluded.url, alt=excluded.alt, updated_at=excluded.updated_at, operation_id='', credit='', source_url='', taken_on='', archive=0;
END;
CREATE TRIGGER IF NOT EXISTS website_image_library_mark_synced AFTER UPDATE OF current_image ON website_image_library
WHEN NEW.current_image IS NOT OLD.current_image AND NEW.synced_image IS OLD.synced_image
BEGIN
  UPDATE website_image_library SET synced_image = NEW.current_image WHERE id = NEW.id;
END;
