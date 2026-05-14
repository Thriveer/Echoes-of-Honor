'use client'

import Image from 'next/image'
import { useGalleryStore } from '@/lib/store/gallery-store'
import { useT } from '@/lib/i18n/use-t'
import type { Messages } from '@/lib/i18n/messages'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

const TROPHY_FILTER =
  '[filter:sepia(1)_saturate(1.6)_hue-rotate(-20deg)_brightness(0.9)_contrast(1.05)]'

/**
 * 统一细则弹窗：奖杯 / 奖状 / 星球（个人/部门）/ 气泡 共用同一实例。
 * 内容结构：图 + 标题 + 副标题 + Markdown 正文（简单 pre-wrap 文本渲染）。
 */
export function DetailModal() {
  const detail = useGalleryStore((s) => s.detail)
  const close = useGalleryStore((s) => s.closeDetail)
  const t = useT()

  return (
    <Dialog open={!!detail} onOpenChange={(open) => !open && close()}>
      <DialogContent className="max-w-4xl">
        {detail ? (
          <div className="grid gap-6 md:grid-cols-[320px,1fr]">
            <div
              className={cn(
                'relative aspect-square w-full overflow-hidden rounded-2xl border border-white/10',
                'bg-gradient-to-br from-white/[0.04] to-white/0',
              )}
            >
              {detail.imageUrl ? (
                <Image
                  src={detail.imageUrl}
                  alt={detail.title}
                  fill
                  sizes="(min-width: 768px) 320px, 80vw"
                  className={cn('object-cover', detail.source === 'showcase' && TROPHY_FILTER)}
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-6xl font-semibold text-white/30">
                  {detail.title.slice(0, 1)}
                </div>
              )}
            </div>
            <div className="flex min-h-[280px] flex-col gap-3">
              <DialogHeader>
                <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
                  {sourceLabel(detail.source, t)}
                </div>
                <DialogTitle className="text-glow">{detail.title}</DialogTitle>
                {detail.subtitle ? <DialogDescription>{detail.subtitle}</DialogDescription> : null}
              </DialogHeader>
              <div className="mt-1 whitespace-pre-wrap text-[15px] leading-[1.7] text-foreground/90">
                {detail.bodyMd}
              </div>
              {detail.meta ? (
                <dl className="mt-auto grid grid-cols-2 gap-x-4 gap-y-2 border-t border-white/10 pt-4 text-sm">
                  {Object.entries(detail.meta).map(([k, v]) => (
                    <div key={k} className="flex flex-col">
                      <dt className="text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                        {k}
                      </dt>
                      <dd className="text-foreground/90">{v ?? '—'}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}

function sourceLabel(source: string, t: Messages) {
  switch (source) {
    case 'planet':
      return t.modal.source.planet
    case 'showcase':
      return t.modal.source.trophy
    case 'bubble':
      return t.modal.source.bubble
    case 'department':
      return t.modal.source.department
    default:
      return t.modal.source.person
  }
}
