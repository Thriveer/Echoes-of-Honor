import { NextRequest } from 'next/server'
import { z } from 'zod'
import { storage } from '@/lib/storage'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/rbac'
import { ok, badRequest } from '@/lib/http'
import { withErrors } from '@/lib/handler'
import { audit } from '@/lib/audit'
import { MediaKind } from '@/lib/enums'

const MAX_BYTES = 200 * 1024 * 1024 // 200MB
const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
])

export const runtime = 'nodejs'

const kindSchema = z.enum(['IMAGE', 'VIDEO']).optional()

export const POST = withErrors(async (req: NextRequest) => {
  const user = await requireRole('EDITOR', 'ADMIN')
  const form = await req.formData()
  const file = form.get('file')
  const kindRaw = kindSchema.parse(form.get('kind') ?? undefined)
  if (!(file instanceof File)) return badRequest('file missing')
  if (file.size <= 0) return badRequest('empty file')
  if (file.size > MAX_BYTES) return badRequest('file too large (max 200MB)')
  if (!ALLOWED_MIME.has(file.type)) return badRequest(`unsupported mime: ${file.type}`)

  const inferredKind: MediaKind = file.type.startsWith('video/') ? 'VIDEO' : 'IMAGE'
  const kind: MediaKind = kindRaw ?? inferredKind
  if (kind !== inferredKind) return badRequest('kind does not match file type')

  const buffer = Buffer.from(await file.arrayBuffer())
  if (!matchesMime(buffer, file.type)) return badRequest('file content does not match mime type')
  const stored = await storage.save({ buffer, filename: file.name, mimeType: file.type })

  const media = await prisma.media.create({
    data: {
      kind,
      url: stored.url,
      mimeType: stored.mimeType,
      sizeBytes: stored.size,
      createdBy: user.id,
    },
  })

  await audit({
    userId: user.id,
    action: 'media.upload',
    entity: 'Media',
    entityId: media.id,
    meta: { kind, size: stored.size, mime: stored.mimeType },
  })

  return ok({
    id: media.id,
    url: media.url,
    kind: media.kind,
    mimeType: media.mimeType,
    sizeBytes: media.sizeBytes,
  })
})

function matchesMime(buffer: Buffer, mime: string): boolean {
  if (mime === 'image/jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  }
  if (mime === 'image/png') {
    return buffer
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  }
  if (mime === 'image/gif') {
    const header = buffer.subarray(0, 6).toString('ascii')
    return header === 'GIF87a' || header === 'GIF89a'
  }
  if (mime === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    )
  }
  if (mime === 'video/mp4') {
    return buffer.length >= 12 && buffer.subarray(4, 8).toString('ascii') === 'ftyp'
  }
  if (mime === 'video/webm') {
    return buffer.subarray(0, 4).equals(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))
  }
  return false
}
