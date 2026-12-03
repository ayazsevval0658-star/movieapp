import axios from 'axios'

export const API_KEY = '150acbaeb298231809fed6aa6f634df0'
export const API_URL = 'https://api.themoviedb.org/3'

// TMDB'ye istek atar; parametreler otomatik kodlanır (encode)
export const tmdb = (path, params = {}) =>
  axios.get(`${API_URL}${path}`, { params: { api_key: API_KEY, ...params } }).then(r => r.data)

// Tüm önerilerde dışlanan TMDB anahtar kelimeleri: erotik film, BDSM
const EXCLUDED_KEYWORDS = '190370|365656|158713'

// Ruh hâli düğmeleri. "|" = veya. Türler + TMDB anahtar kelimeleri + en düşük puan
// (TMDB tür id'leri: 18 Dram, 35 Komedi, 27 Korku, 53 Gerilim, 28 Aksiyon, 12 Macera,
//  16 Animasyon, 10751 Aile, 80 Suç, 878 Bilim Kurgu, 10752 Savaş)
export const MOODS = [
  {
    id: 'laugh', label: '😂 Gülmek istiyorum',
    params: { with_genres: '35', without_genres: '27|53|18|10752', 'vote_average.gte': 6.5 },
  },
  {
    id: 'cry', label: '😭 Ağlamak istiyorum',
    // tearjerker, tragedy, grief, terminal illness, loss of loved one
    params: {
      with_genres: '18', with_keywords: '156924|346048|10614|9872|6564|697',
      without_genres: '27|53|28|35|80|878', 'vote_average.gte': 7,
    },
  },
  {
    id: 'tense', label: '😰 Gerilmek istiyorum',
    params: { with_genres: '53|27', without_genres: '35|10751|16', 'vote_average.gte': 6.5 },
  },
  {
    id: 'action', label: '💥 Heyecan istiyorum',
    params: { with_genres: '28|12', without_genres: '27|10751', 'vote_average.gte': 6.5 },
  },
  {
    id: 'think', label: '🧠 Düşündürsün',
    // philosophy, existentialism, twist ending, nonlinear timeline, time loop, psychological
    params: {
      with_keywords: '490|181324|326438|157171|10854|272553',
      without_genres: '27|10751|16|35', 'vote_average.gte': 7.2,
    },
  },
  {
    id: 'family', label: '🧸 Hafif bir şey',
    params: { with_genres: '16|10751', without_genres: '27|53|80|10752', 'vote_average.gte': 6.5 },
  },
]

// Listede olmayan rastgele bir popüler film getirir (discover filtreleriyle)
export const randomUnlistedMovie = async (excludeIds, extraParams = {}, maxPage = 30) => {
  const base = {
    language: 'tr-TR',
    sort_by: 'popularity.desc',
    'vote_count.gte': 300,
    without_keywords: EXCLUDED_KEYWORDS,
    ...extraParams,
  }
  // Önce toplam sayfa sayısını öğren: az sonuçlu filtrelerde boş sayfaya düşmeyelim
  const first = await tmdb('/discover/movie', { ...base, page: 1 })
  const pages = Math.max(1, Math.min(maxPage, first.total_pages || 1))
  const tried = new Set()
  for (let attempt = 0; attempt < Math.min(5, pages); attempt++) {
    let page = Math.floor(Math.random() * pages) + 1
    while (tried.has(page) && tried.size < pages) page = (page % pages) + 1
    tried.add(page)
    const data = page === 1 ? first : await tmdb('/discover/movie', { ...base, page })
    const candidates = data.results.filter(m => !excludeIds.has(m.id))
    if (candidates.length > 0) return candidates[Math.floor(Math.random() * candidates.length)]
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
