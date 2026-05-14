import { z } from 'zod'
import { revalidateTag } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { audit } from '@/lib/audit'

export const SubmissionEntity = z.enum([
  'BrandVideoSlot',
  'Person',
  'Department',
  'Award',
  'ShowcaseItem',
])
export type SubmissionEntity = z.infer<typeof SubmissionEntity>

export const SubmissionOp = z.enum(['CREATE', 'UPDATE', 'DELETE'])
export type SubmissionOp = z.infer<typeof SubmissionOp>

export const SubmissionInput = z.object({
  entity: SubmissionEntity,
  op: SubmissionOp,
  payload: z.record(z.unknown()),
})
export type SubmissionInput = z.infer<typeof SubmissionInput>

const idPayload = z.object({ id: z.coerce.number().int().positive() })
const optionalText = z.string().max(8000).nullable().optional()
const optionalShortText = z.string().max(500).nullable().optional()
const optionalId = z.coerce.number().int().positive().nullable().optional()

const payloadSchemas = {
  BrandVideoSlot: {
    CREATE: z.never(),
    UPDATE: z.object({
      slot: z.coerce.number().int().min(1).max(3),
      externalUrl: z.string().max(2048).nullable().optional(),
      title: optionalShortText,
      titleEn: optionalShortText,
      titleKo: optionalShortText,
      posterUrl: z.string().max(2048).nullable().optional(),
    }),
    DELETE: z.never(),
  },
  Person: {
    CREATE: z.object({
      name: z.string().trim().min(1).max(100),
      nameEn: optionalShortText,
      nameKo: optionalShortText,
      bio: optionalText,
      bioEn: optionalText,
      bioKo: optionalText,
      departmentId: optionalId,
      avatarMediaId: optionalId,
    }),
    UPDATE: idPayload.extend({
      name: z.string().trim().min(1).max(100).optional(),
      nameEn: optionalShortText,
      nameKo: optionalShortText,
      bio: optionalText,
      bioEn: optionalText,
      bioKo: optionalText,
      departmentId: optionalId,
      avatarMediaId: optionalId,
    }),
    DELETE: idPayload,
  },
  Department: {
    CREATE: z.object({
      name: z.string().trim().min(1).max(100),
      nameEn: optionalShortText,
      nameKo: optionalShortText,
    }),
    UPDATE: idPayload.extend({
      name: z.string().trim().min(1).max(100),
      nameEn: optionalShortText,
      nameKo: optionalShortText,
    }),
    DELETE: idPayload,
  },
  Award: {
    CREATE: z.object({
      year: z.coerce.number().int().min(1900).max(3000),
      type: z.string().trim().min(1).max(100),
      title: z.string().trim().min(1).max(200),
      titleEn: optionalShortText,
      titleKo: optionalShortText,
      descriptionMd: optionalText,
      descriptionMdEn: optionalText,
      descriptionMdKo: optionalText,
      personId: optionalId,
      departmentId: optionalId,
      coverMediaId: optionalId,
    }),
    UPDATE: idPayload.extend({
      year: z.coerce.number().int().min(1900).max(3000).optional(),
      type: z.string().trim().min(1).max(100).optional(),
      title: z.string().trim().min(1).max(200).optional(),
      titleEn: optionalShortText,
      titleKo: optionalShortText,
      descriptionMd: optionalText,
      descriptionMdEn: optionalText,
      descriptionMdKo: optionalText,
      personId: optionalId,
      departmentId: optionalId,
      coverMediaId: optionalId,
    }),
    DELETE: idPayload,
  },
  ShowcaseItem: {
    CREATE: z.object({
      title: z.string().trim().min(1).max(200),
      titleEn: optionalShortText,
      titleKo: optionalShortText,
      detailMd: z.string().trim().min(1).max(8000),
      detailMdEn: optionalText,
      detailMdKo: optionalText,
      imageMediaId: z.coerce.number().int().positive(),
      orderIdx: z.coerce.number().int(),
      awardId: optionalId,
    }),
    UPDATE: idPayload.extend({
      title: z.string().trim().min(1).max(200).optional(),
      titleEn: optionalShortText,
      titleKo: optionalShortText,
      detailMd: z.string().trim().min(1).max(8000).optional(),
      detailMdEn: optionalText,
      detailMdKo: optionalText,
      imageMediaId: z.coerce.number().int().positive().optional(),
      orderIdx: z.coerce.number().int().optional(),
      awardId: optionalId,
    }),
    DELETE: idPayload,
  },
} satisfies Record<SubmissionEntity, Record<SubmissionOp, z.ZodTypeAny>>

function parseSubmissionPayload(
  entity: SubmissionEntity,
  op: SubmissionOp,
  payload: unknown,
): Record<string, unknown> {
  return payloadSchemas[entity][op].parse(payload) as Record<string, unknown>
}

