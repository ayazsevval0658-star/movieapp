import { useState } from 'react'
import { POSTER_PLACEHOLDER } from '../utils/images'

function ReviewPage() {
  const [myList] = useState(() => JSON.parse(localStorage.getItem('myList') || '[]'))
  const [reviews, setReviews] = useState(() => JSON.parse(localStorage.getItem('reviews') || '[]'))
  const [selectedMovie, setSelectedMovie] = useState(null)
  const [reviewText, setReviewText] = useState('')
  const [rating, setRating] = useState(0)

  const saveReview = () => {
    if (!selectedMovie || !reviewText) return
    const newReview = {
      id: Date.now(),
      movieId: selectedMovie.id,
      movieTitle: selectedMovie.title,
      moviePoster: selectedMovie.poster,
      text: reviewText,
      rating,
      date: new Date().toLocaleDateString('tr-TR')
    }
    const updated = [newReview, ...reviews]
    setReviews(updated)
    localStorage.setItem('reviews', JSON.stringify(updated))
    setReviewText('')
    setRating(0)
    setSelectedMovie(null)
  }

  const deleteReview = (id) => {
    const updated = reviews.filter(r => r.id !== id)
    setReviews(updated)
    localStorage.setItem('reviews', JSON.stringify(updated))
  }

  return (
    <div className="page review-page">
      <h2 className="section-title">💬 Film Yorumla</h2>

      <div className="review-form">
        <select
          onChange={e => {
            const movie = myList.find(m => m.id === parseInt(e.target.value))
            setSelectedMovie(movie || null)
          }}
          value={selectedMovie ? selectedMovie.id : ''}
          className="review-select"
        >
          <option value="" disabled>🎬 Film seç...</option>
          {myList.map(movie => (
            <option key={movie.id} value={movie.id}>{movie.title}</option>
          ))}
        </select>

        <div className="star-rating">
          <span>Puanın: </span>
          {[1,2,3,4,5].map(star => (
            <span
              key={star}
              className={`star ${star <= rating ? 'active' : ''}`}
              onClick={() => setRating(star)}
            >★</span>
          ))}
        </div>

        <textarea
          placeholder="Filmi yorumla..."
          value={reviewText}
          onChange={e => setReviewText(e.target.value)}
          className="review-textarea"
        />

        <button onClick={saveReview} className="btn-save-review">💾 Yorumu Kaydet</button>
      </div>

      <h2 className="section-title">📝 Yorumlarım</h2>

      {reviews.length === 0 ? (
        <p className="empty-msg">Henüz yorum yok. Bir film seç ve yorumla! 🎬</p>
      ) : (
        <div className="reviews-list">
          {reviews.map(review => (
            <div key={review.id} className="review-card">
              <img
                src={review.moviePoster || POSTER_PLACEHOLDER}
                alt={review.movieTitle}
                onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = POSTER_PLACEHOLDER }}
              />
              <div className="review-content">
                <h3>{review.movieTitle}</h3>
                <div className="review-stars">
                  {[1,2,3,4,5].map(s => (
                    <span key={s} className={`star ${s <= review.rating ? 'active' : ''}`}>★</span>
                  ))}
                </div>
                <p>{review.text}</p>
                <span className="review-date">📅 {review.date}</span>
                <button onClick={() => deleteReview(review.id)} className="btn-delete-review">🗑️ Sil</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ReviewPage