import { z } from 'zod'
import { requireRole } from '@/lib/rbac'
import { ok } from '@/lib/http'
import { withErrors } from '@/lib/handler'
import { rejectSubmission } from '@/lib/submissions'

export const runtime = 'nodejs'

const body = z.object({ reason: z.string().min(1).max(500) })

export const POST = withErrors(
  async (req: Request, { params }: { params: Promise<{ id: string }> }) => {
    const reviewer = await requireRole('ADMIN')
    const { id } = await params
    const { reason } = body.parse(await req.json())
    const sub = await rejectSubmission(Number(id), reviewer.id, reason)
    return ok(sub)
  },
)
