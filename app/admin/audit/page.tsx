import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import type { Role } from '@/lib/enums'

export const dynamic = 'force-dynamic'

export default async function AuditPage() {
  const session = await auth()
  if (!session?.user) redirect('/admin/login')
  if ((session.user.role as Role) !== 'ADMIN') redirect('/admin')

  const items = await prisma.auditLog.findMany({
    orderBy: { at: 'desc' },
    take: 100,
    include: { user: { select: { email: true, displayName: true } } },
  })

  return (
    <div className="flex flex-col gap-6">
      <header>
        <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Audit</div>
        <h1 className="text-3xl font-semibold tracking-tight">操作日志</h1>
      </header>
      <div className="glass overflow-hidden rounded-2xl">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>时间</TableHead>
              <TableHead>操作人</TableHead>
              <TableHead>动作</TableHead>
              <TableHead>实体</TableHead>
              <TableHead>对象 ID</TableHead>
              <TableHead>元数据</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((i) => (
              <TableRow key={i.id}>
                <TableCell className="font-mono text-xs">
                  {new Date(i.at).toLocaleString('zh-CN')}
                </TableCell>
                <TableCell>{i.user.displayName ?? i.user.email}</TableCell>
                <TableCell className="font-mono text-xs">{i.action}</TableCell>
                <TableCell>{i.entity}</TableCell>
                <TableCell>{i.entityId ?? '—'}</TableCell>
                <TableCell className="max-w-[320px] truncate text-xs text-muted-foreground">
                  {i.metaJson ?? '—'}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
