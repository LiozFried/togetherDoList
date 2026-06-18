import { describe, expect, it } from 'vitest'
import { generateRoomCode, isValidRoomCode, normalizeRoomCode } from '../src/utils/room-code.js'

describe('room code utils', () => {
  it('generates a 6-character code', () => {
    const code = generateRoomCode()
    expect(code).toHaveLength(6)
    expect(isValidRoomCode(code)).toBe(true)
  })

  it('validates room codes', () => {
    expect(isValidRoomCode('ABC234')).toBe(true)
    expect(isValidRoomCode('abc')).toBe(false)
    expect(isValidRoomCode('ABC230')).toBe(false)
  })

  it('normalizes room codes to uppercase', () => {
    expect(normalizeRoomCode(' ab3k9p ')).toBe('AB3K9P')
  })
})
