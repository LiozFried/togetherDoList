import { useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { getNickname } from '../lib/session'
import { NicknameForm } from './NicknameForm'

export function NicknameGate() {
  const [nickname, setNickname] = useState(() => getNickname())

  if (!nickname) {
    return (
      <div className="page page--centered">
        <NicknameForm onSuccess={setNickname} />
      </div>
    )
  }

  return <Outlet />
}

export function RequireNickname() {
  const nickname = getNickname()

  if (!nickname) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
