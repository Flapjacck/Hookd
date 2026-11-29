import type { FastifyPluginAsync } from 'fastify'
import { errorSchema } from '../../lib/schemas.js'
import { getLikeStatus, likeResultSchema, likeStatusSchema, likeTrack, unlikeTrack } from '../../lib/likes.js'
import { trackIdParamsSchema } from '../../lib/tracks.js'

const trackLikes: FastifyPluginAsync = async (fastify) => {
  const common = { preHandler: fastify.authenticate, schema: { params: trackIdParamsSchema } }
  fastify.put<{ Params: { id: string } }>('/api/tracks/:id/like', { ...common, schema: { ...common.schema, response: { 200: likeResultSchema, 400: errorSchema, 401: errorSchema, 404: errorSchema } } }, async (req, reply) => {
    const result = await likeTrack(fastify.db, req.user.sub, req.params.id)
    return result ? reply.send(result) : reply.code(404).send({ error: 'Not Found' })
  })
  fastify.delete<{ Params: { id: string } }>('/api/tracks/:id/like', { ...common, schema: { ...common.schema, response: { 200: likeResultSchema, 400: errorSchema, 401: errorSchema, 404: errorSchema } } }, async (req, reply) => {
    const result = await unlikeTrack(fastify.db, req.user.sub, req.params.id)
    return result ? reply.send(result) : reply.code(404).send({ error: 'Not Found' })
  })
  fastify.get<{ Params: { id: string } }>('/api/tracks/:id/like', { ...common, schema: { ...common.schema, response: { 200: likeStatusSchema, 400: errorSchema, 401: errorSchema, 404: errorSchema } } }, async (req, reply) => {
    const liked = await getLikeStatus(fastify.db, req.user.sub, req.params.id)
    return liked === null ? reply.code(404).send({ error: 'Not Found' }) : reply.send({ liked })
  })
}
export default trackLikes
