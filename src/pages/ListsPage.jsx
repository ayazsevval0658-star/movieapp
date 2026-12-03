import { useState, useEffect } from 'react'
import MovieDetailPage from './MovieDetailPage'
import { listPoster } from '../utils/images'
import { statusInfo } from '../utils/myList'

function ListsPage() {
  const [myList, setMyList] = useState([])
  const [customLists, setCustomLists] = useState([])
  const [activeList, setActiveList] = useState(null)
  const [newListName, setNewListName] = useState('')
  const [showNewListInput, setShowNewListInput] = useState(false)
  const [showAddMovie, setShowAddMovie] = useState(false)
  const [selectedMovieId, setSelectedMovieId] = useState(null)
  const [filterText, setFilterText] = useState('')
  const [sortBy, setSortBy] = useState('added')
  const [minRating, setMinRating] = useState(0)

  const closeDetail = () => {
    setSelectedMovieId(null)
    setMyList(JSON.parse(localStorage.getItem('myList') || '[]'))
  }

  const defaultLists = [
    { id: 'watchlist', name: '📌 İzlenecekler', status: 'izlenecek', color: '#7c3aed' },
    { id: 'watching', name: '▶️ İzliyorum', status: 'başladım', color: '#a855f7' },
    { id: 'paused', name: '⏸️ Yarım Bıraktım', status: 'yarım', color: '#6d28d9' },
    { id: 'watched', name: '✅ İzlenenler', status: 'izlendi', color: '#059669' },
  ]

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('myList') || '[]')
    setMyList(saved)
    const savedCustom = JSON.parse(localStorage.getItem('customLists') || '[]')
    setCustomLists(savedCustom)
    setActiveList({ id: 'watchlist', name: '📌 İzlenecekler', status: 'izlenecek', color: '#7c3aed' })
  }, [])

  const getMoviesForList = (list) => {
    if (!list) return []
    if (list.status) return myList.filter(m => m.status === list.status)
    return myList.filter(m => list.movieIds && list.movieIds.includes(m.id))
  }

  const createNewList = () => {
    if (!newListName.trim()) return
    const newList = {
      id: 'custom_' + Date.now(),
      name: '🎬 ' + newListName.trim(),
      movieIds: [],
      color: '#7c3aed',
      isCustom: true
    }
    const updated = [...customLists, newList]
    setCustomLists(updated)
    localStorage.setItem('customLists', JSON.stringify(updated))
    setNewListName('')
    setShowNewListInput(false)
    setActiveList(newList)
  }

  const addMovieToCustomList = (movie) => {
    if (!activeList || !activeList.isCustom) return
    const updatedCustom = customLists.map(list => {
      if (list.id === activeList.id) {
        const ids = list.movieIds || []
        if (!ids.includes(movie.id)) return { ...list, movieIds: [...ids, movie.id] }
      }
      return list
    })
    setCustomLists(updatedCustom)
    localStorage.setItem('customLists', JSON.stringify(updatedCustom))
    setActiveList(updatedCustom.find(l => l.id === activeList.id))
    setShowAddMovie(false)
  }

  const removeFromCustomList = (movieId) => {
    if (!activeList || !activeList.isCustom) return
    const updatedCustom = customLists.map(list => {
      if (list.id === activeList.id) {
        return { ...list, movieIds: (list.movieIds || []).filter(id => id !== movieId) }
      }
      return list
    })
    setCustomLists(updatedCustom)
    localStorage.setItem('customLists', JSON.stringify(updatedCustom))
    setActiveList(updatedCustom.find(l => l.id === activeList.id))
  }

  const deleteCustomList = (listId) => {
    const updated = customLists.filter(l => l.id !== listId)
    setCustomLists(updated)
    localStorage.setItem('customLists', JSON.stringify(updated))
    setActiveList(defaultLists[0])
  }

  // Arama ve sıralama
  const year = (m) => parseInt(m.release_date?.split('-')[0]) || 0
  const sorters = {
    added: null, // eklenme sırası (listedeki sıra)
    title: (a, b) => a.title.localeCompare(b.title, 'tr'),
    myRating: (a, b) => (b.myRating || 0) - (a.myRating || 0),
    tmdbRating: (a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0),
    yearNew: (a, b) => year(b) - year(a),
    yearOld: (a, b) => year(a) - year(b),
    watchedAt: (a, b) => (b.watchedAt ? new Date(b.watchedAt) : 0) - (a.watchedAt ? new Date(a.watchedAt) : 0),
  }
  const query = filterText.trim().toLocaleLowerCase('tr')
  let movies = getMoviesForList(activeList)
  if (query) movies = movies.filter(m => m.title?.toLocaleLowerCase('tr').includes(query))
  if (minRating > 0) movies = movies.filter(m => (m.myRating || 0) >= minRating)
  if (sorters[sortBy]) movies = [...movies].sort(sorters[sortBy])
  const totalInList = getMoviesForList(activeList).length

  return (
    <div className="lists-page">
      {selectedMovieId && (
        <MovieDetailPage movieId={selectedMovieId} onClose={closeDetail} />
      )}
      <div className="lists-sidebar">
        <div className="lists-header">
          <h2>📚 Listelerim</h2>
          <button className="new-list-btn" onClick={() => setShowNewListInput(!showNewListInput)}>
            + Yeni Liste
          </button>
        </div>

        {showNewListInput && (
          <div className="new-list-input">
            <input
              type="text"
              placeholder="Liste adı..."
              value={newListName}
              onChange={e => setNewListName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && createNewList()}
              autoFocus
            />
            <button onClick={createNewList}>Oluştur</button>
          </div>
        )}

        <div className="lists-menu">
          <p className="lists-category-label">Varsayılan Listeler</p>
          {defaultLists.map(list => (
            <button
              key={list.id}
              className={`list-item ${activeList?.id === list.id ? 'active' : ''}`}
              onClick={() => setActiveList(list)}
              style={{ borderLeftColor: list.color }}
            >
              <span>{list.name}</span>
              <span className="list-count">{getMoviesForList(list).length}</span>
            </button>
          ))}

          {customLists.length > 0 && (
            <>
              <p className="lists-category-label" style={{ marginTop: '20px' }}>Özel Listeler</p>
              {customLists.map(list => (
                <button
                  key={list.id}
                  className={`list-item ${activeList?.id === list.id ? 'active' : ''}`}
                  onClick={() => setActiveList(list)}
                  style={{ borderLeftColor: list.color }}
                >
                  <span>{list.name}</span>
                  <span className="list-count">{(list.movieIds || []).length}</span>
                </button>
              ))}
            </>
          )}
        </div>
      </div>

      <div className="lists-content">
        {activeList ? (
          <>
            <div className="list-title-bar">
              <h2>{activeList.name}</h2>
              {activeList.isCustom && (
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button className="add-to-list-btn" onClick={() => setShowAddMovie(!showAddMovie)}>
                    + Film Ekle
                  </button>
                  <button className="delete-list-btn" onClick={() => deleteCustomList(activeList.id)}>
                    🗑️ Sil
                  </button>
                </div>
              )}
            </div>

            {showAddMovie && activeList.isCustom && (
              <div className="add-movie-panel">
                <p>Filmlerimden ekle:</p>
                <div className="add-movie-grid">
                  {myList.filter(m => !(activeList.movieIds || []).includes(m.id)).map(movie => (
                    <div key={movie.id} className="add-movie-card" onClick={() => addMovieToCustomList(movie)}>
                      <img src={listPoster(movie, 'w92')} alt={movie.title} />
                      <span>{movie.title}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {totalInList > 0 && (
              <div className="list-controls">
                <input
                  type="text"
                  className="list-filter-input"
                  placeholder="🔍 Listede ara..."
                  value={filterText}
                  onChange={e => setFilterText(e.target.value)}
                />
                <select className="list-sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                  <option value="added">Eklenme sırası</option>
                  <option value="title">Ada göre (A→Z)</option>
                  <option value="myRating">Benim puanıma göre</option>
                  <option value="tmdbRating">TMDB puanına göre</option>
                  <option value="yearNew">Yıl (yeni → eski)</option>
                  <option value="yearOld">Yıl (eski → yeni)</option>
                  <option value="watchedAt">İzlenme tarihine göre</option>
                </select>
                <select className="list-sort-select" value={minRating} onChange={e => setMinRating(Number(e.target.value))}>
                  <option value={0}>Tüm puanlar</option>
                  <option value={3}>★★★ ve üstü</option>
                  <option value={4}>★★★★ ve üstü</option>
                  <option value={5}>Sadece ★★★★★</option>
                </select>
                {(query || minRating > 0) && (
                  <span className="muted-hint">{movies.length} / {totalInList} film</span>
                )}
              </div>
            )}

            {totalInList > 0 && movies.length === 0 ? (
              <div className="empty-list">
                <p>Aramana uyan film yok.</p>
                <button className="link-btn" onClick={() => { setFilterText(''); setMinRating(0) }}>Filtreleri temizle</button>
              </div>
            ) : movies.length === 0 ? (
              <div className="empty-list">
                <span style={{ fontSize: '48px' }}>🎬</span>
                <p>Bu listede henüz film yok.</p>
                <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '8px' }}>
                  Keşfet sayfasından film ekleyebilirsin!
                </p>
              </div>
            ) : (
              <div className="list-movies-grid">
                {movies.map(movie => (
                  <div key={movie.id} className="list-movie-card" onClick={() => setSelectedMovieId(movie.id)} style={{ cursor: 'pointer' }}>
                    <img src={listPoster(movie)} alt={movie.title} className="list-movie-poster" />
                    <div className="list-movie-info">
                      <h4>{movie.title}</h4>
                      <p>{movie.release_date?.split('-')[0]}</p>
                      <span className="status-badge" style={{
                        background: statusInfo(movie.status).color
                      }}>
                        {statusInfo(movie.status).icon} {statusInfo(movie.status).label}
                      </span>
                    </div>
                    {activeList.isCustom && (
                      <button className="remove-from-list-btn" onClick={(e) => { e.stopPropagation(); removeFromCustomList(movie.id) }}>✕</button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="empty-list"><p>Bir liste seç</p></div>
        )}
      </div>
    </div>
  )
}

export default ListsPage