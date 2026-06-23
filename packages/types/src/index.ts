export type Room = {
  id: string
  code: string
  name: string | null
  createdAt: string
}

export type Todo = {
  id: string
  roomId: string
  title: string
  done: boolean
  createdAt: string
  updatedAt: string
  createdByNickname: string
}

export type JoinedRoom = {
  roomId: string
  code: string
  name: string | null
  joinedAt: string
  lastVisitedAt: string
}

export type UserSession = {
  nickname: string
  joinedRooms: JoinedRoom[]
}

export type ApiErrorBody = {
  error: {
    code: string
    message: string
    details?: unknown
  }
  requestId: string
}

export type JoinRoomRequest = {
  code: string
}

export type JoinRoomResponse = {
  room: Room
  todos: Todo[]
}

export type CreateRoomResponse = {
  room: Room
}

export type CreateTodoRequest = {
  title: string
  nickname: string
}

export type UpdateTodoRequest = {
  title?: string
  done?: boolean
}

export type TodoCreatedEvent = {
  todo: Todo
}

export type TodoUpdatedEvent = {
  todo: Todo
}

export type TodoDeletedEvent = {
  todoId: string
  roomId: string
}

export type ClientToServerEvents = {
  'room:join': (roomId: string) => void
}

export type ServerToClientEvents = {
  'todo:created': (payload: TodoCreatedEvent) => void
  'todo:updated': (payload: TodoUpdatedEvent) => void
  'todo:deleted': (payload: TodoDeletedEvent) => void
}
