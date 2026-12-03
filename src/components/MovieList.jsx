import MovieCard from './MovieCard'

function MovieList({ movies, onDelete, onEdit, onUpdate }) {
  if (movies.length === 0) {
    return <div className="empty">Henüz film yok. Film ekle veya ara! 🎬</div>
  }

  return (
    <div className="movie-grid">
      {movies.map(movie => (
        <MovieCard
          key={movie.id}
          movie={movie}
          onDelete={onDelete}
          onEdit={onEdit}
          onUpdate={onUpdate}
        />
      ))}
    </div>
  )
}

export default MovieList