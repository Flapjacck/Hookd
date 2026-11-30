import type { FastifyPluginAsync } from 'fastify'
import { errorSchema } from '../../lib/schemas.js'
import { trackPageSchema, trackSearchQuerySchema } from '../../lib/tracks.js'
import { searchTracks, sendTrackPage } from '../../lib/track-pages.js'

type SearchQuery = { q: string; limit?: number; before?: string }

const search: FastifyPluginAsync = async (fastify) => {
  fastify.get<{ Querystring: SearchQuery }>(
    '/api/search',
    {
      schema: {
        querystring: trackSearchQuerySchema,
        response: { 200: trackPageSchema, 400: errorSchema },
      },
    },
    async (request, reply) => {
      const q = request.query.q.trim()
      // The schema checks length before trimming, so spaces alone could pass.
      if (q.length < 2) return reply.code(400).send({ error: 'Bad Request' })
      return sendTrackPage(reply, () => searchTracks(fastify.db, q, {
        limit: request.query.limit ?? 20,
        before: request.query.before,
      }))
    }
  )
}

export default search
