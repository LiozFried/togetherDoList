import type { Room, Todo } from '@together/types'

type RoomRow = {
  id: string
  code: string
  name: string | null
  created_at: Date
}

type TodoRow = {
  id: string
  room_id: string
  title: string
  done: boolean
  created_at: Date
  updated_at: Date
  created_by_nickname: string
}

export function mapRoomRow(row: RoomRow): Room {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    createdAt: row.created_at.toISOString(),
  }
}

export function mapTodoRow(row: TodoRow): Todo {
  return {
    id: row.id,
    roomId: row.room_id,
    title: row.title,
    done: row.done,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    createdByNickname: row.created_by_nickname,
  }
}
