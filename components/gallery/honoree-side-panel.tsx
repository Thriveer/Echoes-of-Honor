'use client'

import { useEffect, useMemo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'

import { useGalleryStore } from '@/lib/store/gallery-store'
import { useT } from '@/lib/i18n/use-t'
import { pickLocalized } from '@/lib/i18n/pick'
import { CONSTELLATION_COLORS } from '@/lib/gallery-data'

/**
 * 子版块内点击员工头像后，从左侧滑出的"荣誉档案"面板：
 * 暗金渐变底 + 双层金色线条边框 + 圆形头像 + 姓名/部门/奖项描述。
 */
export function HonoreeSidePanel() {
  const honoree = useGalleryStore((s) => s.honoree)
  const close = useGalleryStore((s) => s.closeHonoree)
  const awardsRaw = useGalleryStore((s) => s.data?.awards)
  const constellationsRaw = useGalleryStore((s) => s.data?.constellations)
  const locale = useGalleryStore((s) => s.locale)
  const galaxyView = useGalleryStore((s) => s.galaxyView)
  const panelIndex = useGalleryStore((s) => s.panelIndex)
  const t = useT()

  // 仅在"荣誉银河"面板 + 子版块模式下才允许显示
  const galaxyPanelActive = panelIndex === 1 && galaxyView.mode === 'constellation'
  const visible = !!honoree && galaxyPanelActive

  const award = useMemo(
    () => (honoree ? ((awardsRaw ?? []).find((a) => a.id === honoree.awardId) ?? null) : null),
    [awardsRaw, honoree],
  )
  const constellation = useMemo(
    () => (award ? ((constellationsRaw ?? []).find((c) => c.name === award.type) ?? null) : null),
    [award, constellationsRaw],
  )

  useEffect(() => {
    if (!honoree) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [honoree, close])

  const slug = constellation?.slug
  const accent = (slug && CONSTELLATION_COLORS[slug]) || '#d4a64a'

  const person = award?.person
  const name = person
    ? pickLocalized(person.name, person.nameEn, person.nameKo, locale)
    : award?.department
      ? pickLocalized(
          award.department.name,
          award.department.nameEn,
          award.department.nameKo,
          locale,
        )
      : '—'
  const department = person
    ? pickLocalized(
        person.departmentName ?? '',
        person.departmentNameEn,
        person.departmentNameKo,
        locale,
      )
    : ''
  const awardTitle = award ? pickLocalized(award.title, award.titleEn, award.titleKo, locale) : ''
  const description = award
    ? pickLocalized(award.descriptionMd ?? '', award.descriptionMdEn, award.descriptionMdKo, locale)
    : ''
  const constellationName = constellation
    ? pickLocalized(constellation.name, constellation.nameEn, constellation.nameKo, locale)
    : ''
  const initials = pickInitials(name)

  return (
    <AnimatePresence>
      {visible && award ? (
        <>
          {/* 面板打开时其余画面微微暗化；点击遮罩（空白处）即关闭面板。
              z-20 低于顶部 pill(z-30)/左右箭头(z-40)/面板自身(z-40)，
              因此点击面板内部 / 左右切换 / 顶部切换都不会误触发关闭。 */}
          <motion.div
            key="honoree-dim"
            role="presentation"
            onClick={close}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto absolute inset-0 z-20 cursor-default bg-black/35"
          />
          <motion.aside
            key="honoree-panel"
            initial={{ x: '-50%', y: '-50%', opacity: 0, scale: 0.96 }}
            animate={{ x: '-50%', y: '-50%', opacity: 1, scale: 1 }}
            exit={{ x: '-50%', y: '-50%', opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto absolute left-1/2 top-1/2 z-40 flex max-h-[calc(100%-3rem)] min-h-[640px] w-[1080px] max-w-[calc(100%-3rem)] flex-col overflow-hidden rounded-3xl"
            style={{
              background:
                'linear-gradient(165deg, rgba(32,22,10,0.94) 0%, rgba(18,12,6,0.96) 55%, rgba(8,6,3,0.98) 100%)',
              boxShadow:
                '0 0 60px rgba(212,166,74,0.22), 0 24px 80px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(212,166,74,0.45)',
            }}
          >
            <div className="relative flex min-h-0 flex-1 flex-col p-6">
              {/* 顶部高光细线 */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-6 top-0 h-px"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(247,220,160,0.85), transparent)',
                }}
              />
              {/* 底部高光细线 */}
              <span
                aria-hidden
                className="pointer-events-none absolute inset-x-6 bottom-0 h-px"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(247,220,160,0.55), transparent)',
                }}
              />
              {/* 右下角金色描边光晕（装饰） */}
              <span
                aria-hidden
                className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full"
                style={{
                  background: `radial-gradient(circle, ${hexAlpha(accent, 0.28)} 0%, transparent 70%)`,
                }}
              />

              <button
                type="button"
                aria-label={t.honoree.close}
                onClick={close}
                className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full border border-[rgba(212,166,74,0.4)] bg-black/40 text-[rgba(242,213,138,0.75)] transition-colors hover:bg-black/60 hover:text-[#f7dca0]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex items-start gap-4">
                <div
                  className="relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full"
                  style={{
                    background: 'radial-gradient(circle at 30% 25%, #36240f 0%, #140c05 75%)',
                    boxShadow:
                      'inset 0 0 0 1px rgba(247,220,160,0.55), 0 0 0 2px rgba(212,166,74,0.55), 0 0 24px rgba(212,166,74,0.28)',
                  }}
                >
                  {person?.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={person.avatarUrl} alt={name} className="h-full w-full object-cover" />
                  ) : (
                    <span
                      className="text-2xl font-semibold"
                      style={{ color: accent, textShadow: `0 0 12px ${hexAlpha(accent, 0.6)}` }}
                    >
                      {initials}
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1 pt-0.5">
                  <div className="text-[10px] uppercase tracking-[0.3em] text-[rgba(212,166,74,0.75)]">
                    {t.honoree.kicker}
                  </div>
                  <div
                    className="mt-1 truncate text-2xl font-semibold"
                    style={{ color: '#f7dca0', textShadow: '0 0 14px rgba(212,166,74,0.35)' }}
                    title={name}
                  >
                    {name}
                  </div>
                  {department ? (
                    <div className="mt-0.5 truncate text-[13px] text-[rgba(212,166,74,0.85)]">
                      {department}
                    </div>
                  ) : null}
                </div>
              </div>

              <div
                className="my-5 h-px w-full"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(212,166,74,0.7), transparent)',
                }}
              />

              {/* 奖项信息 */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] tracking-[0.18em]"
                  style={{
                    borderColor: hexAlpha(accent, 0.55),
                    color: accent,
                    background: hexAlpha(accent, 0.08),
                  }}
                >
                  <span
                    aria-hidden
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: accent, boxShadow: `0 0 6px ${accent}` }}
                  />
                  {constellationName}
                </span>
                <span className="text-[11px] uppercase tracking-[0.22em] text-[rgba(242,213,138,0.7)]">
                  {award.year}
                  {t.year.suffix}
                </span>
              </div>

              <div className="mt-3 text-[17px] font-medium leading-snug text-[#f2d58a]">
                {awardTitle}
              </div>

              <p className="mt-3 min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap pr-1 text-[13.5px] leading-[1.7] text-[rgba(230,218,190,0.88)]">
                {stripMd(description) || t.honoree.emptyBio}
              </p>

              <div
                className="mt-5 h-px w-full opacity-60"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(212,166,74,0.5), transparent)',
                }}
              />

              {/* 底部 meta */}
              <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-[11px]">
                {department ? <Meta label={t.honoree.department} value={department} /> : null}
                <Meta label={t.honoree.year} value={`${award.year}${t.year.suffix}`.trim()} />
                {constellationName ? (
                  <Meta label={t.honoree.award} value={constellationName} />
                ) : null}
              </dl>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  )
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="uppercase tracking-[0.18em] text-[rgba(212,166,74,0.7)]">{label}</dt>
      <dd className="truncate text-[12.5px] text-[rgba(242,213,138,0.9)]" title={value}>
        {value}
      </dd>
    </div>
  )
}

function pickInitials(name: string): string {
  const n = (name || '').trim()
  if (!n) return '?'
  if (/[\u4e00-\u9fff\uac00-\ud7af]/.test(n[0]!)) return n.slice(0, 1)
  const parts = n.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0]![0]! + parts[1]![0]!).toUpperCase()
  return n.slice(0, 2).toUpperCase()
}

function stripMd(s: string): string {
  return (s || '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/[`_~]/g, '')
    .trim()
}

function hexAlpha(hex: string, a: number): string {
  const h = hex.replace('#', '')
  const full =
    h.length === 3
      ? h
          .split('')
          .map((c) => c + c)
          .join('')
      : h
  const r = parseInt(full.slice(0, 2), 16)
  const g = parseInt(full.slice(2, 4), 16)
  const b = parseInt(full.slice(4, 6), 16)
  return `rgba(${r},${g},${b},${a})`
}
