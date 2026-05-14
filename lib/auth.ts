import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import authConfig from '@/auth.config'
import { prisma } from '@/lib/prisma'
import type { Role } from '@/lib/enums'

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw)
        if (!parsed.success) return null
        const { email, password } = parsed.data
        const user = await prisma.user.findUnique({ where: { email } })
        if (!user) return null
        const ok = await bcrypt.compare(password, user.passwordHash)
        if (!ok) return null
        return {
          id: String(user.id),
          email: user.email,
          displayName: user.displayName,
          role: user.role as Role,
        }
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user }) {
      const t = token as Record<string, unknown>
      if (user) {
        t.uid = Number(user.id)
        t.role = (user as unknown as { role?: Role }).role ?? 'EDITOR'
        t.displayName = (user as unknown as { displayName?: string | null }).displayName ?? null
      }
      return token
    },
    async session({ session, token }) {
      const t = token as Record<string, unknown>
      const uid = typeof t.uid === 'number' ? t.uid : undefined
      const role: Role = (t.role as Role | undefined) ?? 'EDITOR'
      const displayName: string | null = (t.displayName as string | null | undefined) ?? null
      if (uid) {
        ;(session as { user: unknown }).user = {
          ...session.user,
          id: uid,
          email: session.user?.email ?? '',
          role,
          displayName,
        }
      }
      return session
    },
    authorized({ auth: session, request }) {
      const { pathname } = request.nextUrl
      if (pathname.startsWith('/admin')) {
        if (pathname === '/admin/login') return true
        return !!session
      }
      return true
    },
  },
})
