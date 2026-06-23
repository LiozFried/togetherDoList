import { ArrowRight, X } from 'lucide-react'
import type { JoinedRoom } from '@together/types'

type JoinedRoomListProps = {
  rooms: JoinedRoom[]
  onOpen: (code: string) => void
  onRemove: (roomId: string) => void
}

export function JoinedRoomList({ rooms, onOpen, onRemove }: JoinedRoomListProps) {
  return (
    <section className="joined-room-list" aria-label="Your rooms">
      <h2 className="joined-room-list__title">Your rooms</h2>
      <ul className="joined-room-list__items">
        {rooms.map((room) => {
          const primaryLabel = room.name ?? room.code
          const showCodeSubtitle = room.name !== null

          return (
            <li key={room.roomId} className="joined-room-item">
              <button
                type="button"
                className="joined-room-item__open"
                aria-label={`Open ${primaryLabel}`}
                onClick={() => onOpen(room.code)}
              >
                <span className="joined-room-item__label">{primaryLabel}</span>
                {showCodeSubtitle ? (
                  <span className="joined-room-item__code muted">{room.code}</span>
                ) : null}
                <ArrowRight size={18} className="joined-room-item__icon" aria-hidden />
              </button>
              <button
                type="button"
                className="btn btn--ghost btn--icon joined-room-item__remove"
                aria-label={`Remove ${primaryLabel}`}
                onClick={() => onRemove(room.roomId)}
              >
                <X size={16} />
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
