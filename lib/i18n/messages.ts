import type { Locale } from '@/lib/store/gallery-store'

export interface Messages {
  panels: {
    videos: { label: string; kicker: string; description: string }
    galaxy: { label: string; kicker: string; description: string }
    showcase: { label: string; kicker: string; description: string }
  }
  nav: {
    back: string
    prevPanel: string
    nextPanel: string
    prevAward: string
    nextAward: string
  }
  year: { suffix: string }
  slot: { prefix: string; empty: string }
  modal: {
    source: {
      planet: string
      trophy: string
      bubble: string
      department: string
      person: string
    }
    meta: {
      category: string
      constellation: string
      year: string
    }
    category: { person: string; department: string }
    fallbackAwardBody: (label: string, constellation: string) => string
    bubbleBody: (name: string, year: number, type: string) => string
  }
  awardNames: Record<string, string>
  honoree: {
    kicker: string
    department: string
    year: string
    award: string
    close: string
    emptyBio: string
  }
  locale: { zh: string; en: string; ko: string }
}

const zh: Messages = {
  panels: {
    videos: {
      label: '品牌光影',
      kicker: 'Brand Story',
      description:
        '以流动影像串联企业发展脉络、品牌精神与关键时刻，让来访者在短时间内感知团队气质、制造实力与长期主义的价值表达，看到品牌如何在时间里沉淀出温度、信任与辨识度。',
    },
    galaxy: {
      label: '荣誉银河',
      kicker: 'Echoes of Honor',
      description:
        '把年度荣誉、代表人物与核心团队转化为可探索的星系结构，让抽象成绩变成可感知的空间叙事；每一颗星体都对应一段真实贡献，共同构成企业向上生长、彼此联动的荣誉宇宙。',
    },
    showcase: {
      label: '荣誉回响',
      kicker: 'Echoes of Honor',
      description:
        '集中呈现企业在不同阶段获得的重要奖杯与成果见证，以更凝练的陈列方式强化金属质感、时间厚度与荣耀回声，让每一项认可都能被快速浏览，也能被进一步点开细看。',
    },
  },
  nav: {
    back: '返回总览',
    prevPanel: '上一屏',
    nextPanel: '下一屏',
    prevAward: '上一个奖项',
    nextAward: '下一个奖项',
  },
  year: { suffix: ' 年' },
  slot: { prefix: 'Slot', empty: '暂无内容' },
  modal: {
    source: {
      planet: '星球 · Planet',
      trophy: '企业荣誉 · Trophy',
      bubble: '年度获奖 · Bubble',
      department: '优秀部门 · Department',
      person: '获奖人 · Person',
    },
    meta: { category: '类别', constellation: '星座', year: '年度' },
    category: { person: '个人', department: '部门' },
    fallbackAwardBody: (label, constellation) =>
      `${label} 凭借全年突出表现，获得「${constellation}」荣誉。`,
    bubbleBody: (name, year, type) => `${name} 在 ${year} 年度获得「${type}」荣誉。`,
  },
  awardNames: {
    'cooperation-king': '合作王',
    'excellent-staff': '优秀员工',
    'excellent-department': '优秀部门',
    'benefit-improvement': '收益改善奖',
  },
  honoree: {
    kicker: '荣誉档案 · Honor Profile',
    department: '所属部门',
    year: '年度',
    award: '奖项',
    close: '关闭',
    emptyBio: '该获奖员工的履历尚在整理中。',
  },
  locale: { zh: '中文', en: 'English', ko: '한국어' },
}

