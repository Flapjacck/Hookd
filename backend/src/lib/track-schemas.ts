export const trackSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    title: { type: 'string' },
    description: { type: 'string' },
    contentType: { type: 'string' },
    sizeBytes: { type: 'number' },
    playCount: { type: 'number' },
    likeCount: { type: 'number' },
    createdAt: { type: 'string', format: 'date-time' },
    updatedAt: { type: 'string', format: 'date-time' },
    owner: {
      type: 'object',
      additionalProperties: false,
      properties: {
        id: { type: 'string' },
        displayName: { type: 'string' },
      },
    },
  },
} as const

export const trackPageSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    tracks: { type: 'array', items: trackSchema },
    nextBefore: { anyOf: [{ type: 'string' }, { type: 'null' }] },
  },
} as const

export const trackPageQuerySchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    limit: { type: 'integer', minimum: 1, maximum: 50, default: 20 },
    before: { type: 'string', format: 'uuid' },
  },
} as const

export const trackSearchQuerySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['q'],
  properties: {
    ...trackPageQuerySchema.properties,
    q: { type: 'string', minLength: 2, maxLength: 100 },
  },
} as const

export const trackIdParamsSchema = {
  type: 'object',
  required: ['id'],
  additionalProperties: false,
  properties: { id: { type: 'string', format: 'uuid' } },
} as const

export const TITLE_MAX = 100
export const DESCRIPTION_MAX = 2000
