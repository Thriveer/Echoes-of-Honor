import { AuthError } from '@/lib/rbac'
import { fail } from '@/lib/http'
import { logger } from '@/lib/logger'
import { ZodError } from 'zod'

type Handler<T extends unknown[]> = (...args: T) => Promise<Response>

export function withErrors<T extends unknown[]>(fn: Handler<T>): Handler<T> {
  return async (...args: T) => {
    try {
      return await fn(...args)
    } catch (err) {
      if (err instanceof AuthError) return fail(err.status, err.message)
      if (err instanceof ZodError) {
        return fail(400, 'Validation failed', { issues: err.issues })
      }
      logger.error({ err }, 'API handler error')
      return fail(500, 'Internal server error')
    }
  }
}
