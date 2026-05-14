import { prisma } from '@/lib/prisma'
import { PersonForm } from './person-form'

export const dynamic = 'force-dynamic'

export default async function PersonsEditor() {
  const departments = await prisma.department.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true },
  })
  return (
    <div className="flex flex-col gap-6">
      <header>
        <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Persons</div>
        <h1 className="text-3xl font-semibold tracking-tight">新增人员</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          提交后由管理员审核。头像上传后会被保存到本地 /uploads。
        </p>
      </header>
      <PersonForm departments={departments} />
    </div>
  )
}
