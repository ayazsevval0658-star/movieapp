import { useState, useEffect } from 'react'
import { listPoster } from '../utils/images'
import { enrichWatched } from '../utils/tmdb'
import YearStats from '../components/YearStats'
import BackupBox from '../components/BackupBox'
import ProfileName from '../components/ProfileName'

// Date -> "YYYY-MM-DD" (yerel saate göre, date input için)
const toInputDate = (iso) => {
  const d = new Date(iso)
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

function ProfilePage({ profile, onProfileChange }) {
  const [myList, setMyList] = useState(() => JSON.parse(localStorage.getItem('myList') || '[]'))
  const [notes, setNotes] = useState(() => JSON.parse(localStorage.getItem('privateNotes') || '[]'))
  const [noteText, setNoteText] = useState('')
  const [noteTitle, setNoteTitle] = useState('')

  const stats = {
    total: myList.length,
    watched: myList.filter(m => m.status === 'izlendi').length,
    watching: myList.filter(m => m.status === 'başladım').length,
    paused: myList.filter(m => m.status === 'yarım').length,
    watchlist: myList.filter(m => m.status === 'izlenecek').length,
  }

  // İzlenen filmlerin eksik süre/tür bilgisini arka planda tamamla
  const [enriching, setEnriching] = useState(() =>
    myList.some(m => m.status === 'izlendi' && (m.runtime == null || !Array.isArray(m.genres)))
  )
  useEffect(() => {
    if (!enriching) return
    let cancelled = false
    enrichWatched(myList)
      .then(updated => { if (!cancelled) setMyList(updated) })
      .catch(err => console.error(err))
      .finally(() => { if (!cancelled) setEnriching(false) })
    return () => { cancelled = true }
    // Sadece sayfa açılışında bir kez çalışsın
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // İzleme geçmişi
  const [now] = useState(() => new Date())
  const watchedMovies = myList.filter(m => m.status === 'izlendi')
  const dated = watchedMovies
    .filter(m => m.watchedAt)
    .sort((a, b) => new Date(b.watchedAt) - new Date(a.watchedAt))
  const undated = watchedMovies.filter(m => !m.watchedAt)

  const thisMonth = dated.filter(m => {
    const d = new Date(m.watchedAt)
    return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
  }).length

  // Aylara göre grupla: "Aralık 2026" -> [filmler]
  const monthGroups = []
  dated.forEach(m => {
    const label = new Date(m.watchedAt).toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })
    const last = monthGroups[monthGroups.length - 1]
    if (last && last.label === label) last.movies.push(m)
    else monthGroups.push({ label, movies: [m] })
  })

  const setWatchedDate = (movieId, value) => {
    if (!value) return
    const [y, mo, d] = value.split('-').map(Number)
    const iso = new Date(y, mo - 1, d, 12).toISOString()
    const updated = myList.map(m => m.id === movieId ? { ...m, watchedAt: iso } : m)
    setMyList(updated)
    localStorage.setItem('myList', JSON.stringify(updated))
  }

  const historyRow = (movie) => (
    <div key={movie.id} className="note-card history-row">
      <img src={listPoster(movie, 'w92')} alt={movie.title} className="history-poster" />
      <span className="history-title">{movie.title}</span>
      <input
        type="date"
        className="history-date"
        value={movie.watchedAt ? toInputDate(movie.watchedAt) : ''}
        max={toInputDate(now.toISOString())}
        onChange={e => setWatchedDate(movie.id, e.target.value)}
        title="İzleme tarihini değiştir"
      />
    </div>
  )

  const saveNote = () => {
    if (!noteText.trim()) return
    const newNote = {
      id: Date.now(),
      title: noteTitle.trim() || 'Not',
      text: noteText.trim(),
      date: new Date().toLocaleDateString('tr-TR')
    }
    const updated = [newNote, ...notes]
    setNotes(updated)
    localStorage.setItem('privateNotes', JSON.stringify(updated))
    setNoteText('')
    setNoteTitle('')
  }

  const deleteNote = (id) => {
    const updated = notes.filter(n => n.id !== id)
    setNotes(updated)
    localStorage.setItem('privateNotes', JSON.stringify(updated))
  }

  return (
    <div className="profile-page">
      <div className="profile-header">
        <div className="avatar">{profile?.avatar || '🎬'}</div>
        <div>
          <ProfileName profile={profile} onChange={onProfileChange} />
          <p>{stats.total} film listemde</p>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-number">{stats.watched}</span>
          <span className="stat-label">✅ İzlendi</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{stats.watching}</span>
          <span className="stat-label">▶️ İzliyorum</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{stats.paused}</span>
          <span className="stat-label">⏸️ Yarım</span>
        </div>
        <div className="stat-card">
          <span className="stat-number">{stats.watchlist}</span>
          <span className="stat-label">📌 İzlenecek</span>
        </div>
      </div>

      <YearStats watchedMovies={watchedMovies} now={now} enriching={enriching} />

      <div className="watch-history">
        <h3>📅 İzleme Geçmişi</h3>
        {thisMonth > 0 && <p className="muted-hint">Bu ay {thisMonth} film izledin.</p>}

        {watchedMovies.length === 0 && (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
            Henüz izlediğin film yok. Bir filmi "izlendi" olarak işaretlediğinde burada tarihiyle görünecek.
          </p>
        )}

        {monthGroups.map(group => (
          <div key={group.label} className="history-group">
            <h4 className="history-month">{group.label} <span>· {group.movies.length} film</span></h4>
            {group.movies.map(historyRow)}
          </div>
        ))}

        {undated.length > 0 && (
          <div className="history-group">
            <h4 className="history-month">Tarihi bilinmeyenler <span>· {undated.length} film</span></h4>
            <p className="notes-desc">Bunlar tarih tutulmaya başlamadan önce izlendi. Tarihini girersen geçmişe eklenir.</p>
            {undated.map(historyRow)}
          </div>
        )}
      </div>

      <div className="private-notes">
        <h3>🔒 Gizli Notlarım</h3>
        <p className="notes-desc">Sadece sen görebilirsin</p>

        <div className="note-form">
          <input
            type="text"
            placeholder="Not başlığı..."
            value={noteTitle}
            onChange={e => setNoteTitle(e.target.value)}
            className="note-title-input"
          />
          <textarea
            placeholder="Notunu yaz..."
            value={noteText}
            onChange={e => setNoteText(e.target.value)}
            className="note-textarea"
            rows={4}
          />
          <button onClick={saveNote} className="save-note-btn">💾 Notu Kaydet</button>
        </div>

        <div className="notes-list">
          {notes.length === 0 && (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '20px' }}>
              Henüz not yok. İlk notunu ekle!
            </p>
          )}
          {notes.map(note => (
            <div key={note.id} className="note-card">
              <div className="note-header">
                <h4>{note.title}</h4>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <span className="note-date">{note.date}</span>
                  <button onClick={() => deleteNote(note.id)} className="delete-note-btn">🗑️</button>
                </div>
              </div>
              <p>{note.text}</p>
            </div>
          ))}
        </div>
      </div>

      <BackupBox />
    </div>
  )
}

export default ProfilePage