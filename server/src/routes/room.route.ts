import type { FastifyInstance } from 'fastify'
import type {
  CreateRoomResponse,
  CreateTodoRequest,
  JoinRoomRequest,
  JoinRoomResponse,
  UpdateTodoRequest,
} from '@together/types'
import { AppError, handleRouteError } from '../errors.js'
import * as roomRepo from '../db/room.repo.js'
import * as todoRepo from '../db/todo.repo.js'
import { isValidRoomCode, normalizeRoomCode } from '../utils/room-code.js'
import { getIo, roomChannel } from '../socket.js'

export async function roomRoutes(app: FastifyInstance): Promise<void> {
  app.post('/api/room', async (request, reply) => {
    try {
      const room = await roomRepo.createRoom()
      const body: CreateRoomResponse = { room }
      return reply.status(201).send(body)
    } catch (error) {
      handleRouteError(error, request, reply)
    }
  })

  app.post<{ Body: JoinRoomRequest }>('/api/room/join', async (request, reply) => {
    try {
      const code = normalizeRoomCode(request.body?.code ?? '')

      if (!isValidRoomCode(code)) {
        throw new AppError(422, 'INVALID_ROOM_CODE', 'Room code must be 6 characters.')
      }

      const room = await roomRepo.findRoomByCode(code)
      if (!room) {
        throw new AppError(404, 'ROOM_NOT_FOUND', 'No room found with that code.')
      }

      const todos = await todoRepo.listTodosByRoomId(room.id)
      const body: JoinRoomResponse = { room, todos }
      return reply.send(body)
    } catch (error) {
      handleRouteError(error, request, reply)
    }
  })

  app.get<{ Params: { id: string } }>('/api/room/:id/todo', async (request, reply) => {
    try {
      const room = await roomRepo.findRoomById(request.params.id)
      if (!room) {
        throw new AppError(404, 'ROOM_NOT_FOUND', 'Room not found.')
      }

      const todos = await todoRepo.listTodosByRoomId(room.id)
      return reply.send({ todos })
    } catch (error) {
      handleRouteError(error, request, reply)
    }
  })

  app.post<{ Params: { id: string }, Body: CreateTodoRequest }>(
    '/api/room/:id/todo',
    async (request, reply) => {
      try {
        const room = await roomRepo.findRoomById(request.params.id)
        if (!room) {
          throw new AppError(404, 'ROOM_NOT_FOUND', 'Room not found.')
        }

        const title = request.body?.title?.trim() ?? ''
        const nickname = request.body?.nickname?.trim() ?? ''

        if (!title) {
          throw new AppError(422, 'VALIDATION_ERROR', 'Todo title is required.')
        }

        if (!nickname) {
          throw new AppError(422, 'VALIDATION_ERROR', 'Nickname is required.')
        }

        const todo = await todoRepo.createTodo(room.id, title, nickname)
        getIo().to(roomChannel(room.id)).emit('todo:created', { todo })

        return reply.status(201).send({ todo })
      } catch (error) {
        handleRouteError(error, request, reply)
      }
    },
  )

  app.patch<{ Params: { id: string, todoId: string }, Body: UpdateTodoRequest }>(
    '/api/room/:id/todo/:todoId',
    async (request, reply) => {
      try {
        const room = await roomRepo.findRoomById(request.params.id)
        if (!room) {
          throw new AppError(404, 'ROOM_NOT_FOUND', 'Room not found.')
        }

        const title = request.body?.title
        const done = request.body?.done

        if (title !== undefined && !title.trim()) {
          throw new AppError(422, 'VALIDATION_ERROR', 'Todo title cannot be empty.')
        }

        if (title === undefined && done === undefined) {
          throw new AppError(422, 'VALIDATION_ERROR', 'No updates provided.')
        }

        const todo = await todoRepo.updateTodo(room.id, request.params.todoId, {
          title: title?.trim(),
          done,
        })

        if (!todo) {
          throw new AppError(404, 'TODO_NOT_FOUND', 'Todo not found.')
        }

        getIo().to(roomChannel(room.id)).emit('todo:updated', { todo })
        return reply.send({ todo })
      } catch (error) {
        handleRouteError(error, request, reply)
      }
    },
  )

  app.delete<{ Params: { id: string, todoId: string } }>(
    '/api/room/:id/todo/:todoId',
    async (request, reply) => {
      try {
        const room = await roomRepo.findRoomById(request.params.id)
        if (!room) {
          throw new AppError(404, 'ROOM_NOT_FOUND', 'Room not found.')
        }

        const deleted = await todoRepo.deleteTodo(room.id, request.params.todoId)
        if (!deleted) {
          throw new AppError(404, 'TODO_NOT_FOUND', 'Todo not found.')
        }

        getIo().to(roomChannel(room.id)).emit('todo:deleted', {
          todoId: request.params.todoId,
          roomId: room.id,
        })

        return reply.status(204).send()
      } catch (error) {
        handleRouteError(error, request, reply)
      }
    },
  )
}
