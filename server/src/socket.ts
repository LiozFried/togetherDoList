import type { FastifyInstance } from 'fastify'
import type { ServerToClientEvents, ClientToServerEvents } from '@together/types'
import type { Server as HttpServer } from 'node:http'
import { Server } from 'socket.io'
import { config } from './config.js'

export type AppSocketServer = Server<ClientToServerEvents, ServerToClientEvents>

let io: AppSocketServer | null = null

export function initSocket(httpServer: HttpServer): AppSocketServer {
  io = new Server<ClientToServerEvents, ServerToClientEvents>(httpServer, {
    cors: {
      origin: config.clientOrigin,
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    },
  })

  io.on('connection', (socket) => {
    socket.on('room:join', (roomId) => {
      socket.join(roomChannel(roomId))
    })
  })

  return io
}

export function getIo(): AppSocketServer {
  if (!io) throw new Error('Socket.io not initialized')
  return io
}

export function roomChannel(roomId: string): string {
  return `room:${roomId}`
}

export async function registerSocketPlugin(_app: FastifyInstance): Promise<void> {
  // Socket.io attaches to the underlying HTTP server in index.ts
}
