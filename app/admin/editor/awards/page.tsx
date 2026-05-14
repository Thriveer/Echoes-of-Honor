import { prisma } from '@/lib/prisma'
import { AwardSubmitForm } from './award-form'

export const dynamic = 'force-dynamic'

export default async function AwardsEditor() {
  const [persons, departments] = await Promise.all([
    prisma.person.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
    prisma.department.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } }),
  ])
  return (
    <div className="flex flex-col gap-6">
      <header>
        <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Galaxy</div>
        <h1 className="text-3xl font-semibold tracking-tight">上传荣誉 · 荣誉银河</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          对应前端「荣誉银河」。主荣誉使用奖项类型维护，如合作王；子荣誉可关联个人或部门。
        </p>
      </header>
      <div className="grid max-w-2xl grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-[18px] border border-black/[0.08] bg-white p-4">
          <div className="text-[15px] font-semibold text-[#1d1d1f]">主荣誉</div>
          <p className="mt-1 text-[13px] leading-5 text-[#6e6e73]">
            如合作王、优秀部门等主界面荣誉分类。
          </p>
        </div>
        <div className="rounded-[18px] border border-black/[0.08] bg-white p-4">
          <div className="text-[15px] font-semibold text-[#1d1d1f]">子荣誉</div>
          <p className="mt-1 text-[13px] leading-5 text-[#6e6e73]">
            关联个人或部门后，将出现在星体、气泡与详情面板。
          </p>
        </div>
      </div>
      <AwardSubmitForm persons={persons} departments={departments} />
    </div>
  )
}
