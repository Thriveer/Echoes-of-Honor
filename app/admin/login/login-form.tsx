'use client'

import { useState, type FormEvent } from 'react'
import { signIn } from 'next-auth/react'
import { ArrowRight, Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const LOGIN_ERROR_MESSAGE = '登录失败，请检查邮箱或密码'
const LOGIN_TIMEOUT_MS = 10000

function toInternalAdminPath(raw: string | null | undefined) {
  if (!raw) return '/admin'
  if (raw.startsWith('/admin') && !raw.startsWith('//')) return raw
  try {
    const url = new URL(raw)
    if (url.pathname.startsWith('/admin')) return `${url.pathname}${url.search}`
  } catch {
    return '/admin'
  }
  return '/admin'
}

export function LoginForm({
  callbackUrl,
  initialError,
}: {
  callbackUrl: string
  initialError?: string
}) {
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(initialError ?? '')
  const [pending, setPending] = useState(false)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setPending(true)
    setError('')

    const form = new FormData(e.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')
    const redirectTo = toInternalAdminPath(callbackUrl)

    const result = await Promise.race([
      signIn('credentials', {
        email,
        password,
        redirect: false,
        callbackUrl: redirectTo,
      }),
      new Promise<null>((resolve) => window.setTimeout(() => resolve(null), LOGIN_TIMEOUT_MS)),
    ]).catch(() => null)

    if (!result?.ok) {
      setPending(false)
      setError(LOGIN_ERROR_MESSAGE)
      return
    }

    window.location.assign(toInternalAdminPath(result.url ?? redirectTo))
  }

  return (
    <form onSubmit={onSubmit} method="post" className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="email" className="text-[14px] tracking-[-0.224px] text-[#333333]">
          邮箱
        </Label>
        <Input
          id="email"
          name="email"
          type="text"
          inputMode="email"
          required
          autoComplete="username"
          placeholder="name@company.com"
          className="h-11 rounded-full border-black/[0.08] bg-white px-5 text-[17px] tracking-[-0.374px] text-[#1d1d1f] placeholder:text-[#7a7a7a] focus-visible:ring-[#0071e3]"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password" className="text-[14px] tracking-[-0.224px] text-[#333333]">
          密码
        </Label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            required
            autoComplete="current-password"
            placeholder="输入密码"
            className="h-11 rounded-full border-black/[0.08] bg-white px-5 pr-12 text-[17px] tracking-[-0.374px] text-[#1d1d1f] placeholder:text-[#7a7a7a] focus-visible:ring-[#0071e3]"
          />
          <button
            type="button"
            aria-label={showPassword ? '隐藏密码' : '显示密码'}
            onClick={() => setShowPassword((value) => !value)}
            className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-[#6e6e73] transition-colors hover:bg-black/[0.04] hover:text-[#1d1d1f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3]"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>
      {error ? (
        <p className="rounded-[11px] border border-red-500/20 bg-red-50 px-4 py-3 text-[14px] leading-[1.43] tracking-[-0.224px] text-red-700">
          {error}
        </p>
      ) : null}
      <Button
        type="submit"
        size="lg"
        disabled={pending}
        className="mt-3 h-11 w-full rounded-full bg-[#0066cc] px-[22px] text-[17px] font-normal tracking-[-0.374px] text-white shadow-none hover:bg-[#0071e3] hover:shadow-none focus-visible:ring-[#0071e3]"
      >
        {pending ? '登录中' : '登录'} <ArrowRight className="h-4 w-4" />
      </Button>
    </form>
  )
}
