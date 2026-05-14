'use client'

import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'

export function ShowcaseForm() {
  const [title, setTitle] = useState('')
  const [titleEn, setTitleEn] = useState('')
  const [titleKo, setTitleKo] = useState('')
  const [detail, setDetail] = useState('')
  const [detailEn, setDetailEn] = useState('')
  const [detailKo, setDetailKo] = useState('')
  const [orderIdx, setOrderIdx] = useState('100')
  const [imageMediaId, setImageMediaId] = useState<number | null>(null)
  const [imageUrl, setImageUrl] = useState<string>('')
  const [pending, start] = useTransition()
  const { toast } = useToast()

  async function onUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const fd = new FormData()
    fd.set('file', file)
    fd.set('kind', 'IMAGE')
    const res = await fetch('/api/uploads', { method: 'POST', body: fd })
    const json = (await res.json()) as {
      ok: boolean
      data?: { id: number; url: string }
      error?: { message: string }
    }
    if (json.ok && json.data) {
      setImageMediaId(json.data.id)
      setImageUrl(json.data.url)
      toast({ title: '图片已上传' })
    } else {
      toast({
        title: '上传失败',
        description: json.error?.message ?? '未知错误',
        variant: 'destructive',
      })
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!imageMediaId) {
      toast({ title: '请先上传图片', variant: 'destructive' })
      return
    }
    start(async () => {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entity: 'ShowcaseItem',
          op: 'CREATE',
          payload: {
            title,
            titleEn: titleEn || null,
            titleKo: titleKo || null,
            detailMd: detail,
            detailMdEn: detailEn || null,
            detailMdKo: detailKo || null,
            imageMediaId,
            orderIdx: Number(orderIdx),
          },
        }),
      })
      const json = (await res.json()) as { ok: boolean; error?: { message: string } }
      if (json.ok) {
        toast({ title: '提交成功', description: '企业荣誉已进入审核队列。' })
        setTitle('')
        setTitleEn('')
        setTitleKo('')
        setDetail('')
        setDetailEn('')
        setDetailKo('')
        setImageMediaId(null)
        setImageUrl('')
      } else {
        toast({
          title: '提交失败',
          description: json.error?.message ?? '未知错误',
          variant: 'destructive',
        })
      }
    })
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-2xl grid-cols-2 gap-4">
      <div className="col-span-2">
        <Label>名称 (ZH)</Label>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} required />
      </div>
      <div>
        <Label>Title (EN)</Label>
        <Input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} />
      </div>
      <div>
        <Label>제목 (KO)</Label>
        <Input value={titleKo} onChange={(e) => setTitleKo(e.target.value)} />
      </div>
      <div>
        <Label>排序</Label>
        <Input
          type="number"
          value={orderIdx}
          onChange={(e) => setOrderIdx(e.target.value)}
          required
        />
      </div>
      <div>
        <Label>图片</Label>
        <div className="flex items-center gap-3">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt="" className="h-14 w-14 rounded-xl object-cover" />
          ) : null}
          <label className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-border px-3 py-2 text-sm hover:bg-white/5">
            选择图片
            <input type="file" accept="image/*" className="hidden" onChange={onUpload} />
          </label>
        </div>
      </div>
      <div className="col-span-2">
        <Label>细则说明 (ZH)</Label>
        <Textarea value={detail} onChange={(e) => setDetail(e.target.value)} rows={4} required />
      </div>
      <div className="col-span-2">
        <Label>Detail (EN)</Label>
        <Textarea value={detailEn} onChange={(e) => setDetailEn(e.target.value)} rows={4} />
      </div>
      <div className="col-span-2">
        <Label>상세 (KO)</Label>
        <Textarea value={detailKo} onChange={(e) => setDetailKo(e.target.value)} rows={4} />
      </div>
      <div className="col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? '提交中…' : '提交审核'}
        </Button>
      </div>
    </form>
  )
}
