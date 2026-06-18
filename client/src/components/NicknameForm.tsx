import { useState } from 'react'
import { saveNickname } from '../lib/session'

type NicknameFormProps = {
  onSuccess: (nickname: string) => void
}

export function NicknameForm({ onSuccess }: NicknameFormProps) {
  const [nickname, setNickname] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const trimmed = nickname.trim()

    if (!trimmed) {
      setError('Please enter a nickname.')
      return
    }

    saveNickname(trimmed)
    onSuccess(trimmed)
  }

  return (
    <section className="card card--narrow">
      <h1>Welcome</h1>
      <p className="muted">Pick a nickname so your group knows who did what.</p>
      <form className="stack" onSubmit={handleSubmit}>
        <label className="field">
          <span>Nickname</span>
          <input
            value={nickname}
            onChange={(event) => {
              setNickname(event.target.value)
              setError('')
            }}
            placeholder="e.g. Alex"
            maxLength={32}
            autoFocus
          />
        </label>
        {error ? <p className="error-text">{error}</p> : null}
        <button type="submit" className="btn btn--primary">Continue</button>
      </form>
    </section>
  )
}