export async function createSubmission(input: SubmissionInput, authorId: number) {
  const payload = parseSubmissionPayload(input.entity, input.op, input.payload)
  const sub = await prisma.submission.create({
    data: {
      authorId,
      entity: input.entity,
      op: input.op,
      payloadJson: JSON.stringify(payload),
      status: 'PENDING',
    },
  })
  await audit({
    userId: authorId,
    action: 'submission.create',
    entity: 'Submission',
    entityId: sub.id,
    meta: { entity: input.entity, op: input.op },
  })
  return sub
}

type BrandVideoPayload = {
  slot: number
  externalUrl?: string | null
  title?: string | null
  titleEn?: string | null
  titleKo?: string | null
  posterUrl?: string | null
}

type PersonPayload = {
  id?: number
  name?: string
  nameEn?: string | null
  nameKo?: string | null
  bio?: string | null
  bioEn?: string | null
  bioKo?: string | null
  departmentId?: number | null
  avatarMediaId?: number | null
}

type DepartmentPayload = {
  id?: number
  name?: string
  nameEn?: string | null
  nameKo?: string | null
}

type AwardPayload = {
  id?: number
  year?: number
  type?: string
  title?: string
  titleEn?: string | null
  titleKo?: string | null
  descriptionMd?: string | null
  descriptionMdEn?: string | null
  descriptionMdKo?: string | null
  personId?: number | null
  departmentId?: number | null
  coverMediaId?: number | null
}

type ShowcasePayload = {
  id?: number
  title?: string
  titleEn?: string | null
  titleKo?: string | null
  detailMd?: string
  detailMdEn?: string | null
  detailMdKo?: string | null
  imageMediaId?: number
  orderIdx?: number
  awardId?: number | null
}

/**
 * Apply an approved submission to business tables inside a single transaction,
 * then mark the submission APPROVED and write an audit log.
 * `revalidateTag('gallery')` is called so展厅页在 30s 内看到更新。
 */
