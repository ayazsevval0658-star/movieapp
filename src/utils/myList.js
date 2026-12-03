// İzleme durumları: kayıtta tutulan değer -> ekranda görünen etiket
export const STATUSES = [
  { value: 'izlenecek', icon: '📌', label: 'İzlenecek', color: '#7c3aed' },
  { value: 'başladım', icon: '▶️', label: 'İzliyorum', color: '#a855f7' },
  { value: 'yarım', icon: '⏸️', label: 'Yarım Bıraktım', color: '#6d28d9' },
  { value: 'izlendi', icon: '✅', label: 'İzlendi', color: '#059669' },
]

export const statusInfo = (value) =>
  STATUSES.find(s => s.value === value) || { value, icon: '🎬', label: value || 'Durum yok', color: '#7c3aed' }

// Bir filmin durumunu değiştirir ve izlenme tarihini tutar.
// "izlendi" olduğunda watchedAt o anın tarihiyle doldurulur,
// "izlendi"den başka bir duruma geçerse tarih silinir.
export const applyStatus = (movie, status) => {
  const updated = { ...movie, status }
  if (status === 'izlendi') {
    if (movie.status !== 'izlendi' || !movie.watchedAt) {
      updated.watchedAt = new Date().toISOString()
    }
  } else {
    delete updated.watchedAt
  }
  return updated
}

export const readMyList = () => {
  try { return JSON.parse(localStorage.getItem('myList') || '[]') } catch { return [] }
}

// TMDB'den gelen bir film nesnesinden listeye kaydedilecek kaydı oluşturur
export const entryFromTmdb = (movie) => ({
  id: movie.id,
  title: movie.title,
  poster_path: movie.poster_path,
  poster: movie.poster_path ? `https://image.tmdb.org/t/p/w300${movie.poster_path}` : '',
  overview: movie.overview,
  rating: movie.vote_average?.toFixed(1),
  release_date: movie.release_date,
  // Detay sayfasından geliyorsa süre ve türler de var; yoksa Profil sayfası sonradan tamamlar
  ...(movie.runtime != null ? { runtime: movie.runtime } : {}),
  ...(Array.isArray(movie.genres) ? { genres: movie.genres.map(g => g.name ?? g) } : {}),
  myRating: 0,
  note: '',
})

// Bir filmin durumunu ayarlar ya da kaldırır (status = null → listeden çıkar).
// Her zaman localStorage'daki en güncel listeyle çalışır; yeni listeyi döndürür.
export const setMovieStatus = (movie, status) => {
  const list = readMyList()
  const existing = list.find(m => m.id === movie.id)
  let updated
  if (status === null) {
    updated = list.filter(m => m.id !== movie.id)
  } else if (existing) {
    updated = list.map(m => m.id === movie.id ? applyStatus(m, status) : m)
  } else {
    updated = [...list, applyStatus(entryFromTmdb(movie), status)]
  }
  localStorage.setItem('myList', JSON.stringify(updated))
  return updated
}
