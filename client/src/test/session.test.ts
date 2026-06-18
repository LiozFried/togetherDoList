import { describe, expect, it, beforeEach } from 'vitest'
import { getNickname, saveNickname, clearSession } from '../lib/session'

describe('session', () => {
  beforeEach(() => {
    clearSession()
  })

  it('saves and reads nickname', () => {
    saveNickname('Alex')
    expect(getNickname()).toBe('Alex')
  })
})
