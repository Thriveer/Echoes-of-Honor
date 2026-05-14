export interface MockPerson {
  id: number
  name: string
  department: string
  bio: string
  avatarUrl?: string | null
}

export interface MockShowcase {
  id: number
  title: string
  detail: string
  imageUrl: string
}

export interface MockConstellation {
  slug: string
  name: string
  position: [number, number, number]
  planets: MockPlanet[]
}

export interface MockPlanet {
  kind: 'person' | 'department'
  refId: number
  label: string
}

export const MOCK_PERSONS: MockPerson[] = [
  { id: 1, name: '陈一', department: '研发中心', bio: '深耕后端架构 8 年，主导本年度平台重构。' },
  { id: 2, name: '林二', department: '研发中心', bio: '前端工程师，主导荣誉银河前端实现。' },
  { id: 3, name: '黄三', department: '市场部', bio: '行业大客户攻坚。' },
  { id: 4, name: '周四', department: '市场部', bio: '品牌内容策划与运营。' },
  { id: 5, name: '赵五', department: '生产车间', bio: '产线效率 +18%。' },
  { id: 6, name: '钱六', department: '质量部', bio: '质量流程数字化改造推动者。' },
  { id: 7, name: '孙七', department: '供应链', bio: '供应链成本优化 7%。' },
  { id: 8, name: '李八', department: '研发中心', bio: '数据与 AI 方向负责人。' },
]

export const MOCK_CONSTELLATIONS: MockConstellation[] = [
  {
    slug: 'cooperation-king',
    name: '合作王',
    position: [-3.2, 1.1, 0],
    planets: [
      { kind: 'person', refId: 1, label: '陈一' },
      { kind: 'person', refId: 3, label: '黄三' },
      { kind: 'person', refId: 7, label: '孙七' },
    ],
  },
  {
    slug: 'excellent-staff',
    name: '优秀员工',
    position: [3.0, 1.4, 0.2],
    planets: [
      { kind: 'person', refId: 2, label: '林二' },
      { kind: 'person', refId: 8, label: '李八' },
      { kind: 'person', refId: 4, label: '周四' },
    ],
  },
  {
    slug: 'excellent-department',
    name: '优秀部门',
    position: [-2.4, -1.4, -0.3],
    planets: [
      { kind: 'department', refId: 1, label: '研发中心' },
      { kind: 'department', refId: 2, label: '质量部' },
      { kind: 'department', refId: 3, label: '供应链' },
    ],
  },
  {
    slug: 'benefit-improvement',
    name: '收益改善奖',
    position: [2.6, -1.2, 0.1],
    planets: [
      { kind: 'person', refId: 5, label: '赵五' },
      { kind: 'person', refId: 6, label: '钱六' },
    ],
  },
]

export const MOCK_SHOWCASE: MockShowcase[] = [
  {
    id: 1,
    title: '国家高新技术企业',
    detail: '2019 年首次获评，至今持续复审通过。',
    imageUrl: '/placeholders/trophy.svg',
  },
  {
    id: 2,
    title: '省级质量奖',
    detail: '省级评审团颁发的质量管理卓越奖。',
    imageUrl: '/placeholders/trophy.svg',
  },
  {
    id: 3,
    title: '行业创新金奖',
    detail: '行业协会颁发，表彰关键技术创新。',
    imageUrl: '/placeholders/trophy.svg',
  },
  {
    id: 4,
    title: '最佳雇主',
    detail: '员工满意度与人才发展双项指标领先。',
    imageUrl: '/placeholders/trophy.svg',
  },
  {
    id: 5,
    title: '绿色工厂',
    detail: '节能减排综合达标，国家级绿色工厂。',
    imageUrl: '/placeholders/trophy.svg',
  },
  {
    id: 6,
    title: '客户之选金奖',
    detail: '客户满意度评分连续领先行业。',
    imageUrl: '/placeholders/trophy.svg',
  },
]

export const MOCK_BRAND_VIDEOS: Array<{
  slot: number
  title: string
  externalUrl: string | null
  posterUrl: string
}> = [
  {
    slot: 1,
    title: '品牌故事 · 起源',
    externalUrl: null,
    posterUrl: '/placeholders/video-poster.svg',
  },
  {
    slot: 2,
    title: '品牌故事 · 当下',
    externalUrl: null,
    posterUrl: '/placeholders/video-poster.svg',
  },
  {
    slot: 3,
    title: '品牌故事 · 未来',
    externalUrl: null,
    posterUrl: '/placeholders/video-poster.svg',
  },
]

export interface MockBubble {
  personId: number
  name: string
  department: string
  awardType: string
}

export function mockBubblesForYear(year: number): MockBubble[] {
  const current = new Date().getFullYear()
  if (year === current) {
    return [
      { personId: 1, name: '陈一', department: '研发中心', awardType: '合作王' },
      { personId: 2, name: '林二', department: '研发中心', awardType: '优秀员工' },
      { personId: 8, name: '李八', department: '研发中心', awardType: '优秀员工' },
      { personId: 4, name: '周四', department: '市场部', awardType: '优秀员工' },
      { personId: 5, name: '赵五', department: '生产车间', awardType: '收益改善奖' },
      { personId: 6, name: '钱六', department: '质量部', awardType: '收益改善奖' },
    ]
  }
  return [
    { personId: 3, name: '黄三', department: '市场部', awardType: '合作王' },
    { personId: 7, name: '孙七', department: '供应链', awardType: '优秀员工' },
  ]
}
