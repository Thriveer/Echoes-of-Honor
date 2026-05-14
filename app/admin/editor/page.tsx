import { ArrowRight, Film, ImagePlus, Sparkles, User2 } from 'lucide-react'

const SECTIONS = [
  {
    href: '/admin/editor/brand-videos',
    title: '上传视频',
    kicker: '品牌光影',
    description: '对应前端视频界面，上传或替换三个固定视频槽和封面。',
    icon: Film,
  },
  {
    href: '/admin/editor/awards',
    title: '上传荣誉',
    kicker: '荣誉银河',
    description: '维护主荣誉与子荣誉。主荣誉如合作王，子荣誉可关联个人或部门。',
    icon: Sparkles,
  },
  {
    href: '/admin/editor/showcase',
    title: '上传奖项',
    kicker: '荣誉回响',
    description: '上传奖项图片、名称、说明；支持 Excel 一键导入。',
    icon: ImagePlus,
  },
  {
    href: '/admin/editor/persons',
    title: '人员资料',
    kicker: '荣誉银河子荣誉',
    description: '维护人员简介与头像，用于个人荣誉卡片和星体详情。',
    icon: User2,
  },
] as const

export default function EditorHome() {
  return (
    <div className="flex flex-col gap-8">
      <header className="rounded-[18px] border border-black/[0.08] bg-white px-7 py-7">
        <div className="text-[13px] font-medium tracking-[-0.08px] text-[#6e6e73]">Editor</div>
        <h1 className="mt-2 text-[40px] font-semibold leading-[1.08] tracking-[-0.5px] text-[#1d1d1f]">
          内容上传与提交
        </h1>
        <p className="mt-4 max-w-2xl text-[17px] leading-7 tracking-[-0.374px] text-[#424245]">
          所有内容变更会进入审核队列。前端三屏分别对应视频、荣誉、奖项三个上传板块。
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {SECTIONS.map((section) => (
          <a
            key={section.href}
            href={section.href}
            className="group rounded-[18px] border border-black/[0.08] bg-white p-6 transition-transform hover:-translate-y-0.5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f5f5f7] text-[#1d1d1f]">
                <section.icon className="h-5 w-5" />
              </div>
              <ArrowRight className="h-5 w-5 text-[#6e6e73] transition-transform group-hover:translate-x-1" />
            </div>
            <div className="mt-7 text-[13px] font-medium text-[#6e6e73]">{section.kicker}</div>
            <h2 className="mt-1 text-[24px] font-semibold tracking-[-0.374px] text-[#1d1d1f]">
              {section.title}
            </h2>
            <p className="mt-3 text-[15px] leading-6 tracking-[-0.224px] text-[#424245]">
              {section.description}
            </p>
          </a>
        ))}
      </div>
    </div>
  )
}
