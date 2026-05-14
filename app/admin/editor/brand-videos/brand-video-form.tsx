'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'

export function BrandVideoSubmitForm({
  slot,
  defaultTitle,
  defaultTitleEn,
  defaultTitleKo,
  defaultUrl,
  defaultPoster,
}: {
  slot: number
  defaultTitle: string
  defaultTitleEn?: string | null
  defaultTitleKo?: string | null
  defaultUrl: string
  defaultPoster: string
}) {
  const [title, setTitle] = useState(defaultTitle)
  const [titleEn, setTitleEn] = useState(defaultTitleEn ?? '')
  const [titleKo, setTitleKo] = useState(defaultTitleKo ?? '')
  const [externalUrl, setExternalUrl] = useState(defaultUrl)
  const [posterUrl, setPosterUrl] = useState(defaultPoster)
  const [pending, start] = useTransition()
  const { toast } = useToast()

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    start(async () => {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: 'BrandVideoSlot',
          op: 'UPDATE',
          payload: {
            slot,
            title,
            titleEn: titleEn || null,
            titleKo: titleKo || null,
            externalUrl,
            posterUrl,
          },
        }),
      })
      const json = (await res.json()) as { ok: boolean; error?: { message: string } }
      if (json.ok) {
        toast({ title: '提交成功', description: `槽位 ${slot} 已进入审核队列。` })
      } else {
        toast({
          title: '提交失败',
          description: json.error?.message ?? '未知错误',
          variant: 'destructive',
        })
      }
    })
  }

  async function onUploadPoster(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const fd = new FormData()
    fd.set('file', file)
    fd.set('kind', 'IMAGE')
    const res = await fetch('/api/uploads', { method: 'POST', body: fd })
    const json = (await res.json()) as {
      ok: boolean
      data?: { url: string }
      error?: { message: string }
    }
    if (json.ok && json.data) {
      setPosterUrl(json.data.url)
      toast({ title: '封面已上传', description: json.data.url })
    } else {
      toast({
        title: '上传失败',
        description: json.error?.message ?? '未知错误',
        variant: 'destructive',
      })
    }
  }

  async function onUploadVideo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const fd = new FormData()
    fd.set('file', file)
    fd.set('kind', 'VIDEO')
    const res = await fetch('/api/uploads', { method: 'POST', body: fd })
    const json = (await res.json()) as {
      ok: boolean
      data?: { url: string }
      error?: { message: string }
    }
    if (json.ok && json.data) {
      setExternalUrl(json.data.url)
      toast({ title: '视频已上传', description: json.data.url })
    } else {
      toast({
        title: '上传失败',
        description: json.error?.message ?? '未知错误',
        variant: 'destructive',
      })
    }
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-3">
      <div>
        <Label>标题 (ZH)</Label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={`品牌故事 ${slot}`}
        />
      </div>
      <div>
        <Label>Title (EN)</Label>
        <Input
          value={titleEn}
          onChange={(e) => setTitleEn(e.target.value)}
          placeholder={`Brand Story ${slot}`}
        />
      </div>
      <div>
        <Label>제목 (KO)</Label>
        <Input
          value={titleKo}
          onChange={(e) => setTitleKo(e.target.value)}
          placeholder={`브랜드 스토리 ${slot}`}
        />
      </div>
      <div>
        <Label>视频链接</Label>
        <div className="flex gap-2">
          <Input
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
            placeholder="/uploads/... 或 https://..."
          />
          <label className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-border px-3 text-sm hover:bg-white/5">
            上传
            <input
              type="file"
              accept="video/mp4,video/webm"
              className="hidden"
              onChange={onUploadVideo}
            />
          </label>
        </div>
      </div>
      <div>
        <Label>封面图</Label>
        <div className="flex gap-2">
          <Input
            value={posterUrl}
            onChange={(e) => setPosterUrl(e.target.value)}
            placeholder="/uploads/..."
          />
          <label className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-border px-3 text-sm hover:bg-white/5">
            上传
            <input type="file" accept="image/*" className="hidden" onChange={onUploadPoster} />
          </label>
        </div>
      </div>
      <Button type="submit" disabled={pending} className="mt-2 self-start">
        {pending ? '提交中…' : '提交审核'}
      </Button>
    </form>
  )
}
