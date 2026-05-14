'use client'

import { useEffect } from 'react'
import { PanelCarousel } from './panel-carousel'
import { DetailModal } from './detail-modal'
import { HonoreeSidePanel } from './honoree-side-panel'
import { useGalleryStore } from '@/lib/store/gallery-store'
import type { GalleryData } from '@/lib/gallery-data'

/**
 * 单屏 16:9 外壳：三面板（品牌故事 / 荣誉银河 / 企业荣誉）由 PanelCarousel 轮播。
 * 服务端取数 -> 通过 store 广播给各客户端子组件。
 */
export function ThreeColumnLayout({ data }: { data: GalleryData }) {
  const setData = useGalleryStore((s) => s.setData)

  useEffect(() => {
    setData(data)
  }, [data, setData])

  return (
    <div className="fixed inset-0 overflow-hidden">
      <div className="absolute inset-4 overflow-hidden">
        <PanelCarousel />
        <HonoreeSidePanel />
      </div>
      <DetailModal />
    </div>
  )
}
