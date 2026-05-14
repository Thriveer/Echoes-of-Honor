import { NextRequest } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { ok } from '@/lib/http'
import { withErrors } from '@/lib/handler'

export const runtime = 'nodejs'

const query = z.object({
  year: z.coerce.number().int().optional(),
  type: z.string().optional(),
})

export const GET = withErrors(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url)
  const { year, type } = query.parse(Object.fromEntries(searchParams))
  const items = await prisma.award.findMany({
    where: {
      year: year,
      type: type,
      publishedAt: { not: null },
    },
    include: {
      person: true,
      department: true,
      coverMedia: true,
    },
    orderBy: [{ year: 'desc' }, { id: 'asc' }],
  })
  return ok(items)
})
