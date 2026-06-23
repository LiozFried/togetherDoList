import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Copy, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import type { Room, Todo } from '@together/types'
import {
  createTodo,
  deleteTodo,
  joinRoom,
  listTodos,
  updateTodo,
  ApiRequestError,
} from '../lib/api'
import { getNickname, pruneMissingRoom, rememberRoom } from '../lib/session'
import { getSocket, joinRoomChannel } from '../lib/socket'

export function RoomPage() {
  const { code = '' } = useParams()
  const nickname = getNickname() ?? ''
  const [room, setRoom] = useState<Room | null>(null)
  const [todos, setTodos] = useState<Todo[]>([])
  const [newTitle, setNewTitle] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const loadRoom = useCallback(async () => {
    setLoading(true)
    try {
      const result = await joinRoom(code)
      setRoom(result.room)
      setTodos(result.todos)
      rememberRoom(result.room)
      joinRoomChannel(result.room.id)
    } catch (error) {
      if (error instanceof ApiRequestError && error.code === 'ROOM_NOT_FOUND') {
        pruneMissingRoom(code)
      }
      toast.error(error instanceof Error ? error.message : 'Could not load room')
    } finally {
      setLoading(false)
    }
  }, [code])

  useEffect(() => {
    void loadRoom()
  }, [loadRoom])

  useEffect(() => {
    if (!room) return

    const socket = getSocket()

    const onCreated = ({ todo }: { todo: Todo }) => {
      if (todo.roomId !== room.id) return
      setTodos((current) => {
        if (current.some((item) => item.id === todo.id)) return current
        return [...current, todo]
      })
    }

    const onUpdated = ({ todo }: { todo: Todo }) => {
      if (todo.roomId !== room.id) return
      setTodos((current) => current.map((item) => (item.id === todo.id ? todo : item)))
    }

    const onDeleted = ({ todoId, roomId }: { todoId: string, roomId: string }) => {
      if (roomId !== room.id) return
      setTodos((current) => current.filter((item) => item.id !== todoId))
    }

    const onReconnect = () => {
      void listTodos(room.id).then(setTodos).catch(() => {
        toast.error('Could not refresh todos after reconnect')
      })
    }

    socket.on('todo:created', onCreated)
    socket.on('todo:updated', onUpdated)
    socket.on('todo:deleted', onDeleted)
    socket.on('connect', onReconnect)

    return () => {
      socket.off('todo:created', onCreated)
      socket.off('todo:updated', onUpdated)
      socket.off('todo:deleted', onDeleted)
      socket.off('connect', onReconnect)
    }
  }, [room])

  async function handleAddTodo(event: React.FormEvent) {
    event.preventDefault()
    if (!room) return

    const title = newTitle.trim()
    if (!title) return

    setSubmitting(true)
    try {
      const todo = await createTodo(room.id, { title, nickname })
      setTodos((current) => {
        if (current.some((item) => item.id === todo.id)) return current
        return [...current, todo]
      })
      setNewTitle('')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not add todo')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleToggle(todo: Todo) {
    if (!room) return

    const previous = todos
    setTodos((current) =>
      current.map((item) => (item.id === todo.id ? { ...item, done: !item.done } : item)),
    )

    try {
      await updateTodo(room.id, todo.id, { done: !todo.done })
    } catch (error) {
      setTodos(previous)
      toast.error(error instanceof Error ? error.message : 'Could not update todo')
    }
  }

  async function handleDelete(todoId: string) {
    if (!room) return

    const previous = todos
    setTodos((current) => current.filter((item) => item.id !== todoId))

    try {
      await deleteTodo(room.id, todoId)
    } catch (error) {
      setTodos(previous)
      toast.error(error instanceof Error ? error.message : 'Could not delete todo')
    }
  }

  async function handleCopyCode() {
    if (!room) return
    try {
      await navigator.clipboard.writeText(room.code)
      toast.success('Room code copied')
    } catch {
      toast.error('Could not copy room code')
    }
  }

  if (loading) {
    return (
      <div className="page page--centered">
        <p className="muted">Loading room…</p>
      </div>
    )
  }

  if (!room) {
    return (
      <div className="page page--centered">
        <section className="card card--narrow">
          <h1>Room not found</h1>
          <p className="muted">Check the code and try again.</p>
          <Link to="/" className="btn btn--secondary">Back home</Link>
        </section>
      </div>
    )
  }

  const openCount = todos.filter((todo) => !todo.done).length

  return (
    <div className="page">
      <header className="room-header">
        <Link to="/" className="btn btn--ghost">
          <ArrowLeft size={18} />
          Home
        </Link>
        <div className="room-meta">
          <h1>Shared list</h1>
          <button type="button" className="code-pill" onClick={handleCopyCode}>
            <span>{room.code}</span>
            <Copy size={16} />
          </button>
        </div>
        <p className="muted">{openCount} open · {nickname}</p>
      </header>

      <main className="card todo-card">
        <form className="todo-form" onSubmit={handleAddTodo}>
          <input
            value={newTitle}
            onChange={(event) => setNewTitle(event.target.value)}
            placeholder="Add a todo…"
            maxLength={200}
          />
          <button type="submit" className="btn btn--primary" disabled={submitting || !newTitle.trim()}>
            <Plus size={18} />
            Add
          </button>
        </form>

        <ul className="todo-list">
          {todos.length === 0 ? (
            <li className="todo-empty muted">No todos yet. Add the first one above.</li>
          ) : (
            todos.map((todo) => (
              <li key={todo.id} className={todo.done ? 'todo-item todo-item--done' : 'todo-item'}>
                <label className="todo-check">
                  <input
                    type="checkbox"
                    checked={todo.done}
                    onChange={() => void handleToggle(todo)}
                  />
                  <span>{todo.title}</span>
                </label>
                <div className="todo-meta">
                  <span className="muted">{todo.createdByNickname}</span>
                  <button
                    type="button"
                    className="btn btn--ghost btn--icon"
                    aria-label={`Delete ${todo.title}`}
                    onClick={() => void handleDelete(todo.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>
      </main>
    </div>
  )
}
