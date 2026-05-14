import type { NextAuthConfig } from 'next-auth'

const authConfig = {
  session: { strategy: 'jwt' },
  pages: { signIn: '/admin/login' },
  providers: [],
  callbacks: {
    authorized({ auth: session, request }) {
      const { pathname } = request.nextUrl
      if (pathname.startsWith('/admin')) {
        if (pathname === '/admin/login') return true
        return !!session
      }
      return true
    },
  },
} satisfies NextAuthConfig

export default authConfig
