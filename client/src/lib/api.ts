import type {
  ApiErrorBody,
  CreateRoomResponse,
  CreateTodoRequest,
  JoinRoomRequest,
  JoinRoomResponse,
  Room,
  Todo,
  UpdateTodoRequest,
} from '@together/types'

async function parseJson<T>(response: Response): Promise<T> {
  return response.json() as Promise<T>
}

export class ApiRequestError extends Error {
  readonly code: string
  readonly status: number

  constructor(message: string, code: string, status: number) {
    super(message)
    this.name = 'ApiRequestError'
    this.code = code
    this.status = status
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await parseJson<ApiErrorBody>(response)
    throw new ApiRequestError(body.error.message, body.error.code, response.status)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return parseJson<T>(response)
}

export async function createRoom(): Promise<Room> {
  const response = await fetch('/api/room', { method: 'POST' })
  const body = await handleResponse<CreateRoomResponse>(response)
  return body.room
}

export async function joinRoom(code: string): Promise<JoinRoomResponse> {
  const payload: JoinRoomRequest = { code }
  const response = await fetch('/api/room/join', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handleResponse<JoinRoomResponse>(response)
}

export async function listTodos(roomId: string): Promise<Todo[]> {
  const response = await fetch(`/api/room/${roomId}/todo`)
  const body = await handleResponse<{ todos: Todo[] }>(response)
  return body.todos
}

export async function createTodo(
  roomId: string,
  data: CreateTodoRequest,
): Promise<Todo> {
  const response = await fetch(`/api/room/${roomId}/todo`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  const body = await handleResponse<{ todo: Todo }>(response)
  return body.todo
}

export async function updateTodo(
  roomId: string,
  todoId: string,
  data: UpdateTodoRequest,
): Promise<Todo> {
  const response = await fetch(`/api/room/${roomId}/todo/${todoId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  const body = await handleResponse<{ todo: Todo }>(response)
  return body.todo
}

export async function deleteTodo(roomId: string, todoId: string): Promise<void> {
  const response = await fetch(`/api/room/${roomId}/todo/${todoId}`, {
    method: 'DELETE',
  })
  await handleResponse<void>(response)
}
