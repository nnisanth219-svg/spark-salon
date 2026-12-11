DROP TRIGGER IF EXISTS website_image_library_publish;
CREATE TRIGGER website_image_library_publish BEFORE UPDATE OF current_image ON website_image_library
WHEN NEW.current_image IS NOT OLD.current_image AND NEW.synced_image IS OLD.synced_image
BEGIN
  SELECT CASE WHEN trim(NEW.current_image) <> NEW.current_image OR NOT (NEW.current_image LIKE 'https://_%' OR (NEW.current_image LIKE '/_%' AND NEW.current_image NOT LIKE '//%' AND (NEW.current_image NOT LIKE '/api/files/%' OR NEW.current_image LIKE '/api/files/public/%'))) THEN RAISE(ABORT, 'Use a public HTTPS media address or a public website media path. Private file addresses require sign-in and cannot be used here.') END;
  SELECT CASE WHEN NEW.id LIKE 'video-%' AND lower(CASE WHEN instr(NEW.current_image, '?') > 0 THEN substr(NEW.current_image, 1, instr(NEW.current_image, '?') - 1) ELSE NEW.current_image END) NOT LIKE '%.mp4' THEN RAISE(ABORT, 'For a video use a direct public MP4 file address, not an Instagram page.') END;
  INSERT INTO website_image_history (id, image_id, image_url, image_description, credit, source_url, taken_on, archive, replaced_at)
  SELECT lower(hex(randomblob(16))), OLD.id, OLD.current_image, COALESCE(w.alt, OLD.image_description), COALESCE(w.credit, ''), COALESCE(w.source_url, ''), COALESCE(w.taken_on, ''), COALESCE(w.archive, 0), strftime('%Y-%m-%dT%H:%M:%fZ','now') FROM (SELECT 1) AS singleton LEFT JOIN website_images AS w ON w.id = OLD.id AND w.url = OLD.current_image;
  INSERT INTO website_images (id, url, alt, updated_at, operation_id, credit, source_url, taken_on, archive)
  VALUES (NEW.id, NEW.current_image, NEW.image_description, strftime('%Y-%m-%dT%H:%M:%fZ','now'), '', '', '', '', 0)
  ON CONFLICT(id) DO UPDATE SET url=excluded.url, alt=excluded.alt, updated_at=excluded.updated_at, operation_id='', credit='', source_url='', taken_on='', archive=0;
END;
