import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { JoinedRoom } from '@together/types'
import { JoinedRoomList } from '../components/JoinedRoomList'

const rooms: JoinedRoom[] = [
  {
    roomId: 'room-1',
    code: 'ABC123',
    name: 'Groceries',
    joinedAt: '2026-06-18T10:00:00.000Z',
    lastVisitedAt: '2026-06-18T12:00:00.000Z',
  },
  {
    roomId: 'room-2',
    code: 'DEF456',
    name: null,
    joinedAt: '2026-06-18T09:00:00.000Z',
    lastVisitedAt: '2026-06-18T11:00:00.000Z',
  },
]

describe('JoinedRoomList', () => {
  it('renders room names and codes', () => {
    render(
      <JoinedRoomList
        rooms={rooms}
        onOpen={vi.fn()}
        onRemove={vi.fn()}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Your rooms' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open Groceries' })).toBeInTheDocument()
    expect(screen.getByText('ABC123')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open DEF456' })).toBeInTheDocument()
  })

  it('calls open and remove handlers', async () => {
    const user = userEvent.setup()
    const onOpen = vi.fn()
    const onRemove = vi.fn()

    render(
      <JoinedRoomList
        rooms={rooms}
        onOpen={onOpen}
        onRemove={onRemove}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Open Groceries' }))
    expect(onOpen).toHaveBeenCalledWith('ABC123')

    await user.click(screen.getByRole('button', { name: 'Remove Groceries' }))
    expect(onRemove).toHaveBeenCalledWith('room-1')
  })
})
