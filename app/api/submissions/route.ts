import { NextRequest } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { requireRole } from '@/lib/rbac'
import { ok } from '@/lib/http'
import { withErrors } from '@/lib/handler'
import { createSubmission, SubmissionInput } from '@/lib/submissions'

export const runtime = 'nodejs'

const listQuery = z.object({
  status: z.enum(['PENDING', 'APPROVED', 'REJECTED']).optional(),
  mine: z.enum(['1', '0']).optional(),
  take: z.coerce.number().int().min(1).max(100).optional(),
})

export const GET = withErrors(async (req: NextRequest) => {
  const user = await requireRole('ADMIN', 'EDITOR')
  const { searchParams } = new URL(req.url)
  const { status, mine, take } = listQuery.parse(Object.fromEntries(searchParams))
  const where: {
    status?: 'PENDING' | 'APPROVED' | 'REJECTED'
    authorId?: number
  } = {}
  if (status) where.status = status
  if (user.role === 'EDITOR' || mine === '1') where.authorId = user.id

  const items = await prisma.submission.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: take ?? 50,
    include: {
      author: { select: { id: true, email: true, displayName: true } },
      reviewer: { select: { id: true, email: true, displayName: true } },
    },
  })
  return ok(items)
})

export const POST = withErrors(async (req: NextRequest) => {
  const user = await requireRole('ADMIN', 'EDITOR')
  const body = (await req.json()) as unknown
  const input = SubmissionInput.parse(body)
  const sub = await createSubmission(input, user.id)
  return ok(sub, { status: 201 })
})
