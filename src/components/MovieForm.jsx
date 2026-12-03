import { useState } from 'react'

function MovieForm({ movie, onAdd, onUpdate, onClose }) {
  const [form, setForm] = useState({
    title: movie?.title || '',
    overview: movie?.overview || '',
    poster: movie?.poster || '',
    rating: movie?.rating || '0',
    myRating: movie?.myRating || 0,
    status: movie?.status || 'izlenecek',
    note: movie?.note || ''
  })

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.title) return
    if (movie) {
      onUpdate({ ...movie, ...form })
    } else {
      onAdd(form)
    }
  }

  return (
    <div className="modal-overlay">
      <div className="modal">
        <h2>{movie ? '✏️ Filmi Düzenle' : '➕ Yeni Film Ekle'}</h2>
        <form onSubmit={handleSubmit}>
          <input name="title" placeholder="Film Adı *" value={form.title} onChange={handleChange} required />
          <textarea name="overview" placeholder="Açıklama" value={form.overview} onChange={handleChange} />
          <input name="poster" placeholder="Poster URL (opsiyonel)" value={form.poster} onChange={handleChange} />
          <input name="rating" placeholder="TMDB Puanı" value={form.rating} onChange={handleChange} />
          <select name="status" value={form.status} onChange={handleChange}>
            <option value="izlenecek">📌 İzlenecek</option>
            <option value="izlendi">✅ İzlendi</option>
            <option value="favori">❤️ Favori</option>
          </select>
          <textarea name="note" placeholder="Notum" value={form.note} onChange={handleChange} />
          <div className="form-actions">
            <button type="submit" className="btn-save">💾 Kaydet</button>
            <button type="button" onClick={onClose} className="btn-cancel">İptal</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default MovieForm