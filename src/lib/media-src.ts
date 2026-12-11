// MonstarX GitHub sync skips binary files, so /photos and /videos are missing on the hosted site.
// The same files are public on GitHub, and jsDelivr serves them with the correct image or video type.
const CDN = 'https://cdn.jsdelivr.net/gh/nnisanth219-svg/spark-salon@main/public'

export function mediaSrc(src: string) {
  if (src.startsWith('/photos/') || src.startsWith('/videos/') || src.startsWith('/hero-model.jpg')) return `${CDN}${src}`
  return src
}

// Manage → Admin loads image addresses directly. Relative /photos paths are missing on the hosted app,
// so the library stores the public address that actually displays the current file.
export function libraryImageSrc(src: string) {
  if (!src) return src
  return mediaSrc(src)
}
