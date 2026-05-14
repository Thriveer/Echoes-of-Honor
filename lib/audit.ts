import { prisma } from '@/lib/prisma'

export async function audit(params: {
  userId: number
  action: string
  entity: string
  entityId?: number | null
  meta?: Record<string, unknown>
}) {
  await prisma.auditLog.create({
    data: {
      userId: params.userId,
      action: params.action,
      entity: params.entity,
      entityId: params.entityId ?? null,
      metaJson: params.meta ? JSON.stringify(params.meta) : null,
    },
  })
}
