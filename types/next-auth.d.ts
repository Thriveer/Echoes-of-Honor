import type { DefaultSession } from 'next-auth'
import type { Role } from '@/lib/enums'

declare module 'next-auth' {
  interface Session {
    user: {
      id: number
      email: string
      displayName: string | null
      role: Role
    } & DefaultSession['user']
  }

  interface User {
    displayName?: string | null
    role?: Role
  }
}

declare module '@auth/core/jwt' {
  interface JWT {
    uid?: number
    role?: Role
    displayName?: string | null
  }
}

export {}
