import { useState, useEffect } from 'react'
import axios from 'axios'
import MovieDetailPage from './MovieDetailPage'
import { tmdbImage } from '../utils/images'
import { STATUSES, statusInfo, setMovieStatus } from '../utils/myList'

const API_KEY = '150acbaeb298231809fed6aa6f634df0'
const API_URL = 'https://api.themoviedb.org/3'

const GENRES = [
  { id: 28, name: '💥 Aksiyon' },
  { id: 35, name: '😂 Komedi' },
  { id: 18, name: '🎭 Drama' },
  { id: 27, name: '👻 Korku' },
  { id: 10749, name: '❤️ Romantik' },
  { id: 878, name: '🚀 Bilim Kurgu' },
  { id: 16, name: '🎨 Animasyon' },
  { id: 53, name: '😰 Gerilim' },
]

function ExplorePage() {
  const [movies, setMovies] = useState([])
  const [trending, setTrending] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedGenre, setSelectedGenre] = useState(null)
  const [activeTab, setActiveTab] = useState('popular')
  const [myList, setMyList] = useState(() => JSON.parse(localStorage.getItem('myList') || '[]'))
  const [selectedMovieId, setSelectedMovieId] = useState(null)

  useEffect(() => {
    fetchMovies()
    fetchTrending()
  }, [])

  useEffect(() => {
    if (selectedGenre) fetchByGenre(selectedGenre)
    else fetchMovies()
  }, [selectedGenre])

  const fetchMovies = async () => {
    try {
      const res = await axios.get(`${API_URL}/movie/popular?api_key=${API_KEY}&language=tr-TR`)
      setMovies(res.data.results)
    } catch (err) { console.error(err) }
  }

  const fetchTrending = async () => {
    try {
      const res = await axios.get(`${API_URL}/trending/movie/week?api_key=${API_KEY}&language=tr-TR`)
      setTrending(res.data.results.slice(0, 10))
    } catch (err) { console.error(err) }
  }

  const fetchByGenre = async (genreId) => {
    try {
      const res = await axios.get(`${API_URL}/discover/movie?api_key=${API_KEY}&language=tr-TR&with_genres=${genreId}&sort_by=popularity.desc`)
      setMovies(res.data.results)
    } catch (err) { console.error(err) }
  }

  const handleSearch = async () => {
    setActiveTab('popular')
    if (!searchQuery.trim()) return fetchMovies()
    try {
      const res = await axios.get(`${API_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(searchQuery.trim())}&language=tr-TR`)
      setMovies(res.data.results)
    } catch (err) { console.error(err) }
  }

  const addToList = (e, movie, status) => {
    e.stopPropagation()
    setMyList(setMovieStatus(movie, status))
  }

  // Kartın altındaki hızlı düğmeler: aynı düğmeye tekrar basmak işareti kaldırır
  const quickToggle = (e, movie, status) => {
    e.stopPropagation()
    const entry = myList.find(m => m.id === movie.id)
    if (entry?.status === status) {
      if ((entry.myRating > 0 || entry.note) &&
          !window.confirm(`"${movie.title}" listenden çıkarılsın mı? Verdiğin puan ve not da silinecek.`)) return
      setMyList(setMovieStatus(movie, null))
    } else {
      setMyList(setMovieStatus(movie, status))
    }
  }

  const getStatus = (id) => myList.find(m => m.id === id)?.status || ''

  const displayMovies = activeTab === 'trending' ? trending : movies

  return (
    <div className="page explore-page">
      {selectedMovieId && (
        <MovieDetailPage
          movieId={selectedMovieId}
          onClose={() => {
            setSelectedMovieId(null)
            setMyList(JSON.parse(localStorage.getItem('myList') || '[]'))
          }}
        />
      )}

      <div className="search-bar">
        <input
          type="text"
          placeholder="🔍 Film ara..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
        />
        <button onClick={handleSearch} className="btn-search">Ara</button>
      </div>

      <div className="tabs">
        <button className={activeTab === 'popular' ? 'tab active' : 'tab'} onClick={() => { setActiveTab('popular'); setSelectedGenre(null); fetchMovies() }}>🔥 Popüler</button>
        <button className={activeTab === 'trending' ? 'tab active' : 'tab'} onClick={() => { setActiveTab('trending'); setSelectedGenre(null) }}>📈 Trend</button>
      </div>

      <div className="genre-list">
        {GENRES.map(g => (
          <button
            key={g.id}
            className={`genre-btn ${selectedGenre === g.id ? 'active' : ''}`}
            onClick={() => { setSelectedGenre(g.id); setActiveTab('popular') }}
          >
            {g.name}
          </button>
        ))}
      </div>

      <div className="movie-grid">
        {displayMovies.map(movie => (
          <div
            key={movie.id}
            className="movie-card"
            onClick={() => setSelectedMovieId(movie.id)}
          >
            <div className="card-img-wrapper">
              <img
                src={tmdbImage(movie.poster_path)}
                alt={movie.title}
                className="movie-poster"
              />
              {getStatus(movie.id) && (
                <span className="card-status-badge" style={{ background: statusInfo(getStatus(movie.id)).color }}>
                  {statusInfo(getStatus(movie.id)).icon} {statusInfo(getStatus(movie.id)).label}
                </span>
              )}
              <div className="card-hover">
                <p>{movie.overview?.slice(0, 100)}...</p>
                <p>⭐ {movie.vote_average?.toFixed(1)}</p>
                <div className="status-buttons">
                  {STATUSES.map(({ value: s, icon, label }) => (
                    <button
                      key={s}
                      className={`btn-status ${getStatus(movie.id) === s ? 'active' : ''}`}
                      onClick={(e) => addToList(e, movie, s)}
                    >
                      {icon} {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <p className="movie-title">{movie.title}</p>
            <div className="quick-actions">
              <button
                className={`quick-btn ${getStatus(movie.id) === 'izlendi' ? 'active watched' : ''}`}
                onClick={(e) => quickToggle(e, movie, 'izlendi')}
                aria-pressed={getStatus(movie.id) === 'izlendi'}
              >
                {getStatus(movie.id) === 'izlendi' ? '✅ İzledim' : '✓ İzledim'}
              </button>
              <button
                className={`quick-btn ${getStatus(movie.id) === 'izlenecek' ? 'active' : ''}`}
                onClick={(e) => quickToggle(e, movie, 'izlenecek')}
                aria-pressed={getStatus(movie.id) === 'izlenecek'}
                title="İzlenecekler listeme ekle"
              >
                📌 {getStatus(movie.id) === 'izlenecek' ? 'Listede' : 'İzleyeceğim'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ExplorePage