export async function approveSubmission(submissionId: number, reviewerId: number) {
  let touchedId: number | null = null

  const approved = await prisma.$transaction(async (tx) => {
    const claimed = await tx.submission.updateMany({
      where: { id: submissionId, status: 'PENDING' },
      data: {
        status: 'APPROVED',
        reviewerId,
        reviewedAt: new Date(),
      },
    })
    if (claimed.count !== 1) {
      const existing = await tx.submission.findUnique({ where: { id: submissionId } })
      if (!existing) throw new Error('Submission not found')
      throw new Error('Submission is not pending')
    }

    const sub = await tx.submission.findUnique({ where: { id: submissionId } })
    if (!sub) throw new Error('Submission not found')

    const entity = SubmissionEntity.parse(sub.entity)
    const op = SubmissionOp.parse(sub.op)
    const payload = parseSubmissionPayload(entity, op, JSON.parse(sub.payloadJson))

    switch (entity) {
      case 'BrandVideoSlot': {
        const p = payload as BrandVideoPayload
        if (!p.slot || p.slot < 1 || p.slot > 3) throw new Error('Invalid slot')
        const data = {
          externalUrl: p.externalUrl ?? null,
          title: p.title ?? null,
          titleEn: p.titleEn ?? null,
          titleKo: p.titleKo ?? null,
          posterUrl: p.posterUrl ?? null,
        }
        await tx.brandVideoSlot.upsert({
          where: { slot: p.slot },
          update: data,
          create: { slot: p.slot, ...data },
        })
        touchedId = p.slot
        break
      }
      case 'Person': {
        const p = payload as PersonPayload
        if (op === 'CREATE') {
          if (!p.name) throw new Error('name required')
          const row = await tx.person.create({
            data: {
              name: p.name,
              nameEn: p.nameEn ?? null,
              nameKo: p.nameKo ?? null,
              bio: p.bio ?? null,
              bioEn: p.bioEn ?? null,
              bioKo: p.bioKo ?? null,
              departmentId: p.departmentId ?? null,
              avatarMediaId: p.avatarMediaId ?? null,
            },
          })
          touchedId = row.id
        } else if (op === 'UPDATE') {
          if (!p.id) throw new Error('id required')
          const row = await tx.person.update({
            where: { id: p.id },
            data: {
              name: p.name,
              nameEn: p.nameEn ?? undefined,
              nameKo: p.nameKo ?? undefined,
              bio: p.bio ?? undefined,
              bioEn: p.bioEn ?? undefined,
              bioKo: p.bioKo ?? undefined,
              departmentId: p.departmentId ?? undefined,
              avatarMediaId: p.avatarMediaId ?? undefined,
            },
          })
          touchedId = row.id
        } else {
          if (!p.id) throw new Error('id required')
          await tx.person.delete({ where: { id: p.id } })
          touchedId = p.id
        }
        break
      }
      case 'Department': {
        const p = payload as DepartmentPayload
        if (op === 'CREATE') {
          if (!p.name) throw new Error('name required')
          const row = await tx.department.create({
            data: {
              name: p.name,
              nameEn: p.nameEn ?? null,
              nameKo: p.nameKo ?? null,
            },
          })
          touchedId = row.id
        } else if (op === 'UPDATE') {
          if (!p.id || !p.name) throw new Error('id and name required')
          const row = await tx.department.update({
            where: { id: p.id },
            data: {
              name: p.name,
              nameEn: p.nameEn ?? undefined,
              nameKo: p.nameKo ?? undefined,
            },
          })
          touchedId = row.id
        } else {
          if (!p.id) throw new Error('id required')
          await tx.department.delete({ where: { id: p.id } })
          touchedId = p.id
        }
        break
      }
      case 'Award': {
        const p = payload as AwardPayload
        if (op === 'CREATE') {
          if (!p.year || !p.type || !p.title) throw new Error('year/type/title required')
          const row = await tx.award.create({
            data: {
              year: p.year,
              type: p.type,
              title: p.title,
              titleEn: p.titleEn ?? null,
              titleKo: p.titleKo ?? null,
              descriptionMd: p.descriptionMd ?? null,
              descriptionMdEn: p.descriptionMdEn ?? null,
              descriptionMdKo: p.descriptionMdKo ?? null,
              personId: p.personId ?? null,
              departmentId: p.departmentId ?? null,
              coverMediaId: p.coverMediaId ?? null,
              publishedAt: new Date(),
            },
          })
          touchedId = row.id
        } else if (op === 'UPDATE') {
          if (!p.id) throw new Error('id required')
          const row = await tx.award.update({
            where: { id: p.id },
            data: {
              year: p.year,
              type: p.type,
              title: p.title,
              titleEn: p.titleEn ?? undefined,
              titleKo: p.titleKo ?? undefined,
              descriptionMd: p.descriptionMd ?? undefined,
              descriptionMdEn: p.descriptionMdEn ?? undefined,
              descriptionMdKo: p.descriptionMdKo ?? undefined,
              personId: p.personId ?? undefined,
              departmentId: p.departmentId ?? undefined,
              coverMediaId: p.coverMediaId ?? undefined,
            },
          })
          touchedId = row.id
        } else {
          if (!p.id) throw new Error('id required')
          await tx.award.delete({ where: { id: p.id } })
          touchedId = p.id
        }
        break
      }
      case 'ShowcaseItem': {
        const p = payload as ShowcasePayload
        if (op === 'CREATE') {
          if (!p.title || !p.detailMd || !p.imageMediaId || typeof p.orderIdx !== 'number')
            throw new Error('title/detailMd/imageMediaId/orderIdx required')
          const row = await tx.showcaseItem.create({
            data: {
              title: p.title,
              titleEn: p.titleEn ?? null,
              titleKo: p.titleKo ?? null,
              detailMd: p.detailMd,
              detailMdEn: p.detailMdEn ?? null,
              detailMdKo: p.detailMdKo ?? null,
              imageMediaId: p.imageMediaId,
              orderIdx: p.orderIdx,
              awardId: p.awardId ?? null,
            },
          })
          touchedId = row.id
        } else if (op === 'UPDATE') {
          if (!p.id) throw new Error('id required')
          const row = await tx.showcaseItem.update({
            where: { id: p.id },
            data: {
              title: p.title,
              titleEn: p.titleEn ?? undefined,
              titleKo: p.titleKo ?? undefined,
              detailMd: p.detailMd,
              detailMdEn: p.detailMdEn ?? undefined,
              detailMdKo: p.detailMdKo ?? undefined,
              imageMediaId: p.imageMediaId,
              orderIdx: p.orderIdx,
              awardId: p.awardId ?? undefined,
            },
          })
          touchedId = row.id
        } else {
          if (!p.id) throw new Error('id required')
          await tx.showcaseItem.delete({ where: { id: p.id } })
          touchedId = p.id
        }
        break
      }
    }

    return { entity, op }
  })

  await audit({
    userId: reviewerId,
    action: 'submission.approve',
    entity: 'Submission',
    entityId: submissionId,
    meta: { entity: approved.entity, op: approved.op, touchedId },
  })

  revalidateTag('gallery')
  return { ok: true as const, touchedId }
}

export async function rejectSubmission(submissionId: number, reviewerId: number, reason: string) {
  const sub = await prisma.$transaction(async (tx) => {
    const updated = await tx.submission.updateMany({
      where: { id: submissionId, status: 'PENDING' },
      data: {
        status: 'REJECTED',
        reviewerId,
        reason,
        reviewedAt: new Date(),
      },
    })
    if (updated.count !== 1) {
      const existing = await tx.submission.findUnique({ where: { id: submissionId } })
      if (!existing) throw new Error('Submission not found')
      throw new Error('Submission is not pending')
    }
    const row = await tx.submission.findUnique({ where: { id: submissionId } })
    if (!row) throw new Error('Submission not found')
    return row
  })
  await audit({
    userId: reviewerId,
    action: 'submission.reject',
    entity: 'Submission',
    entityId: submissionId,
    meta: { reason, entity: sub.entity },
  })
  return sub
}
