import type { FastifyPluginAsync } from 'fastify'
import { errorSchema } from '../../lib/schemas.js'
import { followResultSchema, followStatusSchema, followUser, isFollowing, unfollowUser } from '../../lib/follows.js'
import { userIdParamsSchema } from '../../lib/users.js'

const followRoutes: FastifyPluginAsync = async (fastify) => {
  const common = { preHandler: fastify.authenticate, schema: { params: userIdParamsSchema } }
  fastify.put<{ Params: { id: string } }>('/api/users/:id/follow', { ...common, schema: { ...common.schema, response: { 200: followResultSchema, 400: errorSchema, 401: errorSchema, 404: errorSchema } } }, async (request, reply) => {
    if (request.params.id === request.user.sub) return reply.code(400).send({ error: 'Cannot follow yourself' })
    const result = await followUser(fastify.db, request.user.sub, request.params.id)
    return result ? reply.send(result) : reply.code(404).send({ error: 'Not Found' })
  })
  fastify.delete<{ Params: { id: string } }>('/api/users/:id/follow', { ...common, schema: { ...common.schema, response: { 200: followResultSchema, 400: errorSchema, 401: errorSchema, 404: errorSchema } } }, async (request, reply) => {
    const result = await unfollowUser(fastify.db, request.user.sub, request.params.id)
    return result ? reply.send(result) : reply.code(404).send({ error: 'Not Found' })
  })
  fastify.get<{ Params: { id: string } }>('/api/users/:id/follow', { ...common, schema: { ...common.schema, response: { 200: followStatusSchema, 400: errorSchema, 401: errorSchema, 404: errorSchema } } }, async (request, reply) => {
    const following = await isFollowing(fastify.db, request.user.sub, request.params.id)
    return following === null ? reply.code(404).send({ error: 'Not Found' }) : reply.send({ following })
  })
}

export default followRoutes
