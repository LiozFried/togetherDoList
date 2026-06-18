const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const CODE_LENGTH = 6

export function generateRoomCode(): string {
  let code = ''
  for (let i = 0; i < CODE_LENGTH; i++) {
    const index = Math.floor(Math.random() * CODE_CHARS.length)
    code += CODE_CHARS[index]
  }
  return code
}

export function isValidRoomCode(code: string): boolean {
  if (code.length !== CODE_LENGTH) return false
  return [...code.toUpperCase()].every((char) => CODE_CHARS.includes(char))
}

export function normalizeRoomCode(code: string): string {
  return code.trim().toUpperCase()
}
