import { randomUUID } from 'node:crypto'
import type { Room } from '@together/types'
import { pool } from './pool.js'
import { mapRoomRow } from './mappers.js'
import { generateRoomCode } from '../utils/room-code.js'

export async function createRoom(name?: string | null): Promise<Room> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const id = randomUUID()
    const code = generateRoomCode()

    try {
      const result = await pool.query(
        `INSERT INTO room (id, code, name)
         VALUES ($1, $2, $3)
         RETURNING id, code, name, created_at`,
        [id, code, name ?? null],
      )
      return mapRoomRow(result.rows[0])
    } catch (err) {
      const pgErr = err as { code?: string }
      if (pgErr.code === '23505') continue
      throw err
    }
  }

  throw new Error('Failed to generate unique room code')
}

export async function findRoomByCode(code: string): Promise<Room | null> {
  const result = await pool.query(
    `SELECT id, code, name, created_at
     FROM room
     WHERE code = $1`,
    [code],
  )

  if (result.rowCount === 0) return null
  return mapRoomRow(result.rows[0])
}

export async function findRoomById(id: string): Promise<Room | null> {
  const result = await pool.query(
    `SELECT id, code, name, created_at
     FROM room
     WHERE id = $1`,
    [id],
  )

  if (result.rowCount === 0) return null
  return mapRoomRow(result.rows[0])
}
