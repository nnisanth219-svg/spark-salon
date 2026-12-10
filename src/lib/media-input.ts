import type { InputIssue } from '@/lib/monstarx/validation'

export const mediaUploadSchema = {
  safeParse(input: unknown) {
    const data = input instanceof FormData ? input : null
    const file = data?.get('file')
    const kind = data?.get('kind')
    const issues: InputIssue[] = []
    if (kind !== 'image' && kind !== 'video') issues.push({ path: ['file'], message: 'Choose a photograph, video cover or MP4 video to upload.' })
    if (!(file instanceof File) || !file.size) issues.push({ path: ['file'], message: 'Choose a file before uploading.' })
    else if (kind === 'video' ? file.type !== 'video/mp4' : !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) issues.push({ path: ['file'], message: kind === 'video' ? 'Choose an MP4 video for the playable video address.' : 'Choose a JPG, PNG or WebP image for this photograph or video cover.' })
    else if (file.size > (kind === 'video' ? 50 : 5) * 1024 * 1024) issues.push({ path: ['file'], message: kind === 'video' ? 'Choose an MP4 video of at most 50 MB.' : 'Choose an image of at most 5 MB.' })
    if (!/^[\w-]{36}$/.test(String(data?.get('operationId') ?? ''))) issues.push({ message: 'Please start this upload from the editor.' })
    return issues.length ? { success: false as const, error: { issues } } : { success: true as const, data: data! }
  },
}
