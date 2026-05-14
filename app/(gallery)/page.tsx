import {
  getAvailableYears,
  getAwardsByYear,
  getBrandVideoSlots,
  getConstellationsWithPlanets,
  getShowcaseItems,
} from '@/lib/queries'
import { getCurrentYear } from '@/lib/year'
import { ThreeColumnLayout } from '@/components/gallery/three-column-layout'
import {
  type AwardData,
  type ConstellationData,
  type GalleryData,
  CONSTELLATION_POSITIONS,
} from '@/lib/gallery-data'

export const dynamic = 'force-dynamic'

export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string }>
}) {
  const sp = await searchParams
  const requested = sp.year ? Number(sp.year) : getCurrentYear()
  const year = Number.isFinite(requested) ? requested : getCurrentYear()

  const [videos, showcase, constellations, awards, availableYears] = await Promise.all([
    getBrandVideoSlots(),
    getShowcaseItems(),
    getConstellationsWithPlanets(),
    getAwardsByYear(year),
    getAvailableYears(),
  ])

  const constellationsData: ConstellationData[] = constellations.map((c) => ({
    slug: c.slug,
    name: c.name,
    nameEn: c.nameEn ?? null,
    nameKo: c.nameKo ?? null,
    orderIdx: c.orderIdx,
    position: CONSTELLATION_POSITIONS[c.slug] ?? [0, 0, 0],
    planets: c.planets.map((p) => ({
      kind: p.personId ? ('person' as const) : ('department' as const),
      refId: p.personId ?? p.departmentId ?? 0,
      label: p.person?.name ?? p.department?.name ?? '未命名',
      labelEn: p.person?.nameEn ?? p.department?.nameEn ?? null,
      labelKo: p.person?.nameKo ?? p.department?.nameKo ?? null,
    })),
  }))

  const awardsData: AwardData[] = awards.map((a) => ({
    id: a.id,
    year: a.year,
    type: a.type,
    title: a.title,
    titleEn: a.titleEn ?? null,
    titleKo: a.titleKo ?? null,
    descriptionMd: a.descriptionMd,
    descriptionMdEn: a.descriptionMdEn ?? null,
    descriptionMdKo: a.descriptionMdKo ?? null,
    coverUrl: a.coverMedia?.url ?? null,
    person: a.person
      ? {
          id: a.person.id,
          name: a.person.name,
          nameEn: a.person.nameEn ?? null,
          nameKo: a.person.nameKo ?? null,
          bio: a.person.bio,
          bioEn: a.person.bioEn ?? null,
          bioKo: a.person.bioKo ?? null,
          departmentName: a.person.department?.name ?? null,
          departmentNameEn: a.person.department?.nameEn ?? null,
          departmentNameKo: a.person.department?.nameKo ?? null,
          avatarUrl: a.person.avatar?.url ?? null,
        }
      : null,
    department: a.department
      ? {
          id: a.department.id,
          name: a.department.name,
          nameEn: a.department.nameEn ?? null,
          nameKo: a.department.nameKo ?? null,
        }
      : null,
  }))

  const data: GalleryData = {
    year,
    availableYears: availableYears.length > 0 ? availableYears : [getCurrentYear()],
    videos,
    showcase,
    constellations: constellationsData,
    awards: awardsData,
  }

  return <ThreeColumnLayout data={data} />
}
