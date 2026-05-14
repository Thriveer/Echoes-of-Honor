export interface BrandVideoData {
  slot: number
  title: string
  titleEn: string | null
  titleKo: string | null
  posterUrl: string
  externalUrl: string | null
}

export interface ShowcaseData {
  id: number
  title: string
  titleEn: string | null
  titleKo: string | null
  detail: string
  detailEn: string | null
  detailKo: string | null
  imageUrl: string
}

export interface PersonData {
  id: number
  name: string
  nameEn: string | null
  nameKo: string | null
  bio: string | null
  bioEn: string | null
  bioKo: string | null
  departmentName: string | null
  departmentNameEn: string | null
  departmentNameKo: string | null
  avatarUrl: string | null
}

export interface DepartmentData {
  id: number
  name: string
  nameEn: string | null
  nameKo: string | null
}

export interface ConstellationData {
  slug: string
  name: string
  nameEn: string | null
  nameKo: string | null
  orderIdx: number
  position: [number, number, number]
  planets: Array<{
    kind: 'person' | 'department'
    refId: number
    label: string
    labelEn: string | null
    labelKo: string | null
  }>
}

export interface AwardData {
  id: number
  year: number
  type: string
  title: string
  titleEn: string | null
  titleKo: string | null
  descriptionMd: string | null
  descriptionMdEn: string | null
  descriptionMdKo: string | null
  person: PersonData | null
  department: DepartmentData | null
  coverUrl: string | null
}

export interface GalleryData {
  year: number
  availableYears: number[]
  videos: BrandVideoData[]
  showcase: ShowcaseData[]
  constellations: ConstellationData[]
  awards: AwardData[]
}

export const CONSTELLATION_POSITIONS: Record<string, [number, number, number]> = {
  'cooperation-king': [-3.2, 1.1, 0],
  'excellent-staff': [3.0, 1.4, 0.2],
  'excellent-department': [-2.4, -1.4, -0.3],
  'benefit-improvement': [2.6, -1.2, 0.1],
}

// 4 大奖项配色：金 / 天蓝 / 青绿 / 粉紫
export const CONSTELLATION_COLORS: Record<string, string> = {
  'cooperation-king': '#f5c25a',
  'excellent-staff': '#7aa2ff',
  'excellent-department': '#5ad9a3',
  'benefit-improvement': '#c78dff',
}
