'use client'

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

export function PersonForm({ departments }: { departments: Array<{ id: number; name: string }> }) {
  const [name, setName] = useState('')
  const [nameEn, setNameEn] = useState('')
  const [nameKo, setNameKo] = useState('')
  const [departmentId, setDepartmentId] = useState<string>('')
  const [bio, setBio] = useState('')
  const [bioEn, setBioEn] = useState('')
  const [bioKo, setBioKo] = useState('')
  const [avatarMediaId, setAvatarMediaId] = useState<number | null>(null)
  const [avatarUrl, setAvatarUrl] = useState<string>('')
  const [pending, start] = useTransition()
  const { toast } = useToast()

  async function onUploadAvatar(e: React.ChangeEvent<HTMLInputElement>) {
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
      setAvatarMediaId(json.data.id)
      setAvatarUrl(json.data.url)
      toast({ title: '头像已上传' })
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
    start(async () => {
      const payload: Record<string, unknown> = {
        name,
        nameEn: nameEn || null,
        nameKo: nameKo || null,
        bio: bio || null,
        bioEn: bioEn || null,
        bioKo: bioKo || null,
        departmentId: departmentId ? Number(departmentId) : null,
        avatarMediaId,
      }
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entity: 'Person', op: 'CREATE', payload }),
      })
      const json = (await res.json()) as { ok: boolean; error?: { message: string } }
      if (json.ok) {
        toast({ title: '提交成功', description: '新增人员已进入审核队列。' })
        setName('')
        setNameEn('')
        setNameKo('')
        setBio('')
        setBioEn('')
        setBioKo('')
        setAvatarMediaId(null)
        setAvatarUrl('')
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
      <div>
        <Label>姓名 (ZH)</Label>
        <Input value={name} onChange={(e) => setName(e.target.value)} required />
      </div>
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
      <div>
        <Label>Name (EN)</Label>
        <Input value={nameEn} onChange={(e) => setNameEn(e.target.value)} />
      </div>
      <div>
        <Label>이름 (KO)</Label>
        <Input value={nameKo} onChange={(e) => setNameKo(e.target.value)} />
      </div>
      <div className="col-span-2">
        <Label>头像</Label>
        <div className="flex items-center gap-3">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatarUrl} alt="" className="h-14 w-14 rounded-full object-cover" />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-accent text-sm text-muted-foreground">
              {name ? name.slice(0, 1) : '—'}
            </div>
          )}
          <label className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-border px-3 py-2 text-sm hover:bg-white/5">
            上传头像
            <input type="file" accept="image/*" className="hidden" onChange={onUploadAvatar} />
          </label>
        </div>
      </div>
      <div className="col-span-2">
        <Label>简介 (ZH)</Label>
        <Textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={4} />
      </div>
      <div className="col-span-2">
        <Label>Bio (EN)</Label>
        <Textarea value={bioEn} onChange={(e) => setBioEn(e.target.value)} rows={4} />
      </div>
      <div className="col-span-2">
        <Label>소개 (KO)</Label>
        <Textarea value={bioKo} onChange={(e) => setBioKo(e.target.value)} rows={4} />
      </div>
      <div className="col-span-2">
        <Button type="submit" disabled={pending}>
          {pending ? '提交中…' : '提交审核'}
        </Button>
      </div>
    </form>
  )
}
