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
