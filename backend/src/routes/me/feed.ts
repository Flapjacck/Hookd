import type { FastifyPluginAsync } from 'fastify'
import { errorSchema } from '../../lib/schemas.js'
import {
  trackPageQuerySchema,
  trackPageSchema,
} from '../../lib/tracks.js'
import { listFollowingFeed, sendTrackPage } from '../../lib/track-pages.js'

type Query = { limit?: number; before?: string }

const followingFeed: FastifyPluginAsync = async (fastify) => {
  fastify.get<{ Querystring: Query }>(
    '/api/me/feed',
    {
      preHandler: fastify.authenticate,
      schema: {
        querystring: trackPageQuerySchema,
        response: { 200: trackPageSchema, 400: errorSchema, 401: errorSchema },
      },
    },
    async (request, reply) =>
      sendTrackPage(reply, () =>
        listFollowingFeed(fastify.db, request.user.sub, {
          limit: request.query.limit ?? 20,
          before: request.query.before,
        })
      )
  )
}

export default followingFeed
