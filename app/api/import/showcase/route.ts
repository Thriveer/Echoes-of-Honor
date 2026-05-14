import { NextRequest } from 'next/server'
import * as XLSX from 'xlsx'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/rbac'
import { audit } from '@/lib/audit'
import { ok, badRequest } from '@/lib/http'
import { withErrors } from '@/lib/handler'
import { createSubmission } from '@/lib/submissions'

export const runtime = 'nodejs'

const MAX_BYTES = 5 * 1024 * 1024
const MAX_ROWS = 200
const IMAGE_URL = z.string().trim().url().max(2048)

type ImportRow = Record<string, unknown>

const columnAliases = {
  title: ['名称', '奖项名称', '标题', 'title', 'name'],
  titleEn: ['英文名称', '英文标题', 'titleEn', 'title_en'],
  titleKo: ['韩文名称', '韩文标题', 'titleKo', 'title_ko'],
  detailMd: ['说明', '详细说明', '描述', 'detail', 'description'],
  detailMdEn: ['英文说明', '英文描述', 'detailEn', 'detail_en', 'descriptionEn'],
  detailMdKo: ['韩文说明', '韩文描述', 'detailKo', 'detail_ko', 'descriptionKo'],
  imageUrl: ['图片', '图片URL', '图片链接', 'image', 'imageUrl', 'image_url'],
  orderIdx: ['排序', '顺序', 'order', 'sort', 'orderIdx', 'order_idx'],
  awardId: ['关联奖项ID', 'awardId', 'award_id'],
} as const

export const POST = withErrors(async (req: NextRequest) => {
  const user = await requireRole('EDITOR', 'ADMIN')
  const form = await req.formData()
  const file = form.get('file')
  if (!(file instanceof File)) return badRequest('file missing')
  if (file.size <= 0) return badRequest('empty file')
  if (file.size > MAX_BYTES) return badRequest('file too large (max 5MB)')

  const buffer = Buffer.from(await file.arrayBuffer())
  const workbook = XLSX.read(buffer, { type: 'buffer' })
  const sheetName = workbook.SheetNames[0]
  if (!sheetName) return badRequest('workbook has no sheets')

  const rows = XLSX.utils.sheet_to_json<ImportRow>(workbook.Sheets[sheetName]!, {
    defval: '',
  })
  if (rows.length === 0) return badRequest('sheet has no rows')
  if (rows.length > MAX_ROWS) return badRequest(`too many rows (max ${MAX_ROWS})`)

  const errors: Array<{ row: number; message: string }> = []
  let created = 0

  for (const [index, row] of rows.entries()) {
    const rowNo = index + 2
    try {
      const title = readString(row, columnAliases.title)
      const detailMd = readString(row, columnAliases.detailMd)
      const imageUrlRaw = readString(row, columnAliases.imageUrl)
      if (!title) throw new Error('名称必填')
      if (!detailMd) throw new Error('说明必填')
      const imageUrl = IMAGE_URL.parse(imageUrlRaw)

      const media = await prisma.media.create({
        data: {
          kind: 'IMAGE',
          url: imageUrl,
          mimeType: null,
          sizeBytes: null,
          createdBy: user.id,
        },
      })
      await audit({
        userId: user.id,
        action: 'media.import',
        entity: 'Media',
        entityId: media.id,
        meta: { source: 'showcase-excel', url: imageUrl },
      })

      await createSubmission(
        {
          entity: 'ShowcaseItem',
          op: 'CREATE',
          payload: {
            title,
            titleEn: readNullableString(row, columnAliases.titleEn),
            titleKo: readNullableString(row, columnAliases.titleKo),
            detailMd,
            detailMdEn: readNullableString(row, columnAliases.detailMdEn),
            detailMdKo: readNullableString(row, columnAliases.detailMdKo),
            imageMediaId: media.id,
            orderIdx: readNumber(row, columnAliases.orderIdx) ?? 100 + index,
            awardId: readNumber(row, columnAliases.awardId),
          },
        },
        user.id,
      )
      created += 1
    } catch (err) {
      errors.push({ row: rowNo, message: err instanceof Error ? err.message : '导入失败' })
    }
  }

  return ok({ created, failed: errors.length, errors })
})

function readString(row: ImportRow, aliases: readonly string[]) {
  const value = readValue(row, aliases)
  return value == null ? '' : String(value).trim()
}

function readNullableString(row: ImportRow, aliases: readonly string[]) {
  const value = readString(row, aliases)
  return value || null
}

function readNumber(row: ImportRow, aliases: readonly string[]) {
  const value = readString(row, aliases)
  if (!value) return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

function readValue(row: ImportRow, aliases: readonly string[]) {
  const entries = Object.entries(row)
  for (const alias of aliases) {
    const match = entries.find(([key]) => normalize(key) === normalize(alias))
    if (match) return match[1]
  }
  return null
}

function normalize(value: string) {
  return value.trim().toLowerCase().replaceAll(/\s|_/g, '')
}
