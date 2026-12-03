import { useState } from 'react'
import { AVATARS, saveProfile } from '../utils/profile'

// İlk açılışta gösterilen hesap oluşturma ekranı
function Onboarding({ onDone }) {
  const [name, setName] = useState('')
  const [avatar, setAvatar] = useState(AVATARS[0])
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (trimmed.length < 2) { setError('İsmin en az 2 harf olmalı.'); return }
    onDone(saveProfile({ name: trimmed, avatar }))
  }

  return (
    <div className="onboarding">
      <form className="onboarding-card" onSubmit={submit}>
        <div className="onboarding-logo">{avatar}</div>
        <h1>Movie App'e hoş geldin!</h1>
        <p className="muted-hint">
          İzlediğin filmleri takip et, listeler oluştur, sana uygun öneriler al. Başlamak için hesabını oluştur.
        </p>

        <label className="onboarding-label" htmlFor="onb-name">Adın</label>
        <input
          id="onb-name"
          className="onboarding-input"
          type="text"
          placeholder="ör. Ayşe"
          value={name}
          maxLength={30}
          onChange={e => { setName(e.target.value); setError('') }}
          autoFocus
          autoComplete="given-name"
        />
        {error && <p className="backup-error">{error}</p>}

        <span className="onboarding-label">Bir avatar seç</span>
        <div className="avatar-grid">
          {AVATARS.map(a => (
            <button
              type="button"
              key={a}
              className={`avatar-option ${avatar === a ? 'active' : ''}`}
              onClick={() => setAvatar(a)}
              aria-label={`Avatar ${a}`}
            >
              {a}
            </button>
          ))}
        </div>

        <button type="submit" className="random-btn onboarding-submit">Hesabımı oluştur →</button>
        <p className="muted-hint" style={{ fontSize: '0.75rem' }}>
          Bilgilerin sadece bu cihazda, bu tarayıcıda saklanır.
        </p>
      </form>
    </div>
  )
}

export default Onboarding
