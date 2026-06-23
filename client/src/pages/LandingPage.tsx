import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users } from 'lucide-react'
import { toast } from 'sonner'
import { JoinedRoomList } from '../components/JoinedRoomList'
import { createRoom, joinRoom } from '../lib/api'
import { forgetRoom, getJoinedRooms, getNickname, rememberRoom } from '../lib/session'

export function LandingPage() {
  const navigate = useNavigate()
  const nickname = getNickname() ?? ''
  const [joinedRooms, setJoinedRooms] = useState(() => getJoinedRooms())
  const [roomCode, setRoomCode] = useState('')
  const [loading, setLoading] = useState<'create' | 'join' | null>(null)

  function refreshJoinedRooms() {
    setJoinedRooms(getJoinedRooms())
  }

  async function handleCreateRoom() {
    setLoading('create')
    try {
      const room = await createRoom()
      rememberRoom(room)
      refreshJoinedRooms()
      toast.success(`Room ${room.code} created`)
      navigate(`/room/${room.code}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not create room')
    } finally {
      setLoading(null)
    }
  }

  async function handleJoinRoom(event: React.FormEvent) {
    event.preventDefault()
    setLoading('join')

    try {
      const result = await joinRoom(roomCode)
      rememberRoom(result.room)
      refreshJoinedRooms()
      toast.success(`Joined room ${result.room.code}`)
      navigate(`/room/${result.room.code}`)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not join room')
    } finally {
      setLoading(null)
    }
  }

  function handleOpenRoom(code: string) {
    navigate(`/room/${code}`)
  }

  function handleRemoveRoom(roomId: string) {
    forgetRoom(roomId)
    refreshJoinedRooms()
    toast.success('Room removed from your list')
  }

  return (
    <div className="page page--centered">
      <section className="card">
        <div className="hero">
          <Users size={32} />
          <h1>Together Do List</h1>
          <p className="muted">
            Share one list with your partner or team. Signed in as <strong>{nickname}</strong>.
          </p>
        </div>

        {joinedRooms.length > 0 ? (
          <JoinedRoomList
            rooms={joinedRooms}
            onOpen={handleOpenRoom}
            onRemove={handleRemoveRoom}
          />
        ) : null}

        <div className="actions-grid">
          <button
            type="button"
            className="btn btn--primary"
            onClick={handleCreateRoom}
            disabled={loading !== null}
          >
            {loading === 'create' ? 'Creating…' : 'Create a room'}
          </button>

          <form className="stack join-form" onSubmit={handleJoinRoom}>
            <label className="field">
              <span>Room code</span>
              <input
                value={roomCode}
                onChange={(event) => setRoomCode(event.target.value.toUpperCase())}
                placeholder="ABC234"
                maxLength={6}
              />
            </label>
            <button
              type="submit"
              className="btn btn--secondary"
              disabled={loading !== null || roomCode.trim().length < 6}
            >
              {loading === 'join' ? 'Joining…' : 'Join room'}
            </button>
          </form>
        </div>
      </section>
    </div>
  )
}
