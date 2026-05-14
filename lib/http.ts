import { NextResponse } from 'next/server'

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data }, init)
}

export function fail(status: number, message: string, extra?: Record<string, unknown>) {
  return NextResponse.json({ ok: false, error: { message, ...extra } }, { status })
}

export function unauthorized(message = 'Authentication required') {
  return fail(401, message)
}

export function forbidden(message = 'Insufficient permissions') {
  return fail(403, message)
}

export function badRequest(message = 'Bad request', extra?: Record<string, unknown>) {
  return fail(400, message, extra)
}

export function notFound(message = 'Not found') {
  return fail(404, message)
}
