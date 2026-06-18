import 'dotenv/config'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import type { FastifyInstance } from 'fastify'
import { buildApp } from '../src/app.js'
import { pool } from '../src/db/pool.js'

const emitMock = vi.fn()

vi.mock('../src/socket.js', () => ({
  getIo: () => ({
    to: () => ({ emit: emitMock }),
  }),
  roomChannel: (roomId: string) => `room:${roomId}`,
}))

describe('API integration', () => {
  let app: FastifyInstance
  let roomId = ''
  let roomCode = ''
  let todoId = ''

  beforeAll(async () => {
    app = await buildApp()
    await app.ready()
  })

  afterAll(async () => {
    if (todoId && roomId) {
      await pool.query('DELETE FROM todo WHERE id = $1', [todoId])
    }
    if (roomId) {
      await pool.query('DELETE FROM room WHERE id = $1', [roomId])
    }
    await app.close()
  })

  it('returns health check', async () => {
    const response = await app.inject({ method: 'GET', url: '/api/health' })
    expect(response.statusCode).toBe(200)
    expect(response.json()).toEqual({ ok: true })
  })

  it('creates a room with a 6-character code', async () => {
    const response = await app.inject({ method: 'POST', url: '/api/room' })
    expect(response.statusCode).toBe(201)

    const body = response.json()
    roomId = body.room.id
    roomCode = body.room.code

    expect(roomCode).toHaveLength(6)
    expect(body.room.id).toBeTruthy()
  })

  it('joins a room by code and returns todos', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/room/join',
      payload: { code: roomCode },
    })

    expect(response.statusCode).toBe(200)
    const body = response.json()
    expect(body.room.id).toBe(roomId)
    expect(Array.isArray(body.todos)).toBe(true)
  })

  it('rejects an invalid room code', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/room/join',
      payload: { code: 'BAD' },
    })

    expect(response.statusCode).toBe(422)
    expect(response.json().error.code).toBe('INVALID_ROOM_CODE')
  })

  it('returns 404 for unknown room code', async () => {
    const response = await app.inject({
      method: 'POST',
      url: '/api/room/join',
      payload: { code: 'ZZZZZZ' },
    })

    expect(response.statusCode).toBe(404)
    expect(response.json().error.code).toBe('ROOM_NOT_FOUND')
  })

  it('creates a todo in a room', async () => {
    const response = await app.inject({
      method: 'POST',
      url: `/api/room/${roomId}/todo`,
      payload: { title: 'integration test todo', nickname: 'tester' },
    })

    expect(response.statusCode).toBe(201)
    const body = response.json()
    todoId = body.todo.id

    expect(body.todo.title).toBe('integration test todo')
    expect(body.todo.done).toBe(false)
    expect(body.todo.createdByNickname).toBe('tester')
    expect(emitMock).toHaveBeenCalled()
  })

  it('lists todos for a room', async () => {
    const response = await app.inject({
      method: 'GET',
      url: `/api/room/${roomId}/todo`,
    })

    expect(response.statusCode).toBe(200)
    const body = response.json()
    expect(body.todos.some((todo: { id: string }) => todo.id === todoId)).toBe(true)
  })

  it('toggles a todo done state', async () => {
    const response = await app.inject({
      method: 'PATCH',
      url: `/api/room/${roomId}/todo/${todoId}`,
      payload: { done: true },
    })

    expect(response.statusCode).toBe(200)
    expect(response.json().todo.done).toBe(true)
  })

  it('deletes a todo', async () => {
    const response = await app.inject({
      method: 'DELETE',
      url: `/api/room/${roomId}/todo/${todoId}`,
    })

    expect(response.statusCode).toBe(204)
    todoId = ''
  })
})
