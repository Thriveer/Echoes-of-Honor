import { auth, signOut } from '@/lib/auth'
import { Button } from '@/components/ui/button'
import { LogOut, LayoutDashboard, Upload, ShieldCheck, History, Film, Sparkles } from 'lucide-react'
import type { Role } from '@/lib/enums'
import type { CSSProperties } from 'react'

const lightTheme = {
  '--background': '240 20% 96%',
  '--foreground': '240 3% 12%',
  '--card': '0 0% 100%',
  '--card-foreground': '240 3% 12%',
  '--popover': '0 0% 100%',
  '--popover-foreground': '240 3% 12%',
  '--primary': '211 100% 40%',
  '--primary-foreground': '0 0% 100%',
  '--secondary': '240 11% 93%',
  '--secondary-foreground': '240 3% 12%',
  '--muted': '240 11% 93%',
  '--muted-foreground': '240 3% 45%',
  '--accent': '240 11% 93%',
  '--accent-foreground': '240 3% 12%',
  '--border': '240 6% 88%',
  '--input': '240 6% 88%',
  '--ring': '211 100% 45%',
} as CSSProperties

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session?.user) return children
  const role = session.user.role as Role

  return (
    <div style={lightTheme} className="min-h-screen bg-[#f5f5f7] text-[#1d1d1f]">
      <div className="flex h-11 items-center justify-center bg-black text-[12px] tracking-[-0.12px] text-white/85">
        <div className="flex w-full max-w-[1400px] items-center justify-between px-6">
          <span>Echoes of Honor</span>
          <span>Control Center</span>
        </div>
      </div>

      <div className="mx-auto flex max-w-[1400px] gap-6 px-6 py-6">
        <aside className="sticky top-6 flex h-[calc(100vh-4rem)] w-60 shrink-0 flex-col gap-2 rounded-[18px] border border-black/[0.08] bg-white p-4">
          <div className="px-3 pb-3 pt-1">
            <div className="text-[11px] uppercase tracking-[0.24em] text-[#6e6e73]">
              Echoes of Honor
            </div>
            <div className="mt-1 text-[21px] font-semibold tracking-[-0.374px] text-[#1d1d1f]">
              控制台
            </div>
          </div>
          <NavLink href="/admin" icon={<LayoutDashboard className="h-4 w-4" />}>
            概览
          </NavLink>
          <NavLink href="/admin/editor/brand-videos" icon={<Film className="h-4 w-4" />}>
            上传视频
          </NavLink>
          <NavLink href="/admin/editor/awards" icon={<Sparkles className="h-4 w-4" />}>
            上传荣誉
          </NavLink>
          <NavLink href="/admin/editor/showcase" icon={<Upload className="h-4 w-4" />}>
            上传奖项
          </NavLink>
          <NavLink
            href="/admin/review"
            icon={<ShieldCheck className="h-4 w-4" />}
            disabled={role !== 'ADMIN'}
          >
            审核队列
          </NavLink>
          <NavLink
            href="/admin/audit"
            icon={<History className="h-4 w-4" />}
            disabled={role !== 'ADMIN'}
          >
            操作日志
          </NavLink>
          <div className="mt-auto border-t border-black/[0.08] px-2 pt-3">
            <div className="text-xs text-[#6e6e73]">
              {session.user.displayName ?? session.user.email}
            </div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-[#6e6e73]">{role}</div>
            <form
              action={async () => {
                'use server'
                await signOut({ redirectTo: '/admin/login' })
              }}
            >
              <Button
                type="submit"
                variant="ghost"
                size="sm"
                className="mt-2 w-full justify-start rounded-full text-[#1d1d1f] hover:bg-black/[0.04]"
              >
                <LogOut className="mr-2 h-4 w-4" /> 退出登录
              </Button>
            </form>
          </div>
        </aside>
        <main className="min-w-0 flex-1 pb-10">{children}</main>
      </div>
    </div>
  )
}

function NavLink({
  href,
  icon,
  children,
  disabled,
}: {
  href: string
  icon: React.ReactNode
  children: React.ReactNode
  disabled?: boolean
}) {
  if (disabled) {
    return (
      <span className="flex items-center gap-2 rounded-full px-3 py-2 text-sm text-[#6e6e73] opacity-40">
        {icon}
        {children}
      </span>
    )
  }
  return (
    <a
      href={href}
      className="flex items-center gap-2 rounded-full px-3 py-2 text-sm text-[#1d1d1f] transition-colors hover:bg-black/[0.04]"
    >
      {icon}
      {children}
    </a>
  )
}
