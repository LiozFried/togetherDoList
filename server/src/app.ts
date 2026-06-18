import Fastify from 'fastify'
import cors from '@fastify/cors'
import { config } from './config.js'
import { roomRoutes } from './routes/room.route.js'

export async function buildApp() {
  const app = Fastify({
    logger: true,
    genReqId: () => crypto.randomUUID(),
  })

  await app.register(cors, {
    origin: config.clientOrigin,
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  })

  app.get('/api/health', async () => ({ ok: true }))

  await app.register(roomRoutes)

  return app
}
