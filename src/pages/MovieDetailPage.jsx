import { useState, useEffect } from 'react'
import { tmdb } from '../utils/tmdb'
import { tmdbImage, PERSON_PLACEHOLDER } from '../utils/images'
import { applyStatus, STATUSES } from '../utils/myList'
import PersonView from '../components/PersonView'
import AutoTranslate from '../components/AutoTranslate'


function MovieDetailPage({ movieId: initialMovieId, onClose }) {
  const [movieId, setMovieId] = useState(initialMovieId)
  const [personId, setPersonId] = useState(null)
  const [movie, setMovie] = useState(null)
  const [cast, setCast] = useState([])
  const [reviews, setReviews] = useState([])
  const [reviewsInTurkish, setReviewsInTurkish] = useState(true)
  const [similar, setSimilar] = useState([])
  const [trailer, setTrailer] = useState(null)
  const [providers, setProviders] = useState(null)
  const [myList, setMyList] = useState(() => JSON.parse(localStorage.getItem('myList') || '[]'))
  const [noteDraft, setNoteDraft] = useState('')
  const [noteSaved, setNoteSaved] = useState(false)
  const [nowMs] = useState(() => Date.now())

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const [movieData, credits, trReviews, enReviews, similarData, videos, watch] = await Promise.all([
          tmdb(`/movie/${movieId}`, { language: 'tr-TR' }),
          tmdb(`/movie/${movieId}/credits`, { language: 'tr-TR' }),
          tmdb(`/movie/${movieId}/reviews`, { language: 'tr-TR' }),
          tmdb(`/movie/${movieId}/reviews`, { language: 'en-US' }),
          tmdb(`/movie/${movieId}/similar`, { language: 'tr-TR' }),
          tmdb(`/movie/${movieId}/videos`, { language: 'tr-TR', include_video_language: 'tr,en,null' }),
          tmdb(`/movie/${movieId}/watch/providers`).catch(() => ({ results: {} })),
        ])
        if (cancelled) return
        setMovie(movieData)
        setCast(credits.cast.slice(0, 8))
        // Önce Türkçe yorumlar; yoksa İngilizce yorumlar (çeviri bağlantısıyla)
        setReviewsInTurkish(trReviews.results.length > 0)
        setReviews((trReviews.results.length > 0 ? trReviews.results : enReviews.results).slice(0, 3))
        setSimilar(similarData.results.slice(0, 6))
        // Fragman önceliği: Türkçe fragman > fragman > teaser > herhangi bir YouTube videosu
        const yt = videos.results.filter(v => v.site === 'YouTube')
        setTrailer(
          yt.find(v => v.type === 'Trailer' && v.iso_639_1 === 'tr') ||
          yt.find(v => v.type === 'Trailer' && v.official) ||
          yt.find(v => v.type === 'Trailer') ||
          yt.find(v => v.type === 'Teaser') ||
          yt[0] || null
        )
        setProviders(watch.results?.TR || null)
        const saved = JSON.parse(localStorage.getItem('myList') || '[]').find(m => m.id === movieData.id)
        setNoteDraft(saved?.note || '')
        setNoteSaved(false)
      } catch (err) { console.error(err) }
    }
    load()
    return () => { cancelled = true }
  }, [movieId])

  const scrollTop = () => document.querySelector('.detail-overlay')?.scrollTo({ top: 0, behavior: 'smooth' })

  const openMovie = (id) => {
    setPersonId(null)
    if (id !== movieId) {
      setMovie(null)
      setMovieId(id)
    }
    scrollTop()
  }

  const openPerson = (id) => {
    setPersonId(id)
    scrollTop()
  }

  const saveList = (newList) => {
    setMyList(newList)
    localStorage.setItem('myList', JSON.stringify(newList))
  }

  const addToList = (status) => {
    const existing = myList.find(m => m.id === movie.id)
    if (existing) {
      saveList(myList.map(m => m.id === movie.id ? applyStatus(m, status) : m))
    } else {
      saveList([...myList, applyStatus({
        id: movie.id,
        title: movie.title,
        poster_path: movie.poster_path,
        poster: tmdbImage(movie.poster_path),
        overview: movie.overview,
        rating: movie.vote_average?.toFixed(1),
        release_date: movie.release_date,
        runtime: movie.runtime || 0,
        genres: (movie.genres || []).map(g => g.name),
        myRating: 0,
        note: noteDraft,
      }, status)])
    }
  }

  const myEntry = movie ? myList.find(m => m.id === movie.id) : null

  const setMyRating = (rating) => {
    if (!myEntry) return
    // Aynı yıldıza tekrar tıklamak puanı kaldırır
    const value = myEntry.myRating === rating ? 0 : rating
    saveList(myList.map(m => m.id === movie.id ? { ...m, myRating: value } : m))
  }

  const saveNote = () => {
    if (!myEntry) return
    saveList(myList.map(m => m.id === movie.id ? { ...m, note: noteDraft.trim() } : m))
    setNoteSaved(true)
  }

  if (!movie) return (
    <div className="detail-overlay">
      <div className="detail-page">
        <button className="btn-close" onClick={onClose}>✕ Kapat</button>
        <div className="loading">Yükleniyor... 🎬</div>
      </div>
    </div>
  )

  if (personId) return (
    <div className="detail-overlay">
      <div className="detail-page">
        <button className="btn-close" onClick={onClose}>✕ Kapat</button>
        <PersonView personId={personId} onBack={() => setPersonId(null)} onOpenMovie={openMovie} />
      </div>
    </div>
  )

  // Vizyon tarihi gelecekte ya da son ~4 ayda mı? (henüz platformlara gelmemiş olabilir)
  const releaseTime = movie.release_date ? new Date(movie.release_date).getTime() : 0
  const inTheaters = releaseTime > 0 && releaseTime > nowMs - 120 * 24 * 3600 * 1000

  const providerGroups = providers ? [
    { label: 'Abonelikle', items: providers.flatrate },
    { label: 'Kirala', items: providers.rent },
    { label: 'Satın al', items: providers.buy },
  ].filter(g => g.items?.length) : []

  return (
    <div className="detail-overlay">
      <div className="detail-page">
        <button className="btn-close" onClick={onClose}>✕ Kapat</button>

        <div className="detail-hero" style={{
          backgroundImage: movie.backdrop_path
            ? `linear-gradient(to right, var(--bg) 40%, transparent), url(https://image.tmdb.org/t/p/w1280${movie.backdrop_path})`
            : 'linear-gradient(to right, var(--bg) 40%, var(--surface-2))',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}>
          <img src={tmdbImage(movie.poster_path)} alt={movie.title} className="detail-poster" />
          <div className="detail-info">
            <h1>{movie.title}</h1>
            <p className="detail-tagline">{movie.tagline}</p>
            <div className="detail-meta">
              <span>⭐ {movie.vote_average?.toFixed(1)}</span>
              <span>📅 {movie.release_date?.split('-')[0]}</span>
              <span>⏱️ {movie.runtime} dk</span>
              <span>🌍 {movie.original_language?.toUpperCase()}</span>
            </div>
            <div className="detail-genres">
              {movie.genres?.map(g => <span key={g.id} className="genre-tag">{g.name}</span>)}
            </div>
            <p className="detail-overview">{movie.overview}</p>
            <div className="status-buttons">
              {STATUSES.map(({ value: s, icon, label }) => (
                <button
                  key={s}
                  className={`btn-status ${myEntry?.status === s ? 'active' : ''}`}
                  onClick={() => addToList(s)}
                >
                  {icon} {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* PUANIM VE NOTUM */}
        <div className="detail-section">
          <h2 className="section-title">⭐ Puanım ve Notum</h2>
          {myEntry ? (
            <div className="my-review-box">
              <div className="star-rating">
                {[1, 2, 3, 4, 5].map(star => (
                  <span
                    key={star}
                    className={`star ${star <= (myEntry.myRating || 0) ? 'active' : ''}`}
                    onClick={() => setMyRating(star)}
                    title={`${star} yıldız`}
                  >★</span>
                ))}
                <span className="star-hint">
                  {myEntry.myRating ? `${myEntry.myRating}/5` : 'Puan vermek için yıldıza tıkla'}
                </span>
              </div>
              <textarea
                className="note-textarea"
                rows={3}
                placeholder="Bu film hakkında kısa bir not..."
                value={noteDraft}
                onChange={e => { setNoteDraft(e.target.value); setNoteSaved(false) }}
              />
              <div className="my-review-actions">
                <button className="save-note-btn" onClick={saveNote}>💾 Notu Kaydet</button>
                {noteSaved && <span className="saved-hint">✓ Kaydedildi</span>}
              </div>
            </div>
          ) : (
            <p className="muted-hint">Puan ve not eklemek için önce yukarıdan bir durum seç (ör. 📌 İzlenecek).</p>
          )}
        </div>

        {/* NEREDE İZLENİR */}
        <div className="detail-section">
          <h2 className="section-title">📺 Nerede İzlenir?</h2>
          {providerGroups.length > 0 ? (
            <>
              {providerGroups.map(g => (
                <div key={g.label} className="provider-group">
                  <span className="provider-label">{g.label}</span>
                  <div className="provider-list">
                    {g.items.map(p => (
                      <img
                        key={p.provider_id}
                        src={tmdbImage(p.logo_path, 'w92')}
                        alt={p.provider_name}
                        title={p.provider_name}
                        className="provider-logo"
                      />
                    ))}
                  </div>
                </div>
              ))}
              {providers.link && (
                <a href={providers.link} target="_blank" rel="noopener noreferrer" className="provider-link">
                  Tüm seçenekleri gör →
                </a>
              )}
              <p className="muted-hint" style={{ marginTop: '6px', fontSize: '0.75rem' }}>Türkiye verisi · Kaynak: JustWatch</p>
            </>
          ) : (
            <p className="muted-hint">
              {inTheaters
                ? '🎟️ Bu film yeni çıktı ya da henüz vizyonda; dijital platformlara genelde sinemadan birkaç ay sonra gelir.'
                : 'TMDB\'de bu film için Türkiye platform bilgisi yok (bu veri birçok film için eksik).'}
            </p>
          )}
          <a
            className="provider-link"
            href={`https://www.justwatch.com/tr/arama?q=${encodeURIComponent(movie.original_title || movie.title)}`}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: 'inline-block', marginTop: '6px' }}
          >
            🔎 JustWatch Türkiye'de ara →
          </a>
        </div>

        <div className="detail-section">
          <h2 className="section-title">🎥 Fragman</h2>
          {trailer ? (
            <>
              <div className="trailer-wrapper">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${trailer.key}?rel=0`}
                  title={trailer.name || 'Fragman'}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                  style={{ border: 0 }}
                />
              </div>
              <p className="trailer-fallback">
                Oynatıcı açılmıyorsa:{' '}
                <a href={`https://www.youtube.com/watch?v=${trailer.key}`} target="_blank" rel="noopener noreferrer">
                  ▶️ YouTube'da izle
                </a>
                {trailer.iso_639_1 === 'tr' && <span className="muted-hint"> · Türkçe</span>}
              </p>
            </>
          ) : (
            <p className="muted-hint">
              Bu film için kayıtlı fragman yok.{' '}
              <a
                className="provider-link"
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(movie.title + ' fragman')}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                YouTube'da ara →
              </a>
            </p>
          )}
        </div>

        <div className="detail-section">
          <h2 className="section-title">👥 Oyuncular</h2>
          <div className="cast-list">
            {cast.map(c => (
              <div key={c.id} className="cast-card" onClick={() => openPerson(c.id)} style={{ cursor: 'pointer' }} title="Oyuncunun filmlerini gör">
                <img
                  src={tmdbImage(c.profile_path, 'w200', PERSON_PLACEHOLDER)}
                  alt={c.name}
                />
                <p className="cast-name">{c.name}</p>
                <p className="cast-char">{c.character}</p>
              </div>
            ))}
          </div>
        </div>

        {reviews.length > 0 && (
          <div className="detail-section">
            <h2 className="section-title">💬 Kullanıcı Yorumları</h2>
            {!reviewsInTurkish && (
              <p className="muted-hint" style={{ marginBottom: '10px' }}>
                Bu film için Türkçe yorum yok; İngilizce yorumlar otomatik olarak Türkçeye çevriliyor.
              </p>
            )}
            <div className="tmdb-reviews">
              {reviews.map(r => {
                const preview = r.content.length > 300 ? r.content.slice(0, 300) + '...' : r.content
                return (
                  <div key={r.id} className="tmdb-review-card">
                    <div className="review-author">
                      <span>👤 {r.author}</span>
                      {r.author_details?.rating && <span>⭐ {r.author_details.rating}/10</span>}
                    </div>
                    {reviewsInTurkish
                      ? <p>{preview}</p>
                      : <AutoTranslate key={preview} text={preview} />}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {similar.length > 0 && (
          <div className="detail-section">
            <h2 className="section-title">🎭 Benzer Filmler</h2>
            <div className="similar-list">
              {similar.map(m => (
                <div key={m.id} className="rec-card" onClick={() => openMovie(m.id)} style={{ cursor: 'pointer' }}>
                  <img src={tmdbImage(m.poster_path, 'w200')} alt={m.title} />
                  <p>{m.title}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default MovieDetailPage
