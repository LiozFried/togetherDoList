import { randomUUID } from 'node:crypto'
import type { Todo } from '@together/types'
import { pool } from './pool.js'
import { mapTodoRow } from './mappers.js'

export async function listTodosByRoomId(roomId: string): Promise<Todo[]> {
  const result = await pool.query(
    `SELECT id, room_id, title, done, created_at, updated_at, created_by_nickname
     FROM todo
     WHERE room_id = $1
     ORDER BY created_at ASC`,
    [roomId],
  )

  return result.rows.map(mapTodoRow)
}

export async function createTodo(
  roomId: string,
  title: string,
  nickname: string,
): Promise<Todo> {
  const id = randomUUID()
  const result = await pool.query(
    `INSERT INTO todo (id, room_id, title, created_by_nickname)
     VALUES ($1, $2, $3, $4)
     RETURNING id, room_id, title, done, created_at, updated_at, created_by_nickname`,
    [id, roomId, title.trim(), nickname.trim()],
  )

  return mapTodoRow(result.rows[0])
}

export async function updateTodo(
  roomId: string,
  todoId: string,
  updates: { title?: string, done?: boolean },
): Promise<Todo | null> {
  const fields: string[] = []
  const values: unknown[] = []
  let index = 1

  if (updates.title !== undefined) {
    fields.push(`title = $${index++}`)
    values.push(updates.title.trim())
  }

  if (updates.done !== undefined) {
    fields.push(`done = $${index++}`)
    values.push(updates.done)
  }

  if (fields.length === 0) return findTodoById(roomId, todoId)

  fields.push('updated_at = now()')
  values.push(todoId, roomId)

  const result = await pool.query(
    `UPDATE todo
     SET ${fields.join(', ')}
     WHERE id = $${index++} AND room_id = $${index}
     RETURNING id, room_id, title, done, created_at, updated_at, created_by_nickname`,
    values,
  )

  if (result.rowCount === 0) return null
  return mapTodoRow(result.rows[0])
}

export async function deleteTodo(roomId: string, todoId: string): Promise<boolean> {
  const result = await pool.query(
    `DELETE FROM todo
     WHERE id = $1 AND room_id = $2`,
    [todoId, roomId],
  )

  return (result.rowCount ?? 0) > 0
}

export async function findTodoById(roomId: string, todoId: string): Promise<Todo | null> {
  const result = await pool.query(
    `SELECT id, room_id, title, done, created_at, updated_at, created_by_nickname
     FROM todo
     WHERE id = $1 AND room_id = $2`,
    [todoId, roomId],
  )

  if (result.rowCount === 0) return null
  return mapTodoRow(result.rows[0])
}
