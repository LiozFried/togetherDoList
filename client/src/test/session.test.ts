import { describe, expect, it, beforeEach } from 'vitest'
import type { Room } from '@together/types'
import {
  clearSession,
  forgetRoom,
  getJoinedRooms,
  getNickname,
  getSession,
  pruneMissingRoom,
  rememberRoom,
  saveNickname,
  saveSession,
} from '../lib/session'

function makeRoom(id: string, code: string, name: string | null = null): Room {
  return {
    id,
    code,
    name,
    createdAt: '2026-06-18T10:00:00.000Z',
  }
}

describe('session', () => {
  beforeEach(() => {
    clearSession()
  })

  it('saves and reads nickname', () => {
    saveNickname('Alex')
    expect(getNickname()).toBe('Alex')
  })

  it('preserves joined rooms when nickname changes', () => {
    rememberRoom(makeRoom('room-1', 'ABC123'))
    saveNickname('Alex')
    saveNickname('Jordan')

    expect(getJoinedRooms()).toHaveLength(1)
    expect(getJoinedRooms()[0]?.code).toBe('ABC123')
  })

  it('remembers a joined room', () => {
    rememberRoom(makeRoom('room-1', 'ABC123', 'Groceries'))

    expect(getJoinedRooms()).toEqual([
      {
        roomId: 'room-1',
        code: 'ABC123',
        name: 'Groceries',
        joinedAt: expect.any(String),
        lastVisitedAt: expect.any(String),
      },
    ])
  })

  it('updates an existing room instead of duplicating it', () => {
    rememberRoom(makeRoom('room-1', 'ABC123', null))
    rememberRoom(makeRoom('room-1', 'ABC123', 'Weekend'))

    expect(getJoinedRooms()).toHaveLength(1)
    expect(getJoinedRooms()[0]?.name).toBe('Weekend')
  })

  it('sorts joined rooms by most recently visited', () => {
    rememberRoom(makeRoom('room-1', 'OLD111'))
    rememberRoom(makeRoom('room-2', 'NEW222'))

    const session = getSession()
    if (!session) throw new Error('Expected session')

    saveSession({
      ...session,
      joinedRooms: session.joinedRooms.map((entry) => (
        entry.code === 'OLD111'
          ? { ...entry, lastVisitedAt: '2026-06-18T12:00:00.000Z' }
          : { ...entry, lastVisitedAt: '2026-06-18T10:00:00.000Z' }
      )),
    })

    expect(getJoinedRooms().map((entry) => entry.code)).toEqual(['OLD111', 'NEW222'])
  })

  it('forgets a room by id', () => {
    rememberRoom(makeRoom('room-1', 'ABC123'))
    rememberRoom(makeRoom('room-2', 'DEF456'))

    forgetRoom('room-1')

    expect(getJoinedRooms().map((entry) => entry.code)).toEqual(['DEF456'])
  })

  it('prunes a missing room by code', () => {
    rememberRoom(makeRoom('room-1', 'ABC123'))
    rememberRoom(makeRoom('room-2', 'DEF456'))

    pruneMissingRoom('abc123')

    expect(getJoinedRooms().map((entry) => entry.code)).toEqual(['DEF456'])
  })

  it('keeps only the 20 most recently visited rooms', () => {
    for (let index = 0; index < 21; index += 1) {
      const code = `R${String(index).padStart(5, '0')}`
      rememberRoom(makeRoom(`room-${index}`, code))

      const session = getSession()
      if (!session) throw new Error('Expected session')

      saveSession({
        ...session,
        joinedRooms: session.joinedRooms.map((entry) => (
          entry.code === code
            ? { ...entry, lastVisitedAt: `2026-06-18T${String(index).padStart(2, '0')}:00:00.000Z` }
            : entry
        )),
      })
    }

    const rooms = getJoinedRooms()
    expect(rooms).toHaveLength(20)
    expect(rooms.some((entry) => entry.code === 'R00000')).toBe(false)
    expect(rooms[0]?.code).toBe('R00020')
  })

  it('migrates legacy sessions without joinedRooms', () => {
    localStorage.setItem('together-dolist-session', JSON.stringify({
      nickname: 'Alex',
      roomCode: 'LEGACY',
    }))

    expect(getSession()).toEqual({
      nickname: 'Alex',
      joinedRooms: [],
    })
    expect(getJoinedRooms()).toEqual([])
  })
})
