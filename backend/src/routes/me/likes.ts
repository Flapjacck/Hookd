import type { FastifyPluginAsync } from 'fastify'
import { errorSchema } from '../../lib/schemas.js'
import { listLikedTracks } from '../../lib/likes.js'
import { toTrackJson, trackPageQuerySchema, trackPageSchema, UnknownCursorError } from '../../lib/tracks.js'

type Query = { limit?: number; before?: string }
const likedTracks: FastifyPluginAsync = async (fastify) => {
  fastify.get<{ Querystring: Query }>('/api/me/likes', {
    preHandler: fastify.authenticate,
    schema: { querystring: trackPageQuerySchema, response: { 200: trackPageSchema, 400: errorSchema, 401: errorSchema } },
  }, async (request, reply) => {
    try {
      const page = await listLikedTracks(fastify.db, request.user.sub, { limit: request.query.limit ?? 20, before: request.query.before })
      return reply.send({ tracks: page.rows.map(toTrackJson), nextBefore: page.nextBefore })
    } catch (err) {
      if (err instanceof UnknownCursorError) return reply.code(400).send({ error: 'Bad Request' })
      throw err
    }
  })
}
export default likedTracks
