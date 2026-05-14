import { z } from 'zod'

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().min(1).default('file:./data/honors-galaxy.db'),
  AUTH_SECRET: z.string().min(16, 'AUTH_SECRET must be at least 16 chars'),
  AUTH_URL: z.string().url().optional(),
  UPLOAD_ROOT: z.string().default('./public/uploads'),
  SEED_ADMIN_EMAIL: z.string().email().default('admin@honors.local'),
  SEED_ADMIN_PASSWORD: z.string().min(8).default('changeme123'),
  SEED_EDITOR_EMAIL: z.string().email().default('editor@honors.local'),
  SEED_EDITOR_PASSWORD: z.string().min(8).default('changeme123'),
})

const parsed = schema.safeParse(process.env)

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors)
  throw new Error('Invalid environment variables')
}

export const env = parsed.data
