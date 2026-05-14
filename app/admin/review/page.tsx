import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ReviewList } from './review-list'
import type { Role } from '@/lib/enums'

export const dynamic = 'force-dynamic'

export default async function ReviewPage() {
  const session = await auth()
  if (!session?.user) redirect('/admin/login')
  if ((session.user.role as Role) !== 'ADMIN') redirect('/admin')

  const items = await prisma.submission.findMany({
    where: { status: 'PENDING' },
    orderBy: { createdAt: 'asc' },
    include: {
      author: { select: { id: true, email: true, displayName: true } },
    },
  })

  return (
    <div className="flex flex-col gap-6">
      <header>
        <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Review</div>
        <h1 className="text-3xl font-semibold tracking-tight">审核队列</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          通过后将在同一事务中应用变更并触发展厅页重新校验（30 秒内可见）。
        </p>
      </header>
      <ReviewList
        items={items.map((i) => ({
          id: i.id,
          entity: i.entity,
          op: i.op,
          payloadJson: i.payloadJson,
          createdAt: i.createdAt.toISOString(),
          authorLabel: i.author.displayName ?? i.author.email,
        }))}
      />
    </div>
  )
}
