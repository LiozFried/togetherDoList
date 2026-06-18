import 'dotenv/config'

export const config = {
  port: Number(process.env.PORT ?? 3001),
  databaseUrl: process.env.DATABASE_URL ?? 'postgresql://together:together@localhost:5432/together_dolist',
  clientOrigin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173',
}
