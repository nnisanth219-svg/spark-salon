import { storage } from '@/lib/storage'

function bytesToBase64(bytes: Uint8Array) {
  let binary = ''
  for (let index = 0; index < bytes.length; index += 0x8000) binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000))
  return btoa(binary)
}

/** Store an admin upload with the managed storage API. Local development keeps the file when MonstarX storage is unavailable. */
export async function storeUploadedFile(key: string, body: ArrayBuffer, contentType: string): Promise<string> {
  try {
    return (await storage.put(key, body, { contentType })).url
  } catch (error) {
    if (!(error instanceof Error) || !error.message.includes('File storage is only available')) throw error
    return `data:${contentType};base64,${bytesToBase64(new Uint8Array(body))}`
  }
}
