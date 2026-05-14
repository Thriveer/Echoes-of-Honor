import { prisma } from '@/lib/prisma'
import { BrandVideoSubmitForm } from './brand-video-form'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export const dynamic = 'force-dynamic'

export default async function BrandVideosEditor() {
  const slots = await prisma.brandVideoSlot.findMany({ orderBy: { slot: 'asc' } })

  return (
    <div className="flex flex-col gap-6">
      <header>
        <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          Brand Story
        </div>
        <h1 className="text-3xl font-semibold tracking-tight">上传视频 · 品牌光影</h1>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          对应前端「品牌光影」视频面板。三个固定槽位，可上传视频文件、外部链接和封面。
        </p>
      </header>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {slots.map((slot) => (
          <Card key={slot.slot}>
            <CardHeader>
              <CardTitle>Slot {slot.slot}</CardTitle>
            </CardHeader>
            <CardContent>
              <BrandVideoSubmitForm
                slot={slot.slot}
                defaultTitle={slot.title ?? ''}
                defaultTitleEn={slot.titleEn ?? ''}
                defaultTitleKo={slot.titleKo ?? ''}
                defaultUrl={slot.externalUrl ?? ''}
                defaultPoster={slot.posterUrl ?? ''}
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
