import { prisma } from '@/lib/prisma'
import { ok } from '@/lib/http'
import { withErrors } from '@/lib/handler'

export const runtime = 'nodejs'

export const GET = withErrors(async () => {
  const items = await prisma.person.findMany({
    orderBy: { name: 'asc' },
    include: { department: true, avatar: true },
  })
  return ok(items)
})
