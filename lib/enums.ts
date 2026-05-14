export const Role = {
  ADMIN: 'ADMIN',
  EDITOR: 'EDITOR',
} as const
export type Role = (typeof Role)[keyof typeof Role]

export const MediaKind = {
  VIDEO: 'VIDEO',
  IMAGE: 'IMAGE',
} as const
export type MediaKind = (typeof MediaKind)[keyof typeof MediaKind]

export const SubStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
} as const
export type SubStatus = (typeof SubStatus)[keyof typeof SubStatus]

export function isRole(v: unknown): v is Role {
  return v === 'ADMIN' || v === 'EDITOR'
}
