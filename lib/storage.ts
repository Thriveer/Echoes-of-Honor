import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

export interface StoredFile {
  url: string
  relativePath: string
  size: number
  mimeType: string
}

export interface StorageProvider {
  save(file: { buffer: Buffer; filename: string; mimeType: string }): Promise<StoredFile>
}

/**
 * LocalStorageProvider writes files under UPLOAD_ROOT (default: ./public/uploads).
 * Files are served publicly via Next's /public static path when placed under public/.
 * Abstraction matches COS / S3 signed-URL providers added later — no consumer change needed.
 */
export class LocalStorageProvider implements StorageProvider {
  constructor(
    private readonly root: string = process.env.UPLOAD_ROOT ?? './public/uploads',
    private readonly publicPrefix: string = '/uploads',
  ) {}

  async save({
    buffer,
    mimeType,
  }: {
    buffer: Buffer
    filename: string
    mimeType: string
  }): Promise<StoredFile> {
    const date = new Date()
    const yyyy = date.getUTCFullYear().toString()
    const mm = (date.getUTCMonth() + 1).toString().padStart(2, '0')
    const dir = path.join(this.root, yyyy, mm)
    await mkdir(dir, { recursive: true })

    const ext = mimeExtension(mimeType)
    const safeName = `${randomUUID()}${ext}`
    const full = path.join(dir, safeName)
    await writeFile(full, buffer)

    const relativePath = path.posix.join(yyyy, mm, safeName)
    return {
      url: `${this.publicPrefix}/${relativePath}`,
      relativePath,
      size: buffer.byteLength,
      mimeType,
    }
  }
}

function mimeExtension(mime: string): string {
  switch (mime) {
    case 'image/jpeg':
      return '.jpg'
    case 'image/png':
      return '.png'
    case 'image/webp':
      return '.webp'
    case 'image/gif':
      return '.gif'
    case 'video/mp4':
      return '.mp4'
    case 'video/webm':
      return '.webm'
    default:
      return ''
  }
}

export const storage: StorageProvider = new LocalStorageProvider()
