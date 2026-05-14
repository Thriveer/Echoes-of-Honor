'use client'

import { create } from 'zustand'
import type { GalleryData } from '@/lib/gallery-data'

export type Locale = 'zh' | 'en' | 'ko'
export const LOCALES: readonly Locale[] = ['zh', 'en', 'ko'] as const
const LOCALE_STORAGE_KEY = 'hg-locale'

function readInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'zh'
  const v = window.localStorage.getItem(LOCALE_STORAGE_KEY)
  return v === 'en' || v === 'ko' || v === 'zh' ? v : 'zh'
}

export type DetailSource = 'planet' | 'showcase' | 'bubble' | 'person' | 'department'

export interface DetailPayload {
  source: DetailSource
  title: string
  subtitle?: string
  imageUrl?: string | null
  bodyMd: string
  meta?: Record<string, string | number | null>
}

export interface GalaxyView {
  mode: 'overview' | 'constellation'
  constellationSlug?: string
}

export const PANEL_KEYS = ['videos', 'galaxy', 'showcase'] as const
export type PanelKey = (typeof PANEL_KEYS)[number]

interface GalleryState {
  data: GalleryData | null
  setData: (data: GalleryData) => void

  locale: Locale
  setLocale: (l: Locale) => void

  activeVideoSlot: number | null
  setActiveVideoSlot: (slot: number | null) => void

  galaxyView: GalaxyView
  enterConstellation: (slug: string) => void
  exitConstellation: () => void
  nextConstellation: () => void
  prevConstellation: () => void

  panelIndex: number
  panelDirection: 1 | -1
  setPanelIndex: (i: number) => void
  nextPanel: () => void
  prevPanel: () => void

  detail: DetailPayload | null
  openDetail: (payload: DetailPayload) => void
  closeDetail: () => void

  /** 子版块里被选中的获奖员工（用于左侧暗金详情框） */
  honoree: { awardId: number } | null
  selectHonoree: (awardId: number) => void
  closeHonoree: () => void
}

const wrap = (i: number) => ((i % PANEL_KEYS.length) + PANEL_KEYS.length) % PANEL_KEYS.length

export const useGalleryStore = create<GalleryState>((set) => ({
  data: null,
  setData: (data) => set({ data }),

  locale: readInitialLocale(),
  setLocale: (l) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, l)
    }
    set({ locale: l })
  },

  activeVideoSlot: null,
  setActiveVideoSlot: (slot) => set({ activeVideoSlot: slot }),

  galaxyView: { mode: 'overview' },
  enterConstellation: (slug) =>
    set({ galaxyView: { mode: 'constellation', constellationSlug: slug }, honoree: null }),
  exitConstellation: () => set({ galaxyView: { mode: 'overview' }, honoree: null }),
  nextConstellation: () =>
    set((s) => {
      const list = s.data?.constellations ?? []
      if (list.length === 0) return {}
      const cur = s.galaxyView.constellationSlug
      const curIdx = list.findIndex((c) => c.slug === cur)
      const nextIdx = curIdx < 0 ? 0 : (curIdx + 1) % list.length
      return {
        galaxyView: { mode: 'constellation', constellationSlug: list[nextIdx]!.slug },
        honoree: null,
      }
    }),
  prevConstellation: () =>
    set((s) => {
      const list = s.data?.constellations ?? []
      if (list.length === 0) return {}
      const cur = s.galaxyView.constellationSlug
      const curIdx = list.findIndex((c) => c.slug === cur)
      const prevIdx = curIdx < 0 ? 0 : (curIdx - 1 + list.length) % list.length
      return {
        galaxyView: { mode: 'constellation', constellationSlug: list[prevIdx]!.slug },
        honoree: null,
      }
    }),

  panelIndex: 1,
  panelDirection: 1,
  setPanelIndex: (i) =>
    set((s) => {
      const next = wrap(i)
      return {
        panelIndex: next,
        panelDirection: next >= s.panelIndex ? 1 : -1,
        galaxyView: { mode: 'overview' },
        honoree: null,
      }
    }),
  nextPanel: () =>
    set((s) => ({
      panelIndex: wrap(s.panelIndex + 1),
      panelDirection: 1,
      galaxyView: { mode: 'overview' },
      honoree: null,
    })),
  prevPanel: () =>
    set((s) => ({
      panelIndex: wrap(s.panelIndex - 1),
      panelDirection: -1,
      galaxyView: { mode: 'overview' },
      honoree: null,
    })),

  detail: null,
  openDetail: (payload) => set({ detail: payload }),
  closeDetail: () => set({ detail: null }),

  honoree: null,
  selectHonoree: (awardId) => set({ honoree: { awardId } }),
  closeHonoree: () => set({ honoree: null }),
}))
