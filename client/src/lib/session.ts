import type { UserSession } from '@together/types'

const SESSION_KEY = 'together-dolist-session'

export function getSession(): UserSession | null {
  const raw = localStorage.getItem(SESSION_KEY)
  if (!raw) return null

  try {
    return JSON.parse(raw) as UserSession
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
  const current = getSession() ?? { nickname: '' }
  saveSession({ ...current, nickname: nickname.trim() })
}
