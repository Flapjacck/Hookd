import type { FastifyPluginAsync } from 'fastify'
import { errorSchema } from '../../lib/schemas.js'
import { trackPageQuerySchema, trackPageSchema } from '../../lib/tracks.js'
import { listRecentTracks, sendTrackPage } from '../../lib/track-pages.js'

type TrackPageQuery = { limit?: number; before?: string }

const listTracks: FastifyPluginAsync = async (fastify) => {
  fastify.get<{ Querystring: TrackPageQuery }>(
    '/api/tracks',
    {
      schema: {
        querystring: trackPageQuerySchema,
        response: { 200: trackPageSchema, 400: errorSchema },
      },
    },
    async (request, reply) => {
      return sendTrackPage(reply, () => listRecentTracks(fastify.db, { limit: request.query.limit ?? 20, before: request.query.before }))
    }
  )
}

export default listTracks
