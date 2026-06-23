import type { JoinedRoom, Room, UserSession } from '@together/types'

const SESSION_KEY = 'together-dolist-session'
const MAX_JOINED_ROOMS = 20

function isJoinedRoom(value: unknown): value is JoinedRoom {
  if (!value || typeof value !== 'object') return false

  const room = value as JoinedRoom
  return (
    typeof room.roomId === 'string'
    && typeof room.code === 'string'
    && (room.name === null || typeof room.name === 'string')
    && typeof room.joinedAt === 'string'
    && typeof room.lastVisitedAt === 'string'
  )
}

function normalizeSession(raw: unknown): UserSession | null {
  if (!raw || typeof raw !== 'object') return null

  const session = raw as Partial<UserSession>
  const nickname = typeof session.nickname === 'string' ? session.nickname : ''
  const joinedRooms = Array.isArray(session.joinedRooms)
    ? session.joinedRooms.filter(isJoinedRoom)
    : []

  return { nickname, joinedRooms }
}

export function getSession(): UserSession | null {
  const raw = localStorage.getItem(SESSION_KEY)
  if (!raw) return null

  try {
    return normalizeSession(JSON.parse(raw))
  } catch {
    return null
  }
}

export function saveSession(session: UserSession): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY)
}

export function getNickname(): string | null {
  return getSession()?.nickname ?? null
}

export function saveNickname(nickname: string): void {
  const current = getSession() ?? { nickname: '', joinedRooms: [] }
  saveSession({ ...current, nickname: nickname.trim() })
}

export function getJoinedRooms(): JoinedRoom[] {
  const rooms = getSession()?.joinedRooms ?? []
  return [...rooms].sort(
    (left, right) => new Date(right.lastVisitedAt).getTime() - new Date(left.lastVisitedAt).getTime(),
  )
}

export function rememberRoom(room: Room): void {
  const session = getSession() ?? { nickname: '', joinedRooms: [] }
  const now = new Date().toISOString()
  const existing = session.joinedRooms.find(
    (entry) => entry.roomId === room.id || entry.code === room.code,
  )

  let joinedRooms: JoinedRoom[]

  if (existing) {
    joinedRooms = session.joinedRooms.map((entry) => (
      entry.roomId === room.id || entry.code === room.code
        ? {
            ...entry,
            roomId: room.id,
            code: room.code,
            name: room.name,
            lastVisitedAt: now,
          }
        : entry
    ))
  } else {
    joinedRooms = [
      {
        roomId: room.id,
        code: room.code,
        name: room.name,
        joinedAt: now,
        lastVisitedAt: now,
      },
      ...session.joinedRooms,
    ]
  }

  if (joinedRooms.length > MAX_JOINED_ROOMS) {
    joinedRooms = [...joinedRooms]
      .sort(
        (left, right) => new Date(left.lastVisitedAt).getTime() - new Date(right.lastVisitedAt).getTime(),
      )
      .slice(joinedRooms.length - MAX_JOINED_ROOMS)
  }

  saveSession({ ...session, joinedRooms })
}

export function forgetRoom(roomId: string): void {
  const session = getSession()
  if (!session) return

  saveSession({
    ...session,
    joinedRooms: session.joinedRooms.filter((entry) => entry.roomId !== roomId),
  })
}

export function pruneMissingRoom(code: string): void {
  const session = getSession()
  if (!session) return

  const normalizedCode = code.trim().toUpperCase()
  saveSession({
    ...session,
    joinedRooms: session.joinedRooms.filter((entry) => entry.code !== normalizedCode),
  })
}
