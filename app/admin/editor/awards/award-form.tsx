'use client'

import Image from 'next/image'
import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { getCurrentYear, buildYearRange } from '@/lib/year'

const AWARD_TYPES = ['合作王', '优秀员工', '优秀部门', '收益改善奖']

interface Option {
  id: number
  name: string
}

export function AwardSubmitForm({
  persons,
  departments,
}: {
  persons: Option[]
  departments: Option[]
}) {
  const years = buildYearRange(2019, getCurrentYear())
  const [year, setYear] = useState(String(getCurrentYear()))
  const [type, setType] = useState(AWARD_TYPES[1]!)
  const [title, setTitle] = useState('')
  const [titleEn, setTitleEn] = useState('')
  const [titleKo, setTitleKo] = useState('')
  const [description, setDescription] = useState('')
  const [descriptionEn, setDescriptionEn] = useState('')
  const [descriptionKo, setDescriptionKo] = useState('')
  const [targetKind, setTargetKind] = useState<'person' | 'department'>('person')
  const [personId, setPersonId] = useState<string>('')
  const [departmentId, setDepartmentId] = useState<string>('')
  const [coverMediaId, setCoverMediaId] = useState<number | null>(null)
  const [coverUrl, setCoverUrl] = useState('')
  const [pending, start] = useTransition()
  const { toast } = useToast()

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    start(async () => {
      const payload: Record<string, unknown> = {
        year: Number(year),
        type,
        title,
        titleEn: titleEn || null,
        titleKo: titleKo || null,
        descriptionMd: description || null,
        descriptionMdEn: descriptionEn || null,
        descriptionMdKo: descriptionKo || null,
      }
      if (targetKind === 'person' && personId) payload.personId = Number(personId)
      if (targetKind === 'department' && departmentId) payload.departmentId = Number(departmentId)
      if (coverMediaId) payload.coverMediaId = coverMediaId
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity: 'Award', op: 'CREATE', payload }),
      })
      const json = (await res.json()) as { ok: boolean; error?: { message: string } }
      if (json.ok) {
        toast({ title: '提交成功', description: '奖项已进入审核队列。' })
        setTitle('')
        setTitleEn('')
        setTitleKo('')
        setDescription('')
        setDescriptionEn('')
        setDescriptionKo('')
        setCoverMediaId(null)
        setCoverUrl('')
      } else {
        toast({
          title: '提交失败',
          description: json.error?.message ?? '未知错误',
          variant: 'destructive',
        })
      }
    })
  }

  async function onUploadCover(e: React.ChangeEvent<HTMLInputElement>) {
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
      setCoverMediaId(json.data.id)
      setCoverUrl(json.data.url)
      toast({ title: '封面已上传', description: json.data.url })
    } else {
      toast({
        title: '上传失败',
        description: json.error?.message ?? '未知错误',
        variant: 'destructive',
      })
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-2xl grid-cols-2 gap-4">
      <div>
        <Label>年份</Label>
        <Select value={year} onValueChange={setYear}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {years.map((y) => (
              <SelectItem key={y} value={String(y)}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>奖项类型</Label>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {AWARD_TYPES.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="col-span-2">
        <Label>标题 (ZH)</Label>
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
        <Label>授予对象</Label>
        <Select
          value={targetKind}
          onValueChange={(v) => setTargetKind(v as 'person' | 'department')}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="person">个人</SelectItem>
            <SelectItem value="department">部门</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {targetKind === 'person' ? (
        <div>
          <Label>人员</Label>
          <Select value={personId} onValueChange={setPersonId}>
            <SelectTrigger>
              <SelectValue placeholder="选择人员" />
            </SelectTrigger>
            <SelectContent>
              {persons.map((p) => (
                <SelectItem key={p.id} value={String(p.id)}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : (
        <div>
          <Label>部门</Label>
          <Select value={departmentId} onValueChange={setDepartmentId}>
            <SelectTrigger>
              <SelectValue placeholder="选择部门" />
            </SelectTrigger>
            <SelectContent>
              {departments.map((d) => (
                <SelectItem key={d.id} value={String(d.id)}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="col-span-2">
        <Label>奖项封面</Label>
        <div className="flex flex-col gap-3 rounded-xl border border-border p-3 sm:flex-row sm:items-center">
          <label className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-border px-3 py-2 text-sm hover:bg-white/5">
            上传图片
            <input type="file" accept="image/*" className="hidden" onChange={onUploadCover} />
          </label>
          {coverUrl ? (
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <Image
                src={coverUrl}
                alt="奖项封面预览"
                width={96}
                height={64}
                className="h-16 w-24 rounded-lg object-cover"
              />
              <div className="truncate text-xs text-muted-foreground">{coverUrl}</div>
            </div>
          ) : (
            <div className="text-sm text-muted-foreground">未上传封面</div>
          )}
        </div>
      </div>

      <div className="col-span-2">
        <Label>详细说明 ZH（Markdown）</Label>
        <Textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          placeholder="简述获奖事迹，将展示在弹窗正文。"
        />
      </div>
      <div className="col-span-2">
        <Label>Description EN (Markdown)</Label>
        <Textarea
          value={descriptionEn}
          onChange={(e) => setDescriptionEn(e.target.value)}
          rows={4}
        />
      </div>
      <div className="col-span-2">
        <Label>설명 KO (Markdown)</Label>
        <Textarea
          value={descriptionKo}
          onChange={(e) => setDescriptionKo(e.target.value)}
          rows={4}
        />
      </div>

      <div className="col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? '提交中…' : '提交审核'}
        </Button>
      </div>
    </form>
  )
}
