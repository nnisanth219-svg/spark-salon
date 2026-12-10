CREATE TABLE IF NOT EXISTS website_media_revision (id TEXT PRIMARY KEY NOT NULL, revision INTEGER NOT NULL DEFAULT 0);
INSERT OR IGNORE INTO website_media_revision (id,revision) VALUES ('media',0);
ALTER TABLE website_documents ADD COLUMN media_revision INTEGER NOT NULL DEFAULT -1;
CREATE TRIGGER IF NOT EXISTS media_revision_insert AFTER INSERT ON website_images WHEN NEW.id LIKE 'photo-%' OR NEW.id LIKE 'poster-%' OR NEW.id LIKE 'video-%' BEGIN UPDATE website_media_revision SET revision=revision+1 WHERE id='media'; END;
CREATE TRIGGER IF NOT EXISTS media_revision_update AFTER UPDATE ON website_images WHEN NEW.id LIKE 'photo-%' OR NEW.id LIKE 'poster-%' OR NEW.id LIKE 'video-%' BEGIN UPDATE website_media_revision SET revision=revision+1 WHERE id='media'; END;
CREATE TRIGGER IF NOT EXISTS media_revision_delete AFTER DELETE ON website_images WHEN OLD.id LIKE 'photo-%' OR OLD.id LIKE 'poster-%' OR OLD.id LIKE 'video-%' BEGIN UPDATE website_media_revision SET revision=revision+1 WHERE id='media'; END;
CREATE TRIGGER IF NOT EXISTS media_document_guard_insert BEFORE INSERT ON website_documents WHEN NEW.id='media' AND NEW.media_revision <> (SELECT revision FROM website_media_revision WHERE id='media') BEGIN SELECT RAISE(ABORT,'media_replacements_changed'); END;
CREATE TRIGGER IF NOT EXISTS media_document_guard_update BEFORE UPDATE ON website_documents WHEN NEW.id='media' AND NEW.media_revision <> (SELECT revision FROM website_media_revision WHERE id='media') BEGIN SELECT RAISE(ABORT,'media_replacements_changed'); END;
