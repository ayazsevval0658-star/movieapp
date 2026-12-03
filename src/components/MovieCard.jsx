function MovieCard({ movie, onDelete, onEdit, onUpdate }) {
  const handleStatus = (e) => {
    onUpdate({ ...movie, status: e.target.value })
  }

  const handleRating = (rating) => {
    onUpdate({ ...movie, myRating: rating })
  }

  return (
    <div className="movie-card">
      <img src={movie.poster} alt={movie.title} className="movie-poster" />
      <div className="movie-info">
        <h3>{movie.title}</h3>
        <p className="overview">{movie.overview?.slice(0, 100)}...</p>
        <p className="tmdb-rating">⭐ TMDB: {movie.rating}</p>

        <div className="my-rating">
          <span>Puanım: </span>
          {[1,2,3,4,5].map(star => (
            <span
              key={star}
              onClick={() => handleRating(star)}
              className={star <= movie.myRating ? 'star active' : 'star'}
            >★</span>
          ))}
        </div>

        <select value={movie.status} onChange={handleStatus} className="status-select">
          <option value="izlenecek">📌 İzlenecek</option>
          <option value="izlendi">✅ İzlendi</option>
          <option value="favori">❤️ Favori</option>
        </select>

        <div className="card-actions">
          <button onClick={() => onEdit(movie)} className="btn-edit">✏️ Düzenle</button>
          <button onClick={() => onDelete(movie.id)} className="btn-delete">🗑️ Sil</button>
        </div>
      </div>
    </div>
  )
}

export default MovieCard