CREATE TABLE IF NOT EXISTS website_image_history (id TEXT PRIMARY KEY NOT NULL, image_id TEXT NOT NULL, image_url TEXT NOT NULL, image_description TEXT NOT NULL, credit TEXT NOT NULL DEFAULT '', source_url TEXT NOT NULL DEFAULT '', taken_on TEXT NOT NULL DEFAULT '', archive INTEGER NOT NULL DEFAULT 0, replaced_at TEXT NOT NULL);
DROP TRIGGER IF EXISTS website_image_library_publish;
CREATE TRIGGER website_image_library_publish BEFORE UPDATE OF current_image ON website_image_library
WHEN NEW.current_image IS NOT OLD.current_image AND NEW.synced_image IS OLD.synced_image
BEGIN
  SELECT CASE WHEN trim(NEW.current_image) <> NEW.current_image OR NOT (NEW.current_image LIKE 'https://_%' OR (NEW.current_image LIKE '/_%' AND NEW.current_image NOT LIKE '//%' AND NEW.current_image NOT LIKE '/api/files/%')) THEN RAISE(ABORT, 'Use a public HTTPS image address or a public website image path.') END;
  INSERT INTO website_image_history (id, image_id, image_url, image_description, credit, source_url, taken_on, archive, replaced_at)
  SELECT lower(hex(randomblob(16))), OLD.id, OLD.current_image, COALESCE(w.alt, OLD.image_description), COALESCE(w.credit, ''), COALESCE(w.source_url, ''), COALESCE(w.taken_on, ''), COALESCE(w.archive, 0), strftime('%Y-%m-%dT%H:%M:%fZ','now') FROM (SELECT 1) AS singleton LEFT JOIN website_images AS w ON w.id = OLD.id AND w.url = OLD.current_image;
  INSERT INTO website_images (id, url, alt, updated_at, operation_id, credit, source_url, taken_on, archive)
  VALUES (NEW.id, NEW.current_image, NEW.image_description, strftime('%Y-%m-%dT%H:%M:%fZ','now'), '', '', '', '', 0)
  ON CONFLICT(id) DO UPDATE SET url=excluded.url, alt=excluded.alt, updated_at=excluded.updated_at, operation_id='', credit='', source_url='', taken_on='', archive=0;
END;
