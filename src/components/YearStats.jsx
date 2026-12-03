import { useState } from 'react'
import { listPoster } from '../utils/images'

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık']

const formatDuration = (minutes) => {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  if (h === 0) return `${m} dk`
  return m ? `${h} saat ${m} dk` : `${h} saat`
}

const readGoals = () => {
  try { return JSON.parse(localStorage.getItem('yearlyGoals') || '{}') } catch { return {} }
}

// Profil: yıllık özet, hedef, toplam süre ve tür grafiği
function YearStats({ watchedMovies, now, enriching }) {
  const currentYear = now.getFullYear()
  const [year, setYear] = useState(currentYear) // sayı ya da 'all'
  const [goals, setGoals] = useState(readGoals)
  const [goalDraft, setGoalDraft] = useState('')
  const [editingGoal, setEditingGoal] = useState(false)

  // Seçilebilir yıllar: izleme tarihi olan yıllar + bu yıl
  const years = [...new Set([currentYear, ...watchedMovies
    .filter(m => m.watchedAt)
    .map(m => new Date(m.watchedAt).getFullYear())])].sort((a, b) => b - a)

  const films = year === 'all'
    ? watchedMovies
    : watchedMovies.filter(m => m.watchedAt && new Date(m.watchedAt).getFullYear() === year)

  // --- Özet hesapları ---
  const totalMinutes = films.reduce((sum, m) => sum + (m.runtime || 0), 0)
  const missingRuntime = films.filter(m => m.runtime == null).length

  const longest = films.reduce((best, m) => (m.runtime || 0) > (best?.runtime || 0) ? m : best, null)

  const rated = films.filter(m => m.myRating > 0)
  const avgRating = rated.length ? (rated.reduce((s, m) => s + m.myRating, 0) / rated.length).toFixed(1) : null
  const favorite = rated.reduce((best, m) => (!best || m.myRating > best.myRating) ? m : best, null)

  const monthCounts = Array(12).fill(0)
  films.forEach(m => { if (m.watchedAt) monthCounts[new Date(m.watchedAt).getMonth()]++ })
  const busiestMonthIdx = monthCounts.indexOf(Math.max(...monthCounts))
  const busiestMonth = year !== 'all' && monthCounts[busiestMonthIdx] > 0
    ? { name: MONTHS[busiestMonthIdx], count: monthCounts[busiestMonthIdx] }
    : null

  // Her film yalnızca ana türünde (TMDB'deki ilk tür) sayılır → toplam = film sayısı
  const genreCounts = {}
  films.forEach(m => {
    const main = m.genres?.[0]
    if (main) genreCounts[main] = (genreCounts[main] || 0) + 1
  })
  const filmsWithGenre = films.filter(m => m.genres?.[0]).length
  const genreRows = Object.entries(genreCounts).sort((a, b) => b[1] - a[1])
  const topGenres = genreRows.slice(0, 8)
  const maxGenre = topGenres[0]?.[1] || 1

  // --- Hedef ---
  const goal = goals[currentYear] || 0
  const thisYearCount = watchedMovies.filter(m => m.watchedAt && new Date(m.watchedAt).getFullYear() === currentYear).length
  const goalPct = goal ? Math.min(100, Math.round((thisYearCount / goal) * 100)) : 0
  const remaining = Math.max(0, goal - thisYearCount)
  // Yıl sonuna kalan gün (bugün dahil) ve hedef için gereken tempo
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const daysLeft = Math.round((new Date(currentYear + 1, 0, 1) - startOfToday) / (24 * 3600 * 1000))
  const perDay = daysLeft > 0 ? remaining / daysLeft : remaining
  const paceText = perDay >= 1
    ? `günde ~${perDay.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} film`
    : `haftada ~${(perDay * 7).toLocaleString('tr-TR', { maximumFractionDigits: 1 })} film`

  const saveGoal = () => {
    const n = parseInt(goalDraft, 10)
    const updated = { ...goals }
    if (n > 0) updated[currentYear] = n
    else delete updated[currentYear]
    setGoals(updated)
    localStorage.setItem('yearlyGoals', JSON.stringify(updated))
    setEditingGoal(false)
  }

  return (
    <div className="year-stats">
      {/* YILLIK HEDEF */}
      <div className="goal-box note-card">
        <div className="goal-head">
          <h3>🎯 {currentYear} Hedefim</h3>
          {!editingGoal && (
            <button className="link-btn" onClick={() => { setGoalDraft(goal ? String(goal) : ''); setEditingGoal(true) }}>
              {goal ? 'Değiştir' : 'Hedef koy'}
            </button>
          )}
        </div>
        {editingGoal ? (
          <div className="goal-edit">
            <input
              type="number"
              min="1"
              placeholder="ör. 100"
              value={goalDraft}
              onChange={e => setGoalDraft(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && saveGoal()}
              autoFocus
            />
            <span>film</span>
            <button className="save-note-btn" onClick={saveGoal}>Kaydet</button>
            <button className="link-btn" onClick={() => setEditingGoal(false)}>Vazgeç</button>
          </div>
        ) : goal ? (
          <>
            <div className="goal-bar" title={`${thisYearCount} / ${goal} film`}>
              <div className="goal-fill" style={{ width: `${goalPct}%` }} />
            </div>
            <p className="goal-text">
              <strong>{thisYearCount}</strong> / {goal} film izledin (%{goalPct})
              {remaining > 0 ? <> · <strong>{remaining}</strong> film kaldı</> : ' · 🎉 Hedefe ulaştın!'}
            </p>
            {remaining > 0 && (
              <p className="muted-hint" style={{ marginTop: '4px' }}>
                Yıl sonuna {daysLeft} gün var. Hedefe ulaşmak için {paceText} izlemen gerekiyor.
              </p>
            )}
          </>
        ) : (
          <p className="muted-hint">Bu yıl kaç film izlemek istediğini belirle, ilerlemeni burada takip et.</p>
        )}
      </div>

      {/* YIL SEÇİCİ */}
      <div className="year-tabs">
        {years.map(y => (
          <button key={y} className={`tab ${year === y ? 'active' : ''}`} onClick={() => setYear(y)}>{y}</button>
        ))}
        <button className={`tab ${year === 'all' ? 'active' : ''}`} onClick={() => setYear('all')}>Tüm zamanlar</button>
      </div>

      <h3 className="wrapped-title">✨ {year === 'all' ? 'Tüm Zamanlar' : `${year} Özetin`}</h3>

      {enriching && <p className="muted-hint">Film süreleri ve türleri TMDB'den getiriliyor...</p>}

      {films.length === 0 ? (
        <p className="muted-hint">
          {year === 'all' ? 'Henüz izlediğin film yok.' : `${year} yılında izleme tarihi olan film yok.`}
        </p>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-number">{films.length}</span>
              <span className="stat-label">🎬 film izledin</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">{Math.floor(totalMinutes / 60)}</span>
              <span className="stat-label">⏱️ saat film</span>
            </div>
            {avgRating && (
              <div className="stat-card">
                <span className="stat-number">{avgRating}</span>
                <span className="stat-label">⭐ ortalama puanın</span>
              </div>
            )}
            {genreRows[0] && (
              <div className="stat-card">
                <span className="stat-number stat-number-text">{genreRows[0][0]}</span>
                <span className="stat-label">🎭 en sevdiğin tür</span>
              </div>
            )}
          </div>

          <div className="wrapped-facts">
            <p>⏱️ Toplam <strong>{formatDuration(totalMinutes)}</strong>
              {totalMinutes >= 24 * 60 && <> — yani yaklaşık <strong>{(totalMinutes / 1440).toFixed(1)} gün</strong> aralıksız film</>}
              {missingRuntime > 0 && <span className="muted-hint"> ({missingRuntime} filmin süresi bilinmiyor)</span>}
            </p>
            {busiestMonth && (
              <p>📆 En çok film izlediğin ay <strong>{busiestMonth.name}</strong> ({busiestMonth.count} film)</p>
            )}
            {longest?.runtime > 0 && (
              <p>🐘 En uzun film: <strong>{longest.title}</strong> ({formatDuration(longest.runtime)})</p>
            )}
          </div>

          {favorite && (
            <div className="favorite-film note-card">
              <img src={listPoster(favorite, 'w92')} alt={favorite.title} />
              <div>
                <span className="muted-hint">🏆 {year === 'all' ? 'En sevdiğin film' : 'Yılın filmi'}</span>
                <strong>{favorite.title}</strong>
                <span className="favorite-stars">{'★'.repeat(favorite.myRating)}{'☆'.repeat(5 - favorite.myRating)}</span>
              </div>
            </div>
          )}

          {/* TÜR GRAFİĞİ — tek seri yatay çubuk */}
          {topGenres.length > 0 && (
            <div className="genre-chart">
              <h4>📊 Türlere göre izlediklerin <span className="muted-hint">({filmsWithGenre} film, ana türüne göre)</span></h4>
              <div role="table" aria-label="Türlere göre izlenen film sayısı">
                {topGenres.map(([name, count]) => (
                  <div
                    key={name}
                    className="genre-row"
                    role="row"
                    title={`${name}: ${count} film (%${Math.round((count / filmsWithGenre) * 100)})`}
                  >
                    <span className="genre-name" role="cell">{name}</span>
                    <div className="genre-track" role="cell">
                      <div className="genre-fill" style={{ width: `${(count / maxGenre) * 100}%` }} />
                    </div>
                    <span className="genre-count" role="cell">{count}</span>
                  </div>
                ))}
              </div>
              {genreRows.length > topGenres.length && (
                <p className="muted-hint">
                  +{genreRows.length - topGenres.length} tür daha ({genreRows.slice(topGenres.length).reduce((s, [, c]) => s + c, 0)} film)
                </p>
              )}
              <p className="muted-hint" style={{ fontSize: '0.75rem' }}>
                Her film yalnızca ana türünde sayılır, bu yüzden toplam izlediğin film sayısına eşittir.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default YearStats
