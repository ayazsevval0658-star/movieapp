import { useState } from 'react'
import MovieDetailPage from './MovieDetailPage'
import { listPoster } from '../utils/images'
import { MOODS, randomUnlistedMovie, tasteBasedMovie } from '../utils/tmdb'
import { setMovieStatus } from '../utils/myList'

function HomePage({ profile }) {
  const [myList, setMyList] = useState(() => JSON.parse(localStorage.getItem('myList') || '[]'))
  const [randomMovie, setRandomMovie] = useState(null)
  const [showRandom, setShowRandom] = useState(false)
  const [randomLoading, setRandomLoading] = useState(false)
  // Son öneri türü: 'random' | 'taste' | ruh hâli id'si — "Başka Öner" aynısını tekrarlar
  const [suggestMode, setSuggestMode] = useState('random')
  const [suggestReason, setSuggestReason] = useState('')
  const [suggestError, setSuggestError] = useState('')
  const [selectedMovieId, setSelectedMovieId] = useState(null)
  const [toast, setToast] = useState('')

  const loadList = () => {
    const saved = JSON.parse(localStorage.getItem('myList') || '[]')
    setMyList(saved)
  }

  const closeDetail = () => {
    setSelectedMovieId(null)
    loadList()
    // Önerilen film artık listeye eklendiyse öneriyi kaldır
    const saved = JSON.parse(localStorage.getItem('myList') || '[]')
    if (randomMovie && saved.some(m => m.id === randomMovie.id)) setShowRandom(false)
  }

  const stats = {
    watched: myList.filter(m => m.status === 'izlendi').length,
    watching: myList.filter(m => m.status === 'başladım').length,
    paused: myList.filter(m => m.status === 'yarım').length,
    watchlist: myList.filter(m => m.status === 'izlenecek').length,
  }

  // Beğendiğim filmler: listede 4-5 yıldız verdiklerim + Yorumla sayfasında 4-5 yıldız verdiklerim
  const getLikedIds = () => {
    const reviews = JSON.parse(localStorage.getItem('reviews') || '[]')
    const ids = new Set([
      ...myList.filter(m => m.myRating >= 4).map(m => m.id),
      ...reviews.filter(r => r.rating >= 4).map(r => r.movieId),
    ])
    return [...ids]
  }

  // Öneri kartından / şeritten hızlı işaretleme
  const markMovie = (movie, status, { nextSuggestion = false } = {}) => {
    const updated = setMovieStatus(movie, status)
    setMyList(updated)
    setToast(status === 'izlendi'
      ? `✅ "${movie.title}" izlediklerine eklendi`
      : `📌 "${movie.title}" izleneceklere eklendi`)
    setTimeout(() => setToast(''), 3000)
    if (nextSuggestion) suggest(suggestMode, updated)
  }

  // Öneri getirir: listemde (izlenmiş ya da eklenmiş) olmayan bir film
  const suggest = async (mode, listOverride) => {
    const currentList = listOverride || myList
    setSuggestMode(mode)
    setRandomLoading(true)
    setShowRandom(true)
    setSuggestError('')
    const exclude = new Set(currentList.map(m => m.id))
    if (randomMovie) exclude.add(randomMovie.id)
    try {
      let movie = null
      let reason = ''
      if (mode === 'taste') {
        let liked = getLikedIds()
        let basis = 'beğendiğin'
        if (liked.length === 0) {
          liked = currentList.filter(m => m.status === 'izlendi').map(m => m.id)
          basis = 'izlediğin'
        }
        if (liked.length === 0) {
          setRandomMovie(null)
          setSuggestError('Zevkini öğrenmem için önce birkaç filme puan ver ya da "izlendi" olarak işaretle.')
          return
        }
        const result = await tasteBasedMovie(liked, exclude)
        if (result) {
          movie = result.movie
          const source = currentList.find(m => m.id === result.basedOnId)
          reason = source ? `Çünkü ${basis} "${source.title}" filmine benziyor` : `${basis[0].toUpperCase() + basis.slice(1)} filmlere benziyor`
        }
      } else if (mode === 'random') {
        movie = await randomUnlistedMovie(exclude, {}, 50)
      } else {
        const mood = MOODS.find(m => m.id === mode)
        movie = await randomUnlistedMovie(exclude, mood.params, 20)
        reason = mood.label
      }
      setRandomMovie(movie)
      setSuggestReason(reason)
      if (!movie) setSuggestError('Şu an öneri getirilemedi, tekrar dene.')
    } catch (err) {
      console.error(err)
      setRandomMovie(null)
      setSuggestError('Şu an öneri getirilemedi, tekrar dene.')
    } finally {
      setRandomLoading(false)
    }
  }

  const statusGroups = [
    { label: '📌 İzlenecekler', status: 'izlenecek', color: '#7c3aed' },
    { label: '▶️ İzliyorum', status: 'başladım', color: '#a855f7' },
    { label: '⏸️ Yarım Bıraktım', status: 'yarım', color: '#6d28d9' },
    { label: '✅ İzlenenler', status: 'izlendi', color: '#059669' },
  ]

  return (
    <div className="home-page">
      {selectedMovieId && (
        <MovieDetailPage movieId={selectedMovieId} onClose={closeDetail} />
      )}

      {/* ÜST: Profil Odaklı */}
      <div className="home-profile-top">
        <div className="home-avatar">{profile?.avatar || '🎬'}</div>
        <h2 className="home-username">Merhaba, {profile?.name} 👋</h2>
        <p className="home-subtitle">{myList.length} film listemde</p>
        <div className="home-stat-row">
          <div className="home-stat-item">
            <span className="home-stat-num">{stats.watched}</span>
            <span className="home-stat-lbl">✅ İzlendi</span>
          </div>
          <div className="home-stat-item">
            <span className="home-stat-num">{stats.watchlist}</span>
            <span className="home-stat-lbl">📌 İzlenecek</span>
          </div>
          <div className="home-stat-item">
            <span className="home-stat-num">{stats.watching}</span>
            <span className="home-stat-lbl">▶️ İzliyor</span>
          </div>
          <div className="home-stat-item">
            <span className="home-stat-num">{stats.paused}</span>
            <span className="home-stat-lbl">⏸️ Yarım</span>
          </div>
        </div>
        <div className="suggest-buttons">
          <button className="random-btn" onClick={() => suggest('random')} disabled={randomLoading}>
            🎲 Bugün Ne İzlesem?
          </button>
          <button className="random-btn" onClick={() => suggest('taste')} disabled={randomLoading}>
            💜 Zevkime Göre
          </button>
        </div>
        <div className="mood-buttons">
          {MOODS.map(m => (
            <button
              key={m.id}
              className={`mood-btn ${showRandom && suggestMode === m.id ? 'active' : ''}`}
              onClick={() => suggest(m.id)}
              disabled={randomLoading}
            >
              {m.label}
            </button>
          ))}
        </div>
        {showRandom && randomLoading && (
          <div className="random-result"><p style={{ margin: 0 }}>🎲 Seçiliyor...</p></div>
        )}
        {showRandom && !randomLoading && !randomMovie && (
          <div className="random-result">
            <p style={{ margin: 0 }}>{suggestError || 'Şu an öneri getirilemedi, tekrar dene.'}</p>
            <button onClick={() => setShowRandom(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted-2)', cursor: 'pointer', fontSize: '18px' }}>✕</button>
          </div>
        )}
        {showRandom && !randomLoading && randomMovie && (
          <div className="random-result random-card">
            <button className="random-close" onClick={() => setShowRandom(false)} aria-label="Öneriyi kapat">✕</button>
            <div className="random-main" onClick={() => setSelectedMovieId(randomMovie.id)} title="Detayları gör">
              <img src={listPoster(randomMovie, 'w185')} alt={randomMovie.title} />
              <div className="random-info">
                {suggestReason && <p className="suggest-reason">{suggestReason}</p>}
                <strong>{randomMovie.title}</strong>
                <p className="random-meta">
                  ⭐ {randomMovie.vote_average?.toFixed(1)} · {randomMovie.release_date?.split('-')[0]}
                </p>
                {randomMovie.overview && (
                  <p className="random-overview">
                    {randomMovie.overview.length > 140 ? randomMovie.overview.slice(0, 140) + '…' : randomMovie.overview}
                  </p>
                )}
              </div>
            </div>
            <div className="random-actions">
              <button className="mood-btn watched-btn" onClick={() => markMovie(randomMovie, 'izlendi', { nextSuggestion: true })} title="İzlediklerime ekle ve başka öner">✅ İzledim</button>
              <button className="mood-btn" onClick={() => markMovie(randomMovie, 'izlenecek', { nextSuggestion: true })} title="İzleneceklerime ekle ve başka öner">📌 Sonra izlerim</button>
              <button className="mood-btn" onClick={() => suggest(suggestMode)} title="Aynı türden başka bir öneri">🔄 Başka öner</button>
            </div>
          </div>
        )}
      </div>

      {/* ALT: Netflix Tarzı Şeritler */}
      {statusGroups.map(group => {
        const films = myList.filter(m => m.status === group.status)
        if (films.length === 0) return null
        return (
          <div key={group.status} className="home-strip-section">
            <h3 className="home-strip-title" style={{ color: group.color }}>{group.label}</h3>
            <div className="home-strip">
              {films.map(movie => (
                <div key={movie.id} className="home-strip-card" onClick={() => setSelectedMovieId(movie.id)} style={{ cursor: 'pointer' }}>
                  <img
                    src={listPoster(movie)}
                    alt={movie.title}
                    className="home-strip-poster"
                  />
                  <p className="home-strip-movie-title">{movie.title}</p>
                  {group.status !== 'izlendi' && (
                    <button
                      className="quick-btn strip-watched-btn"
                      onClick={(e) => { e.stopPropagation(); markMovie(movie, 'izlendi') }}
                    >
                      ✓ İzledim
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )
      })}

      {toast && <div className="toast" role="status">{toast}</div>}

      {myList.length === 0 && (
        <div className="empty-home">
          <span style={{ fontSize: '48px' }}>🎬</span>
          <p>Henüz film eklemedin!</p>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>Keşfet sayfasına giderek film ekleyebilirsin.</p>
        </div>
      )}
    </div>
  )
}

export default HomePage