const en: Messages = {
  panels: {
    videos: {
      label: 'Brand Story',
      kicker: 'Brand Story',
      description:
        'Moving images weave together the company’s growth, brand spirit, and defining moments, letting visitors feel team character, manufacturing strength, and long-termism in minutes — showing how a brand distills warmth, trust, and recognition over time.',
    },
    galaxy: {
      label: 'Echoes of Honor',
      kicker: 'Echoes of Honor',
      description:
        'Annual honors, representative people, and core teams become an explorable galaxy — turning abstract achievements into spatial narrative. Every star points to a real contribution, together forming an upward-growing, interconnected universe of honor.',
    },
    showcase: {
      label: 'Echoes of Honor',
      kicker: 'Echoes of Honor',
      description:
        'A concentrated display of the company’s trophies and milestones across eras — a more distilled arrangement that highlights metallic texture, the weight of time, and the resonance of glory; every award stays easy to scan yet ready to dive into.',
    },
  },
  nav: {
    back: 'Back to Overview',
    prevPanel: 'Previous panel',
    nextPanel: 'Next panel',
    prevAward: 'Previous award',
    nextAward: 'Next award',
  },
  year: { suffix: '' },
  slot: { prefix: 'Slot', empty: 'Coming soon' },
  modal: {
    source: {
      planet: 'Planet',
      trophy: 'Trophy',
      bubble: 'Annual Award',
      department: 'Department',
      person: 'Person',
    },
    meta: { category: 'Category', constellation: 'Constellation', year: 'Year' },
    category: { person: 'Individual', department: 'Department' },
    fallbackAwardBody: (label, constellation) =>
      `${label} earned the “${constellation}” honor through outstanding performance this year.`,
    bubbleBody: (name, year, type) => `${name} received the “${type}” honor in ${year}.`,
  },
  awardNames: {
    'cooperation-king': 'Cooperation King',
    'excellent-staff': 'Excellent Staff',
    'excellent-department': 'Excellent Department',
    'benefit-improvement': 'Benefit Improvement Award',
  },
  honoree: {
    kicker: 'Honor Profile',
    department: 'Department',
    year: 'Year',
    award: 'Award',
    close: 'Close',
    emptyBio: 'Profile of this honoree is being curated.',
  },
  locale: { zh: '中文', en: 'English', ko: '한국어' },
}

const ko: Messages = {
  panels: {
    videos: {
      label: '브랜드 스토리',
      kicker: 'Brand Story',
      description:
        '흐르는 영상으로 기업의 성장 맥락, 브랜드 정신, 결정적인 순간을 이어 붙여 방문객이 짧은 시간 안에 팀의 색깔, 제조 역량, 장기주의의 가치를 느끼게 합니다. 브랜드가 시간 속에서 쌓아 온 온도, 신뢰, 식별력을 한눈에 확인할 수 있습니다.',
    },
    galaxy: {
      label: '영예의 은하',
      kicker: 'Echoes of Honor',
      description:
        '연간 영예, 대표 인물, 핵심 팀을 탐험 가능한 은하 구조로 바꾸어 추상적 성과를 공간 서사로 만들어 줍니다. 별 하나하나가 실제 기여를 가리키며, 서로 연결되어 위로 자라는 기업의 영예 우주를 이룹니다.',
    },
    showcase: {
      label: '영광의 울림',
      kicker: 'Echoes of Honor',
      description:
        '시기별 주요 트로피와 성과 증거를 한데 모아, 한층 정제된 배치로 금속 질감과 시간의 깊이, 영광의 울림을 강조합니다. 어떤 영예든 빠르게 훑어볼 수도, 한 걸음 더 들어가 자세히 살필 수도 있습니다.',
    },
  },
  nav: {
    back: '개요로 돌아가기',
    prevPanel: '이전 화면',
    nextPanel: '다음 화면',
    prevAward: '이전 시상',
    nextAward: '다음 시상',
  },
  year: { suffix: '년' },
  slot: { prefix: 'Slot', empty: '콘텐츠 준비 중' },
  modal: {
    source: {
      planet: '행성 · Planet',
      trophy: '기업 영예 · Trophy',
      bubble: '연간 수상 · Bubble',
      department: '우수 부서 · Department',
      person: '수상자 · Person',
    },
    meta: { category: '분류', constellation: '별자리', year: '연도' },
    category: { person: '개인', department: '부서' },
    fallbackAwardBody: (label, constellation) =>
      `${label} 님(팀)은 한 해 동안의 뛰어난 활약으로 「${constellation}」 영예를 받았습니다.`,
    bubbleBody: (name, year, type) => `${name} 님(팀)은 ${year}년에 「${type}」 영예를 받았습니다.`,
  },
  awardNames: {
    'cooperation-king': '협업의 왕',
    'excellent-staff': '우수 사원',
    'excellent-department': '우수 부서',
    'benefit-improvement': '수익 개선상',
  },
  honoree: {
    kicker: '영예 프로필 · Honor Profile',
    department: '소속 부서',
    year: '연도',
    award: '상',
    close: '닫기',
    emptyBio: '수상자 프로필을 준비 중입니다.',
  },
  locale: { zh: '中文', en: 'English', ko: '한국어' },
}

export const messages: Record<Locale, Messages> = { zh, en, ko }
