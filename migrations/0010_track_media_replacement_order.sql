ALTER TABLE website_images ADD COLUMN media_revision INTEGER NOT NULL DEFAULT 0;
DROP TRIGGER IF EXISTS media_revision_insert;
DROP TRIGGER IF EXISTS media_revision_update;
CREATE TRIGGER media_revision_insert AFTER INSERT ON website_images WHEN NEW.id LIKE 'photo-%' OR NEW.id LIKE 'poster-%' OR NEW.id LIKE 'video-%' BEGIN UPDATE website_media_revision SET revision=revision+1 WHERE id='media'; UPDATE website_images SET media_revision=(SELECT revision FROM website_media_revision WHERE id='media') WHERE id=NEW.id; END;
CREATE TRIGGER media_revision_update AFTER UPDATE OF url, alt, updated_at, operation_id, credit, source_url, taken_on, archive ON website_images WHEN NEW.id LIKE 'photo-%' OR NEW.id LIKE 'poster-%' OR NEW.id LIKE 'video-%' BEGIN UPDATE website_media_revision SET revision=revision+1 WHERE id='media'; UPDATE website_images SET media_revision=(SELECT revision FROM website_media_revision WHERE id='media') WHERE id=NEW.id; END;
