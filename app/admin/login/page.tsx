import { redirect } from 'next/navigation'
import { LockKeyhole } from 'lucide-react'
import { auth } from '@/lib/auth'
import { LoginForm } from './login-form'

function getSafeAdminCallback(raw: FormDataEntryValue | string | undefined | null) {
  if (typeof raw !== 'string' || !raw) return '/admin'
  if (raw.startsWith('/admin') && !raw.startsWith('//')) return raw
  try {
    const url = new URL(raw)
    if (url.pathname.startsWith('/admin')) return `${url.pathname}${url.search}`
  } catch {
    return '/admin'
  }
  return '/admin'
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; callbackUrl?: string }>
}) {
  const { error, callbackUrl } = await searchParams
  const safeCallbackUrl = getSafeAdminCallback(callbackUrl)
  const showSeedCredentials = process.env.NODE_ENV !== 'production'
  const session = await auth()

  if (session?.user) redirect(safeCallbackUrl)

  return (
    <main className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f]">
      <div className="flex h-11 items-center justify-center bg-black text-[12px] tracking-[-0.12px] text-white/85">
        <div className="flex w-full max-w-5xl items-center justify-between px-5">
          <span>Echoes of Honor</span>
          <span>Control Center</span>
        </div>
      </div>

      <div className="border-b border-black/[0.08] bg-[#f5f5f7]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[52px] max-w-5xl items-center justify-between px-5">
          <div className="text-[21px] font-semibold leading-none tracking-[0.231px]">
            登录控制台
          </div>
          <div className="hidden text-[14px] tracking-[-0.224px] text-[#7a7a7a] sm:block">
            Protected Area
          </div>
        </div>
      </div>

      <section className="mx-auto grid min-h-[calc(100vh-96px)] w-full max-w-5xl items-center gap-8 px-5 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
        <div className="text-center lg:text-left">
          <p className="text-[21px] font-semibold leading-[1.19] tracking-[0.231px] text-[#7a7a7a]">
            Echoes of Honor
          </p>
          <h1 className="mx-auto mt-4 max-w-[620px] text-[42px] font-semibold leading-[1.07] tracking-[-0.28px] text-[#1d1d1f] sm:text-[56px] lg:mx-0">
            管理荣誉内容，保持展示准确。
          </h1>
          <p className="mx-auto mt-6 max-w-[520px] text-[19px] font-normal leading-[1.47] tracking-[-0.374px] text-[#333333] sm:text-[21px] lg:mx-0">
            上传品牌视频、年度奖项与企业荣誉。内容提交后进入审核流程，通过后同步到前台展厅。
          </p>

          <div className="mx-auto mt-10 grid max-w-[520px] grid-cols-1 gap-3 sm:grid-cols-2 lg:mx-0">
            <div className="rounded-[18px] border border-black/[0.08] bg-white px-5 py-5">
              <div className="text-[14px] font-semibold leading-[1.29] tracking-[-0.224px]">
                提交内容
              </div>
              <p className="mt-2 text-[14px] leading-[1.43] tracking-[-0.224px] text-[#7a7a7a]">
                视频、奖项、荣誉图片
              </p>
            </div>
            <div className="rounded-[18px] border border-black/[0.08] bg-white px-5 py-5">
              <div className="text-[14px] font-semibold leading-[1.29] tracking-[-0.224px]">
                审核发布
              </div>
              <p className="mt-2 text-[14px] leading-[1.43] tracking-[-0.224px] text-[#7a7a7a]">
                管理员确认后上屏
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-[18px] border border-black/[0.08] bg-white p-6 sm:p-8">
          <div className="mb-8">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#f5f5f7] text-[#1d1d1f]">
              <LockKeyhole className="h-5 w-5" />
            </div>
            <h2 className="mt-6 text-[34px] font-semibold leading-[1.18] tracking-[-0.374px]">
              账户登录
            </h2>
            <p className="mt-2 text-[17px] leading-[1.47] tracking-[-0.374px] text-[#7a7a7a]">
              使用已授权的管理员或担当账号。
            </p>
          </div>

          <LoginForm callbackUrl={safeCallbackUrl} initialError={error} />

          {showSeedCredentials ? (
            <div className="mt-6 rounded-[18px] bg-[#f5f5f7] px-5 py-4 text-[12px] leading-[1.5] tracking-[-0.12px] text-[#7a7a7a]">
              默认种子账号：
              <br />
              管理员：admin@honors.local / changeme123
              <br />
              担当：editor@honors.local / changeme123
            </div>
          ) : null}
        </div>
      </section>
    </main>
  )
}
