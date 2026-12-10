import type { ImageOverride } from './site-images'
import type { WebsiteDocument } from './website-content'

export type WebsiteSnapshot = { images: ImageOverride[]; documents: WebsiteDocument[]; mediaRevision: number }
export type PublishedSnapshot = WebsiteSnapshot & { publicationRevision: number; publishedAt: string }
export type PublicationStatus = { draftRevision: number; publishedRevision: number; publishedAt: string; operationId: string }
export function parseSnapshot(value: string): WebsiteSnapshot {
  const parsed: unknown = JSON.parse(value)
  if (!parsed || typeof parsed !== 'object' || !('images' in parsed) || !Array.isArray(parsed.images) || !('documents' in parsed) || !Array.isArray(parsed.documents) || !('mediaRevision' in parsed) || typeof parsed.mediaRevision !== 'number') throw new Error('Published website content is unavailable.')
  return parsed as WebsiteSnapshot
}
