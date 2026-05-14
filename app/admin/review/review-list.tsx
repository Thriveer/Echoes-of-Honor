'use client'

import { useRouter } from 'next/navigation'
import { useState, useTransition } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/hooks/use-toast'

export interface ReviewItem {
  id: number
  entity: string
  op: string
  payloadJson: string
  createdAt: string
  authorLabel: string
}

export function ReviewList({ items }: { items: ReviewItem[] }) {
  if (items.length === 0) {
    return <div className="glass rounded-2xl p-6 text-muted-foreground">当前没有待审核项 ✨</div>
  }
  return (
    <div className="flex flex-col gap-4">
      {items.map((i) => (
        <ReviewCard key={i.id} item={i} />
      ))}
    </div>
  )
}

function ReviewCard({ item }: { item: ReviewItem }) {
  const router = useRouter()
  const [reason, setReason] = useState('')
  const [pending, start] = useTransition()
  const { toast } = useToast()

  const payload = safeParse(item.payloadJson)

  function approve() {
    start(async () => {
      const res = await fetch(`/api/submissions/${item.id}/approve`, { method: 'POST' })
      const json = (await res.json()) as { ok: boolean; error?: { message: string } }
      if (json.ok) {
        toast({ title: '已通过', description: `#${item.id} 已应用到业务表。` })
        router.refresh()
      } else {
        toast({
          title: '通过失败',
          description: json.error?.message ?? '未知错误',
          variant: 'destructive',
        })
      }
    })
  }

  function reject() {
    if (!reason.trim()) {
      toast({ title: '请填写退回原因', variant: 'destructive' })
      return
    }
    start(async () => {
      const res = await fetch(`/api/submissions/${item.id}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      })
      const json = (await res.json()) as { ok: boolean; error?: { message: string } }
      if (json.ok) {
        toast({ title: '已退回', description: `#${item.id} 已退回给担当。` })
        router.refresh()
      } else {
        toast({
          title: '退回失败',
          description: json.error?.message ?? '未知错误',
          variant: 'destructive',
        })
      }
    })
  }

  return (
    <Card>
      <CardHeader className="flex-row items-start justify-between">
        <div>
          <CardTitle>
            #{item.id} · {item.entity}
          </CardTitle>
          <div className="mt-1 text-xs text-muted-foreground">
            {item.authorLabel} · {new Date(item.createdAt).toLocaleString('zh-CN')}
          </div>
        </div>
        <Badge variant="outline" className="uppercase tracking-widest">
          {item.op}
        </Badge>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <pre className="max-h-64 overflow-auto rounded-xl border border-border bg-black/40 p-3 text-xs leading-relaxed">
          {JSON.stringify(payload, null, 2)}
        </pre>
        <div className="flex flex-col gap-2">
          <Textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            placeholder="退回原因（仅退回时必填）"
          />
          <div className="flex gap-2">
            <Button onClick={approve} disabled={pending}>
              通过
            </Button>
            <Button onClick={reject} disabled={pending} variant="outline">
              退回
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function safeParse(raw: string): unknown {
  try {
    return JSON.parse(raw)
  } catch {
    return raw
  }
}
