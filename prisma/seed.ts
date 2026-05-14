import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import { env } from '../lib/env'
import { MediaKind, Role } from '../lib/enums'

const prisma = new PrismaClient()

async function main() {
  // Users: 1 admin, 1 editor
  const adminHash = await bcrypt.hash(env.SEED_ADMIN_PASSWORD, 10)
  const editorHash = await bcrypt.hash(env.SEED_EDITOR_PASSWORD, 10)

  const admin = await prisma.user.upsert({
    where: { email: env.SEED_ADMIN_EMAIL },
    update: {},
    create: {
      email: env.SEED_ADMIN_EMAIL,
      passwordHash: adminHash,
      role: Role.ADMIN,
      displayName: '系统管理员',
    },
  })

  await prisma.user.upsert({
    where: { email: env.SEED_EDITOR_EMAIL },
    update: {},
    create: {
      email: env.SEED_EDITOR_EMAIL,
      passwordHash: editorHash,
      role: Role.EDITOR,
      displayName: '内容担当',
    },
  })

  // Departments
  const deptSeeds: Array<{ name: string; nameEn: string; nameKo: string }> = [
    { name: '研发中心', nameEn: 'R&D Center', nameKo: '연구개발센터' },
    { name: '市场部', nameEn: 'Marketing', nameKo: '마케팅부' },
    { name: '生产车间', nameEn: 'Production Shop', nameKo: '생산라인' },
    { name: '质量部', nameEn: 'Quality', nameKo: '품질관리부' },
    { name: '供应链', nameEn: 'Supply Chain', nameKo: '공급망' },
  ]
  const departments = await Promise.all(
    deptSeeds.map((d) =>
      prisma.department.upsert({
        where: { name: d.name },
        update: { nameEn: d.nameEn, nameKo: d.nameKo },
        create: d,
      }),
    ),
  )

  // Persons (sample)
  const personSamples: {
    name: string
    nameEn: string
    nameKo: string
    dept: string
    bio: string
    bioEn: string
    bioKo: string
  }[] = [
    {
      name: '陈一',
      nameEn: 'Chen Yi',
      nameKo: '천이',
      dept: '研发中心',
      bio: '深耕后端架构 8 年，主导本年度平台重构。',
      bioEn: '8 years in backend architecture; led this year’s platform rebuild.',
      bioKo: '백엔드 아키텍처 8년, 올해 플랫폼 리빌드를 주도.',
    },
    {
      name: '林二',
      nameEn: 'Lin Er',
      nameKo: '린얼',
      dept: '研发中心',
      bio: '前端工程师，主导荣誉银河前端实现。',
      bioEn: 'Front-end engineer; lead implementer of the Echoes of Honor front-end.',
      bioKo: '프런트엔드 엔지니어로 영예의 은하 구현을 주도.',
    },
    {
      name: '黄三',
      nameEn: 'Huang San',
      nameKo: '황싼',
      dept: '市场部',
      bio: '行业大客户攻坚。',
      bioEn: 'Enterprise-account breakthrough driver.',
      bioKo: '대형 고객 공략을 담당.',
    },
    {
      name: '周四',
      nameEn: 'Zhou Si',
      nameKo: '저우쓰',
      dept: '市场部',
      bio: '品牌内容策划与运营。',
      bioEn: 'Brand content planning and operations.',
      bioKo: '브랜드 콘텐츠 기획 및 운영.',
    },
    {
      name: '赵五',
      nameEn: 'Zhao Wu',
      nameKo: '자오우',
      dept: '生产车间',
      bio: '产线效率 +18%。',
      bioEn: 'Improved line efficiency by 18%.',
      bioKo: '생산라인 효율 18% 개선.',
    },
    {
      name: '钱六',
      nameEn: 'Qian Liu',
      nameKo: '첸리우',
      dept: '质量部',
      bio: '质量流程数字化改造推动者。',
      bioEn: 'Champion of the quality-process digital overhaul.',
      bioKo: '품질 프로세스 디지털 전환을 추진.',
    },
    {
      name: '孙七',
      nameEn: 'Sun Qi',
      nameKo: '쑨치',
      dept: '供应链',
      bio: '供应链成本优化 7%。',
      bioEn: 'Reduced supply-chain cost by 7%.',
      bioKo: '공급망 비용 7% 절감.',
    },
    {
      name: '李八',
      nameEn: 'Li Ba',
      nameKo: '리바',
      dept: '研发中心',
      bio: '数据与 AI 方向负责人。',
      bioEn: 'Head of Data & AI.',
      bioKo: '데이터·AI 부문 책임자.',
    },
    {
      name: '吴九',
      nameEn: 'Wu Jiu',
      nameKo: '우지우',
      dept: '市场部',
      bio: '海外市场拓展。',
      bioEn: 'Overseas market expansion.',
      bioKo: '해외 시장 개척.',
    },
    {
      name: '郑十',
      nameEn: 'Zheng Shi',
      nameKo: '정스',
      dept: '质量部',
      bio: '客户满意度提升。',
      bioEn: 'Lifted customer-satisfaction scores.',
      bioKo: '고객 만족도 향상.',
    },
  ]
  const excellentStaffSamples = Array.from({ length: 120 }, (_, i) => {
    const n = i + 1
    const dept = deptSeeds[i % deptSeeds.length]!
    const serial = String(n).padStart(3, '0')
    return {
      name: `优秀员工${serial}`,
      nameEn: `Excellent Staff ${serial}`,
      nameKo: `우수사원 ${serial}`,
      dept: dept.name,
      bio: `${dept.name}骨干成员，在 ${new Date().getFullYear()} 年度持续贡献稳定成果。`,
      bioEn: `Key contributor from ${dept.nameEn}, delivering consistent results in ${new Date().getFullYear()}.`,
      bioKo: `${dept.nameKo} 핵심 구성원으로 ${new Date().getFullYear()}년에 꾸준한 성과를 창출했습니다.`,
    }
  })
  personSamples.push(...excellentStaffSamples)
  const persons: Array<{ id: number; name: string }> = []
  for (const p of personSamples) {
    const dept = departments.find((d) => d.name === p.dept)
    if (!dept) continue
    const created = await prisma.person.upsert({
      where: { id: personSamples.indexOf(p) + 1 },
      update: {
        name: p.name,
        nameEn: p.nameEn,
        nameKo: p.nameKo,
        bio: p.bio,
        bioEn: p.bioEn,
        bioKo: p.bioKo,
        departmentId: dept.id,
      },
      create: {
        name: p.name,
        nameEn: p.nameEn,
        nameKo: p.nameKo,
        bio: p.bio,
        bioEn: p.bioEn,
        bioKo: p.bioKo,
        departmentId: dept.id,
      },
    })
    persons.push({ id: created.id, name: created.name })
  }

  // Constellations (写死四座)
  const consts = [
    {
      id: 1,
      slug: 'cooperation-king',
      name: '合作王',
      nameEn: 'Cooperation King',
      nameKo: '협업의 왕',
      orderIdx: 1,
    },
    {
      id: 2,
      slug: 'excellent-staff',
      name: '优秀员工',
      nameEn: 'Excellent Staff',
      nameKo: '우수 사원',
      orderIdx: 2,
    },
    {
      id: 3,
      slug: 'excellent-department',
      name: '优秀部门',
      nameEn: 'Excellent Department',
      nameKo: '우수 부서',
      orderIdx: 3,
    },
    {
      id: 4,
      slug: 'benefit-improvement',
      name: '收益改善奖',
      nameEn: 'Benefit Improvement Award',
      nameKo: '수익 개선상',
      orderIdx: 4,
    },
  ] as const
  for (const c of consts) {
    await prisma.constellation.upsert({
      where: { id: c.id },
      update: {
        slug: c.slug,
        name: c.name,
        nameEn: c.nameEn,
        nameKo: c.nameKo,
        orderIdx: c.orderIdx,
      },
      create: c,
    })
  }

  // Planets (写死一份示例分布)
  const planetSeeds: Array<{
    constSlug: (typeof consts)[number]['slug']
    personName?: string
    deptName?: string
    orderIdx: number
  }> = [
    { constSlug: 'cooperation-king', personName: '陈一', orderIdx: 1 },
    { constSlug: 'cooperation-king', personName: '黄三', orderIdx: 2 },
    { constSlug: 'cooperation-king', personName: '吴九', orderIdx: 3 },

    { constSlug: 'excellent-staff', personName: '林二', orderIdx: 1 },
    { constSlug: 'excellent-staff', personName: '李八', orderIdx: 2 },
    { constSlug: 'excellent-staff', personName: '周四', orderIdx: 3 },
    { constSlug: 'excellent-staff', personName: '孙七', orderIdx: 4 },

    { constSlug: 'excellent-department', deptName: '研发中心', orderIdx: 1 },
    { constSlug: 'excellent-department', deptName: '质量部', orderIdx: 2 },
    { constSlug: 'excellent-department', deptName: '供应链', orderIdx: 3 },

    { constSlug: 'benefit-improvement', personName: '赵五', orderIdx: 1 },
    { constSlug: 'benefit-improvement', personName: '钱六', orderIdx: 2 },
    { constSlug: 'benefit-improvement', personName: '郑十', orderIdx: 3 },
  ]
  // Clear then recreate planets to keep seed idempotent for写死数据
  await prisma.constellationPlanet.deleteMany({})
  for (const p of planetSeeds) {
    const c = consts.find((x) => x.slug === p.constSlug)!
    const personId = p.personName
      ? ((await prisma.person.findFirst({ where: { name: p.personName } }))?.id ?? null)
      : null
    const departmentId = p.deptName
      ? ((await prisma.department.findUnique({ where: { name: p.deptName } }))?.id ?? null)
      : null
    if (!personId && !departmentId) continue
    await prisma.constellationPlanet.create({
      data: {
        constellationId: c.id,
        personId,
        departmentId,
        orderIdx: p.orderIdx,
      },
    })
  }

  // Awards for the current year (and a few for previous year)
  const currentYear = new Date().getFullYear()
  const awardSeeds: Array<{
    year: number
    type: string
    title: string
    titleEn: string
    titleKo: string
    personName?: string
    deptName?: string
  }> = [
    {
      year: currentYear,
      type: '合作王',
      title: '跨部门协作典范',
      titleEn: 'Cross-department Collaboration Model',
      titleKo: '부서 간 협업 모범',
      personName: '陈一',
    },
    {
      year: currentYear,
      type: '收益改善奖',
      title: '产线效率突破',
      titleEn: 'Line Efficiency Breakthrough',
      titleKo: '생산라인 효율 돌파',
      personName: '赵五',
    },
    {
      year: currentYear,
      type: '收益改善奖',
      title: '质量成本优化',
      titleEn: 'Cost-of-Quality Optimization',
      titleKo: '품질 비용 최적화',
      personName: '钱六',
    },
    {
      year: currentYear,
      type: '优秀部门',
      title: '年度最佳部门',
      titleEn: 'Department of the Year',
      titleKo: '올해의 최우수 부서',
      deptName: '研发中心',
    },
    {
      year: currentYear,
      type: '优秀部门',
      title: '年度最佳部门',
      titleEn: 'Department of the Year',
      titleKo: '올해의 최우수 부서',
      deptName: '质量部',
    },
    ...excellentStaffSamples.map((p) => ({
      year: currentYear,
      type: '优秀员工',
      title: '年度优秀员工',
      titleEn: 'Employee of the Year',
      titleKo: '올해의 우수 사원',
      personName: p.name,
    })),
    {
      year: currentYear - 1,
      type: '优秀员工',
      title: '上一年度优秀员工',
      titleEn: 'Last Year’s Excellent Staff',
      titleKo: '지난해 우수 사원',
      personName: '吴九',
    },
    {
      year: currentYear - 1,
      type: '合作王',
      title: '上一年度合作王',
      titleEn: 'Last Year’s Cooperation King',
      titleKo: '지난해 협업의 왕',
      personName: '黄三',
    },
  ]
  await prisma.award.deleteMany({})
  for (const a of awardSeeds) {
    const person = a.personName
      ? await prisma.person.findFirst({ where: { name: a.personName } })
      : null
    const dept = a.deptName
      ? await prisma.department.findUnique({ where: { name: a.deptName } })
      : null
    const who = a.personName ?? a.deptName ?? ''
    const whoEn =
      (a.personName
        ? personSamples.find((p) => p.name === a.personName)?.nameEn
        : deptSeeds.find((d) => d.name === a.deptName)?.nameEn) ?? who
    const whoKo =
      (a.personName
        ? personSamples.find((p) => p.name === a.personName)?.nameKo
        : deptSeeds.find((d) => d.name === a.deptName)?.nameKo) ?? who
    const typeEn = consts.find((c) => c.name === a.type)?.nameEn ?? a.type
    const typeKo = consts.find((c) => c.name === a.type)?.nameKo ?? a.type
    await prisma.award.create({
      data: {
        year: a.year,
        type: a.type,
        title: a.title,
        titleEn: a.titleEn,
        titleKo: a.titleKo,
        descriptionMd: `**${who}** 在 ${a.year} 年度表现突出，获得「${a.type}」荣誉。`,
        descriptionMdEn: `**${whoEn}** delivered outstanding results in ${a.year} and received the “${typeEn}” honor.`,
        descriptionMdKo: `**${whoKo}** 님(팀)은 ${a.year}년에 뛰어난 성과로 「${typeKo}」 영예를 받았습니다.`,
        personId: person?.id,
        departmentId: dept?.id,
        publishedAt: new Date(),
      },
    })
  }

  // Showcase items (奖杯/奖状)
  await prisma.showcaseItem.deleteMany({})
  const showcaseSeeds: Array<{
    title: string
    titleEn: string
    titleKo: string
    detail: string
    detailEn: string
    detailKo: string
  }> = [
    {
      title: '国家高新技术企业',
      titleEn: 'National High-Tech Enterprise',
      titleKo: '국가 하이테크 기업',
      detail: '2019 年首次获评，至今持续复审通过。',
      detailEn: 'First certified in 2019 and continuously renewed ever since.',
      detailKo: '2019년 최초 인증 이후 매 재심사 통과.',
    },
    {
      title: '省级质量奖',
      titleEn: 'Provincial Quality Award',
      titleKo: '도(道) 단위 품질상',
      detail: '省级评审团颁发的质量管理卓越奖。',
      detailEn: 'Excellence-in-quality award from the provincial review panel.',
      detailKo: '도(道) 심사위원회가 수여한 품질 경영 대상.',
    },
    {
      title: '行业创新金奖',
      titleEn: 'Industry Innovation Gold Award',
      titleKo: '업계 혁신 금상',
      detail: '行业协会颁发，表彰关键技术创新。',
      detailEn: 'From the industry association, recognizing core-technology innovation.',
      detailKo: '업계 협회가 핵심 기술 혁신을 인정하여 수여.',
    },
    {
      title: '最佳雇主',
      titleEn: 'Best Employer',
      titleKo: '베스트 고용주',
      detail: '员工满意度与人才发展双项指标领先。',
      detailEn: 'Leading on both employee satisfaction and talent development.',
      detailKo: '직원 만족도와 인재 육성 양 지표에서 업계 선두.',
    },
    {
      title: '绿色工厂',
      titleEn: 'Green Factory',
      titleKo: '그린 공장',
      detail: '节能减排综合达标，国家级绿色工厂。',
      detailEn: 'National-level green factory meeting energy & emission benchmarks.',
      detailKo: '에너지 절감·배출 기준 충족, 국가급 그린 공장.',
    },
    {
      title: '客户之选金奖',
      titleEn: "Customer's Choice Gold",
      titleKo: '고객이 뽑은 금상',
      detail: '客户满意度评分连续领先行业。',
      detailEn: 'Customer-satisfaction scores consistently lead the industry.',
      detailKo: '고객 만족도에서 꾸준히 업계 선두.',
    },
    {
      title: '专精特新小巨人',
      titleEn: 'Little Giant (Specialized & Innovative)',
      titleKo: '전문화·혁신 강소기업',
      detail: '工信部认定的专精特新小巨人企业。',
      detailEn: 'Little-Giant company recognized by MIIT.',
      detailKo: '공업정보화부 인정 전문화·혁신 강소기업.',
    },
    {
      title: '智能制造示范工厂',
      titleEn: 'Smart Manufacturing Demo Factory',
      titleKo: '스마트 제조 시범 공장',
      detail: '工信部智能制造示范工厂项目入选。',
      detailEn: 'Selected into MIIT’s smart-manufacturing demo program.',
      detailKo: '공업정보화부 스마트 제조 시범 공장에 선정.',
    },
    {
      title: '知识产权优势企业',
      titleEn: 'Outstanding IP Enterprise',
      titleKo: '지식재산 우수기업',
      detail: '国家知识产权局授予的优势企业称号。',
      detailEn: 'Outstanding-IP-Enterprise title from the CNIPA.',
      detailKo: '중국 지식재산권국 지정 지재 우수기업.',
    },
    {
      title: '安全生产标准化一级',
      titleEn: 'Safety Standardization Tier 1',
      titleKo: '안전 생산 표준화 1급',
      detail: '应急管理部一级安全生产标准化认证。',
      detailEn: 'Tier-1 safety-standardization certification from MEM.',
      detailKo: '응급관리부 1급 안전 생산 표준화 인증.',
    },
    {
      title: '中国品牌价值 500 强',
      titleEn: 'Top 500 China Brand Value',
      titleKo: '중국 브랜드 가치 500강',
      detail: '连续多年入选中国品牌价值 500 强榜单。',
      detailEn: 'Listed in China’s Top-500 brand-value ranking for many years running.',
      detailKo: '여러 해 연속 중국 브랜드 가치 500강 선정.',
    },
    {
      title: 'AAA 级信用企业',
      titleEn: 'AAA-Rated Credit Enterprise',
      titleKo: 'AAA 등급 신용 기업',
      detail: '银行与征信机构联合评定的最高信用等级。',
      detailEn: 'Highest credit tier jointly assessed by banks and credit agencies.',
      detailKo: '은행과 신용평가기관 공동 평가 최고 등급.',
    },
    {
      title: '工业设计金奖',
      titleEn: 'Industrial Design Gold Award',
      titleKo: '산업 디자인 금상',
      detail: '红点与 IF 国际设计大奖双项加冕。',
      detailEn: 'Double-crowned by Red Dot and iF international design awards.',
      detailKo: '레드닷·iF 국제 디자인 어워드 동시 수상.',
    },
    {
      title: '卓越供应商奖',
      titleEn: 'Outstanding Supplier Award',
      titleKo: '우수 협력사상',
      detail: '连续五年获头部客户颁发的卓越供应商奖。',
      detailEn: 'Five years running from a top-tier customer.',
      detailKo: '5년 연속 대표 고객이 수여한 우수 협력사상.',
    },
    {
      title: '节能先进单位',
      titleEn: 'Energy-Saving Advanced Unit',
      titleKo: '에너지 절약 선진 단체',
      detail: '省级节能主管部门授予的先进单位。',
      detailEn: 'Advanced-unit title from the provincial energy authority.',
      detailKo: '도(道) 에너지 주관부서가 수여.',
    },
    {
      title: '数字化转型示范企业',
      titleEn: 'Digital-Transformation Benchmark',
      titleKo: '디지털 전환 시범 기업',
      detail: '地方政府评选的数字化转型标杆企业。',
      detailEn: 'DX benchmark enterprise named by the local government.',
      detailKo: '지방정부가 선정한 디지털 전환 모범 기업.',
    },
  ]
  // Create a placeholder media row for showcase images (reused)
  const placeholder = await prisma.media.create({
    data: {
      kind: MediaKind.IMAGE,
      url: '/placeholders/trophy.svg',
      createdBy: admin.id,
    },
  })
  for (let i = 0; i < showcaseSeeds.length; i += 1) {
    const s = showcaseSeeds[i]!
    await prisma.showcaseItem.create({
      data: {
        title: s.title,
        titleEn: s.titleEn,
        titleKo: s.titleKo,
        detailMd: s.detail,
        detailMdEn: s.detailEn,
        detailMdKo: s.detailKo,
        imageMediaId: placeholder.id,
        orderIdx: i + 1,
      },
    })
  }

  // Brand video slots (3 fixed)
  const videoSlotSeeds: Record<
    1 | 2 | 3,
    { title: string; titleEn: string; titleKo: string; posterUrl: string }
  > = {
    1: {
      title: '品牌故事',
      titleEn: 'Brand Story',
      titleKo: '브랜드 스토리',
      posterUrl: '/placeholders/video-poster-1.svg',
    },
    2: {
      title: '所向由心',
      titleEn: 'Movement that Inspires',
      titleKo: '마음이 이끄는 대로',
      posterUrl: '/placeholders/video-poster-2.svg',
    },
    3: {
      title: '未来同行',
      titleEn: 'Future Together',
      titleKo: '함께 여는 미래',
      posterUrl: '/placeholders/video-poster.svg',
    },
  }
  await prisma.brandVideoSlot.deleteMany({ where: { slot: { notIn: [1, 2, 3] } } })
  for (const slot of [1, 2, 3] as const) {
    const s = videoSlotSeeds[slot]
    await prisma.brandVideoSlot.upsert({
      where: { slot },
      update: {
        title: s.title,
        titleEn: s.titleEn,
        titleKo: s.titleKo,
        posterUrl: s.posterUrl,
      },
      create: {
        slot,
        externalUrl: null,
        title: s.title,
        titleEn: s.titleEn,
        titleKo: s.titleKo,
        posterUrl: s.posterUrl,
      },
    })
  }

  console.log('Seed complete.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
