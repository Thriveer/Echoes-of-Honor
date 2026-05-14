import { prisma } from '@/lib/prisma'
import { ok } from '@/lib/http'
import { withErrors } from '@/lib/handler'

export const runtime = 'nodejs'

export const GET = withErrors(async () => {
  const slots = await prisma.brandVideoSlot.findMany({
    orderBy: { slot: 'asc' },
    include: { media: true },
  })
  return ok(slots)
})
