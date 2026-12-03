import axios from 'axios'

export const API_KEY = '150acbaeb298231809fed6aa6f634df0'
export const API_URL = 'https://api.themoviedb.org/3'

// TMDB'ye istek atar; parametreler otomatik kodlanır (encode)
export const tmdb = (path, params = {}) =>
  axios.get(`${API_URL}${path}`, { params: { api_key: API_KEY, ...params } }).then(r => r.data)

// Ruh hâli düğmeleri: her biri TMDB tür id'leri ("|" = veya)
export const MOODS = [
  { id: 'laugh', label: '😂 Gülmek istiyorum', genres: '35' },
  { id: 'cry', label: '😭 Ağlamak istiyorum', genres: '18|10749' },
  { id: 'tense', label: '😰 Gerilmek istiyorum', genres: '53|27' },
  { id: 'action', label: '💥 Heyecan istiyorum', genres: '28|12' },
  { id: 'think', label: '🧠 Düşündürsün', genres: '878|9648' },
  { id: 'family', label: '🧸 Hafif bir şey', genres: '16|10751' },
]

// Listede olmayan rastgele bir popüler film getirir (discover filtreleriyle)
export const randomUnlistedMovie = async (excludeIds, extraParams = {}, maxPage = 30) => {
  for (let attempt = 0; attempt < 5; attempt++) {
    const page = Math.floor(Math.random() * maxPage) + 1
    const data = await tmdb('/discover/movie', {
      language: 'tr-TR',
      sort_by: 'popularity.desc',
      'vote_count.gte': 300,
      page,
      ...extraParams,
    })
    const candidates = data.results.filter(m => !excludeIds.has(m.id))
    if (candidates.length > 0) return candidates[Math.floor(Math.random() * candidates.length)]
    if (page > data.total_pages) maxPage = Math.max(1, data.total_pages)
  }
  return null
}

// Beğendiğim filmlere (4-5 yıldız) benzeyen, listemde olmayan bir film
export const tasteBasedMovie = async (likedIds, excludeIds) => {
  const shuffled = [...likedIds].sort(() => Math.random() - 0.5).slice(0, 4)
  for (const id of shuffled) {
    const data = await tmdb(`/movie/${id}/recommendations`, { language: 'tr-TR' })
    const candidates = data.results.filter(m => !excludeIds.has(m.id) && m.vote_count >= 100)
    if (candidates.length > 0) {
      return { movie: candidates[Math.floor(Math.random() * Math.min(candidates.length, 10))], basedOnId: id }
    }
  }
  return null
}

// İzlenen filmlerin eksik süre/tür bilgisini TMDB'den tamamlar ve kaydeder
export const enrichWatched = async (list) => {
  const missing = list.filter(m => m.status === 'izlendi' && (m.runtime == null || !Array.isArray(m.genres)))
  if (missing.length === 0) return list
  const details = await Promise.all(
    missing.map(m => tmdb(`/movie/${m.id}`, { language: 'tr-TR' }).catch(() => null))
  )
  const byId = {}
  details.forEach(d => { if (d) byId[d.id] = d })
  // Bu arada başka bir sayfada değişiklik olmuş olabilir: en güncel listeyi oku
  const latest = JSON.parse(localStorage.getItem('myList') || '[]')
  const updated = latest.map(m => {
    const d = byId[m.id]
    if (!d) return m
    return {
      ...m,
      runtime: d.runtime || 0,
      genres: (d.genres || []).map(g => g.name),
      poster_path: m.poster_path || d.poster_path,
      release_date: m.release_date || d.release_date,
    }
  })
  localStorage.setItem('myList', JSON.stringify(updated))
  return updated
}
