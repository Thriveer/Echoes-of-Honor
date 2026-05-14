'use client'

import { useState } from 'react'
import { FileSpreadsheet, Upload } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'

type ImportResult = {
  created: number
  failed: number
  errors: Array<{ row: number; message: string }>
}

export function ShowcaseImportForm() {
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState<ImportResult | null>(null)
  const { toast } = useToast()

  async function onImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    setPending(true)
    setResult(null)
    const fd = new FormData()
    fd.set('file', file)
    const res = await fetch('/api/import/showcase', { method: 'POST', body: fd })
    const json = (await res.json()) as {
      ok: boolean
      data?: ImportResult
      error?: { message: string }
    }
    setPending(false)

    if (json.ok && json.data) {
      setResult(json.data)
      toast({
        title: '导入完成',
        description: `成功 ${json.data.created} 条，失败 ${json.data.failed} 条。`,
      })
    } else {
      toast({
        title: '导入失败',
        description: json.error?.message ?? '未知错误',
        variant: 'destructive',
      })
    }
  }

  return (
    <div className="rounded-[18px] border border-black/[0.08] bg-white p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f5f5f7] text-[#1d1d1f]">
            <FileSpreadsheet className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-[17px] font-semibold tracking-[-0.374px] text-[#1d1d1f]">
              Excel 一键导入
            </h2>
            <p className="mt-1 text-[13px] leading-5 tracking-[-0.08px] text-[#6e6e73]">
              支持 .xlsx、.xls、.csv。列名：名称、说明、图片URL、排序。
            </p>
          </div>
        </div>
        <label className="inline-flex cursor-pointer items-center justify-center rounded-full bg-[#0066cc] px-5 py-2.5 text-[14px] text-white transition-colors hover:bg-[#0071e3]">
          <Upload className="mr-2 h-4 w-4" />
          {pending ? '导入中' : '选择文件'}
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            className="hidden"
            disabled={pending}
            onChange={onImport}
          />
        </label>
      </div>

      {result ? (
        <div className="mt-4 rounded-[14px] bg-[#f5f5f7] px-4 py-3 text-[13px] leading-5 text-[#1d1d1f]">
          已创建待审核提交 {result.created} 条，失败 {result.failed} 条。
          {result.errors.length > 0 ? (
            <ul className="mt-2 space-y-1 text-[#b42318]">
              {result.errors.slice(0, 5).map((error) => (
                <li key={`${error.row}-${error.message}`}>
                  第 {error.row} 行：{error.message}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
