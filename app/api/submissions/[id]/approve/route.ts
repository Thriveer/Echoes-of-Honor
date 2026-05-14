import { requireRole } from '@/lib/rbac'
import { ok } from '@/lib/http'
import { withErrors } from '@/lib/handler'
import { approveSubmission } from '@/lib/submissions'

export const runtime = 'nodejs'

export const POST = withErrors(
  async (_req: Request, { params }: { params: Promise<{ id: string }> }) => {
    const reviewer = await requireRole('ADMIN')
    const { id } = await params
    const result = await approveSubmission(Number(id), reviewer.id)
    return ok(result)
  },
)
