import pino from 'pino'

export const logger = pino({
  level: process.env.LOG_LEVEL ?? (process.env.NODE_ENV === 'production' ? 'info' : 'debug'),
  base: { app: 'honors-galaxy' },
  redact: {
    paths: ['req.headers.authorization', '*.password', '*.passwordHash'],
    censor: '[REDACTED]',
  },
})
