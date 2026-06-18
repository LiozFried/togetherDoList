import type { FastifyReply, FastifyRequest } from 'fastify'
import { randomUUID } from 'node:crypto'
import type { ApiErrorBody } from '@together/types'

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public code: string,
    message: string,
    public details?: unknown,
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export function sendError(
  reply: FastifyReply,
  request: FastifyRequest,
  statusCode: number,
  code: string,
  message: string,
  details?: unknown,
): void {
  const requestId = (request.id as string) ?? randomUUID()
  const body: ApiErrorBody = {
    error: {
      code,
      message,
      ...(details !== undefined ? { details } : {}),
    },
    requestId,
  }

  reply.status(statusCode).send(body)
}

export function handleRouteError(
  error: unknown,
  request: FastifyRequest,
  reply: FastifyReply,
): void {
  if (error instanceof AppError) {
    sendError(reply, request, error.statusCode, error.code, error.message, error.details)
    return
  }

  request.log.error(error)
  sendError(reply, request, 500, 'INTERNAL_ERROR', 'Something went wrong. Please try again.')
}
