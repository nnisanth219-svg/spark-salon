// MonstarX GitHub sync skips binary files, so /photos, /videos and PDFs are missing on the hosted site.
// The same files are public on GitHub, and jsDelivr serves them with the correct content type.
export const MEDIA_CDN = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public'

function needsCdn(pathname: string) {
  return (
    pathname.startsWith('/photos/') ||
    pathname.startsWith('/videos/') ||
    pathname.endsWith('.pdf')
  )
}

export function mediaSrc(src: string) {
  // Local Vite public/ files should win in development so new owner photos preview immediately.
  if (!src || import.meta.env.DEV) return src
  if (/^https?:\/\//i.test(src) || src.startsWith('data:')) return src
  const pathname = src.split(/[?#]/)[0] ?? src
  if (needsCdn(pathname) && pathname.startsWith('/')) return `${MEDIA_CDN}${src}`
  return src
}

// Manage → Admin loads image addresses directly. Relative /photos paths are missing on the hosted app,
// so the library stores the public address that actually displays the current file.
export function libraryImageSrc(src: string) {
  if (!src) return src
  return mediaSrc(src)
}
