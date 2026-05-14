import { Film, ImagePlus, Sparkles, ShieldCheck, Upload, Wand2 } from 'lucide-react'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import type { Role } from '@/lib/enums'

const ACTIONS = [
  {
    href: '/admin/editor/brand-videos',
    title: '上传视频',
    kicker: '品牌光影',
    description: '对应前端左侧视频面板，管理三段品牌故事视频与封面。',
    icon: Film,
  },
  {
    href: '/admin/editor/awards',
    title: '上传荣誉',
    kicker: '荣誉银河',
    description: '维护主荣誉与子荣誉。主荣誉如合作王，子荣誉关联个人或部门。',
    icon: Sparkles,
  },
  {
    href: '/admin/editor/showcase',
    title: '上传奖项',
    kicker: '荣誉回响',
    description: '上传奖项图片、名称、说明，也支持 Excel 一键导入。',
    icon: ImagePlus,
  },
] as const

export default async function AdminHome() {
  const session = await auth()
  const role = (session?.user?.role as Role | undefined) ?? 'EDITOR'

  const [pending, approved, rejected, media, awards, showcase] = await Promise.all([
    prisma.submission.count({ where: { status: 'PENDING' } }),
    prisma.submission.count({ where: { status: 'APPROVED' } }),
    prisma.submission.count({ where: { status: 'REJECTED' } }),
    prisma.media.count(),
    prisma.award.count(),
    prisma.showcaseItem.count(),
  ])

  return (
    <div className="flex flex-col gap-8">
      <header className="rounded-[18px] border border-black/[0.08] bg-white px-7 py-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="text-[13px] font-medium tracking-[-0.08px] text-[#6e6e73]">
              Echoes of Honor
            </div>
            <h1 className="mt-2 text-[40px] font-semibold leading-[1.08] tracking-[-0.5px] text-[#1d1d1f]">
              控制台概览
            </h1>
            <p className="mt-4 max-w-2xl text-[17px] leading-7 tracking-[-0.374px] text-[#424245]">
              后台结构跟随前端三屏体验：品牌光影、荣誉银河、荣誉回响。内容先提交审核，通过后同步到展厅。
            </p>
          </div>
          <div className="inline-flex self-start rounded-full bg-[#f5f5f7] px-4 py-2 text-[13px] font-medium uppercase tracking-[0.12em] text-[#6e6e73] lg:self-auto">
            {role}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        <Stat label="待审核" value={pending} emphasize />
        <Stat label="已通过" value={approved} />
        <Stat label="已退回" value={rejected} />
        <Stat label="媒资" value={media} />
        <Stat label="回响奖项" value={showcase} />
      </div>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {ACTIONS.map((action) => (
          <a
            key={action.href}
            href={action.href}
            className="group rounded-[18px] border border-black/[0.08] bg-white p-6 transition-transform hover:-translate-y-0.5"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f5f5f7] text-[#1d1d1f]">
              <action.icon className="h-5 w-5" />
            </div>
            <div className="mt-7 text-[13px] font-medium text-[#6e6e73]">{action.kicker}</div>
            <h2 className="mt-1 text-[24px] font-semibold tracking-[-0.374px] text-[#1d1d1f]">
              {action.title}
            </h2>
            <p className="mt-3 min-h-16 text-[15px] leading-6 tracking-[-0.224px] text-[#424245]">
              {action.description}
            </p>
            <div className="mt-6 inline-flex items-center rounded-full bg-[#0066cc] px-4 py-2 text-[14px] text-white group-hover:bg-[#0071e3]">
              进入 <Upload className="ml-2 h-4 w-4" />
            </div>
          </a>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_0.75fr]">
        <div className="rounded-[18px] border border-black/[0.08] bg-white p-6">
          <div className="flex items-center gap-3">
            <Wand2 className="h-5 w-5 text-[#0066cc]" />
            <h2 className="text-[21px] font-semibold tracking-[-0.374px] text-[#1d1d1f]">
              前端映射
            </h2>
          </div>
          <div className="mt-5 grid gap-3 text-[14px] leading-6 text-[#424245]">
            <Row left="品牌光影" right="上传视频：三段品牌视频与封面。" />
            <Row left="荣誉银河" right="上传荣誉：主荣誉、个人子荣誉、部门子荣誉。" />
            <Row left="荣誉回响" right="上传奖项：奖项图片、名称、说明、Excel 导入。" />
          </div>
        </div>
        <div className="rounded-[18px] border border-black/[0.08] bg-white p-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-[#0066cc]" />
            <h2 className="text-[21px] font-semibold tracking-[-0.374px] text-[#1d1d1f]">
              审核状态
            </h2>
          </div>
          <p className="mt-4 text-[14px] leading-6 text-[#424245]">
            已入库荣誉 <span className="font-semibold text-[#1d1d1f]">{awards}</span> 项。
            所有审核通过的改动会在展厅缓存刷新后出现。
          </p>
          {role === 'ADMIN' ? (
            <a
              href="/admin/review"
              className="mt-5 inline-flex rounded-full bg-[#f5f5f7] px-4 py-2 text-[14px] text-[#1d1d1f] hover:bg-black/[0.06]"
            >
              审核队列（{pending}）
            </a>
          ) : null}
        </div>
      </section>
    </div>
  )
}

function Stat({ label, value, emphasize }: { label: string; value: number; emphasize?: boolean }) {
  return (
    <div
      className={`rounded-[18px] border p-5 ${
        emphasize ? 'border-[#0066cc]/25 bg-[#eaf3ff]' : 'border-black/[0.08] bg-white'
      }`}
    >
      <div className="text-[12px] font-medium tracking-[-0.12px] text-[#6e6e73]">{label}</div>
      <div className="mt-2 text-[34px] font-semibold tracking-[-0.374px] text-[#1d1d1f]">
        {value}
      </div>
    </div>
  )
}

function Row({ left, right }: { left: string; right: string }) {
  return (
    <div className="grid grid-cols-[6rem_1fr] gap-4 rounded-[14px] bg-[#f5f5f7] px-4 py-3">
      <div className="font-semibold text-[#1d1d1f]">{left}</div>
      <div>{right}</div>
    </div>
  )
}
