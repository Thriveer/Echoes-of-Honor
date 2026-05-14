import { unstable_cache } from 'next/cache'
import { prisma } from '@/lib/prisma'

const TAG = 'gallery'

export const getBrandVideoSlots = unstable_cache(
  async () => {
    const slots = await prisma.brandVideoSlot.findMany({
      orderBy: { slot: 'asc' },
      include: { media: true },
    })
    return slots.map((s) => ({
      slot: s.slot,
      title: s.title ?? `品牌故事 ${s.slot}`,
      titleEn: s.titleEn ?? null,
      titleKo: s.titleKo ?? null,
      posterUrl: s.posterUrl ?? '/placeholders/video-poster.svg',
      externalUrl: s.externalUrl ?? s.media?.url ?? null,
    }))
  },
  ['brand-video-slots'],
  { tags: [TAG], revalidate: 30 },
)

export const getShowcaseItems = unstable_cache(
  async () => {
    const items = await prisma.showcaseItem.findMany({
      orderBy: { orderIdx: 'asc' },
      include: { image: true },
    })
    return items.map((i) => ({
      id: i.id,
      title: i.title,
      titleEn: i.titleEn ?? null,
      titleKo: i.titleKo ?? null,
      detail: i.detailMd,
      detailEn: i.detailMdEn ?? null,
      detailKo: i.detailMdKo ?? null,
      imageUrl: i.image.url,
    }))
  },
  ['showcase-items'],
  { tags: [TAG], revalidate: 30 },
)

export const getConstellationsWithPlanets = unstable_cache(
  async () => {
    const consts = await prisma.constellation.findMany({
      orderBy: { orderIdx: 'asc' },
      include: {
        planets: {
          orderBy: { orderIdx: 'asc' },
          include: { person: true, department: true },
        },
      },
    })
    return consts
  },
  ['constellations'],
  { tags: [TAG], revalidate: 30 },
)

export async function getAwardsByYear(year: number) {
  const getter = unstable_cache(
    async (y: number) =>
      prisma.award.findMany({
        where: { year: y, publishedAt: { not: null } },
        include: {
          person: { include: { department: true, avatar: true } },
          department: true,
          coverMedia: true,
        },
        orderBy: [{ type: 'asc' }, { id: 'asc' }],
      }),
    ['awards', `year-${year}`, 'excellent-staff-120'],
    { tags: [TAG, `awards:${year}`], revalidate: 30 },
  )
  return getter(year)
}

export const getAvailableYears = unstable_cache(
  async () => {
    const rows = await prisma.award.findMany({
      where: { publishedAt: { not: null } },
      select: { year: true },
      distinct: ['year'],
      orderBy: { year: 'desc' },
    })
    return rows.map((r) => r.year)
  },
  ['award-years'],
  { tags: [TAG], revalidate: 30 },
)
