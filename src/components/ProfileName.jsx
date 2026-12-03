import { useState } from 'react'
import { AVATARS, saveProfile } from '../utils/profile'

// Profil sayfasında ad ve avatarı gösterir; "Düzenle" ile değiştirilebilir
function ProfileName({ profile, onChange }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(profile?.name || '')
  const [avatar, setAvatar] = useState(profile?.avatar || AVATARS[0])

  const save = () => {
    if (name.trim().length < 2) return
    onChange(saveProfile({ ...profile, name, avatar }))
    setEditing(false)
  }

  if (!editing) {
    return (
      <h2 className="profile-name">
        {profile?.name}
        <button className="link-btn" onClick={() => { setName(profile?.name || ''); setAvatar(profile?.avatar || AVATARS[0]); setEditing(true) }}>
          Düzenle
        </button>
      </h2>
    )
  }

  return (
    <div className="profile-edit">
      <input
        className="onboarding-input"
        value={name}
        maxLength={30}
        onChange={e => setName(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && save()}
        autoFocus
        aria-label="Adın"
      />
      <div className="avatar-grid small">
        {AVATARS.map(a => (
          <button type="button" key={a} className={`avatar-option ${avatar === a ? 'active' : ''}`} onClick={() => setAvatar(a)}>
            {a}
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        <button className="save-note-btn" onClick={save} disabled={name.trim().length < 2}>Kaydet</button>
        <button className="link-btn" onClick={() => setEditing(false)}>Vazgeç</button>
      </div>
    </div>
  )
}

export default ProfileName
