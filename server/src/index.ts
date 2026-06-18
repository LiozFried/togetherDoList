import { buildApp } from './app.js'
import { config } from './config.js'
import { checkDbConnection } from './db/pool.js'
import { initSocket } from './socket.js'

async function start() {
  const app = await buildApp()

  try {
    await checkDbConnection()
    app.log.info('Connected to PostgreSQL')
  } catch (error) {
    app.log.error(error, 'Failed to connect to PostgreSQL')
    app.log.error(
      'Start the database first: pnpm db:up (Docker) or see README.md for local PostgreSQL setup.',
    )
    process.exit(1)
  }

  await app.listen({ port: config.port, host: '0.0.0.0' })
  initSocket(app.server)
  app.log.info(`Server listening on http://localhost:${config.port}`)
}

start().catch((error) => {
  console.error(error)
  process.exit(1)
})
