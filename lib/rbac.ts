import { auth } from '@/lib/auth'
import type { Role } from '@/lib/enums'

export class AuthError extends Error {
  constructor(
    public readonly status: 401 | 403,
    message: string,
  ) {
    super(message)
    this.name = 'AuthError'
  }
}

export interface SessionUser {
  id: number
  email: string
  displayName: string | null
  role: Role
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth()
  return (session?.user as SessionUser | undefined) ?? null
}

export async function requireSession(): Promise<SessionUser> {
  const user = await getSessionUser()
  if (!user) throw new AuthError(401, 'Authentication required')
  return user
}

export async function requireRole(...roles: Role[]): Promise<SessionUser> {
  const user = await requireSession()
  if (!roles.includes(user.role)) throw new AuthError(403, 'Insufficient permissions')
  return user
}
