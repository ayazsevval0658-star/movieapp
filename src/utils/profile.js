// Kullanıcı profili (bu tarayıcıya özel; sunucu yok)
const KEY = 'profile'

export const AVATARS = ['🎬', '🍿', '🎭', '🦊', '🐱', '🐼', '🦄', '🌙', '⭐', '🎧', '🌸', '👾']

export const getProfile = () => {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) || 'null')
    return p && typeof p.name === 'string' && p.name.trim() ? p : null
  } catch {
    return null
  }
}

export const saveProfile = (profile) => {
  const clean = {
    name: profile.name.trim().slice(0, 30),
    avatar: profile.avatar || AVATARS[0],
    createdAt: profile.createdAt || new Date().toISOString(),
  }
  localStorage.setItem(KEY, JSON.stringify(clean))
  return clean
}
