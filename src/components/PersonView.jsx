import { useState, useEffect } from 'react'
import { tmdb } from '../utils/tmdb'
import { tmdbImage, PERSON_PLACEHOLDER } from '../utils/images'
import AutoTranslate from './AutoTranslate'

const DEPARTMENTS = {
  Acting: 'Oyuncu', Directing: 'Yönetmen', Writing: 'Senarist', Production: 'Yapımcı',
  Sound: 'Müzik / Ses', Camera: 'Görüntü Yönetmeni', Editing: 'Kurgu', Art: 'Sanat Yönetmeni',
  'Costume & Make-Up': 'Kostüm ve Makyaj', 'Visual Effects': 'Görsel Efekt', Crew: 'Ekip', Lighting: 'Işık',
}

// Rol adlarındaki yaygın İngilizce ifadeleri Türkçeleştir (karakter adları özel isim olduğu için aynen kalır)
const trCharacter = (s) => (s || '')
  .replace(/\b(Self|Himself|Herself|Themselves)\b/g, 'Kendisi')
  .replace(/\(voice\)/gi, '(seslendirme)')
  .replace(/\(uncredited\)/gi, '(jenerikte yok)')
  .replace(/\(archive footage\)/gi, '(arşiv görüntüsü)')

const trPlace = (s) => (s || '')
  .replace(/,\s*(USA|U\.S\.A\.|United States( of America)?)\s*$/i, ', ABD')
  .replace(/,\s*(UK|United Kingdom)\s*$/i, ', Birleşik Krallık')
  .replace(/,\s*England\s*$/i, ', İngiltere')
  .replace(/,\s*Turkey\s*$/i, ', Türkiye')

// Bir oyuncunun bilgisi ve oynadığı filmler (detay penceresi içinde açılır)
function PersonView({ personId, onBack, onOpenMovie }) {
  const [person, setPerson] = useState(null)
  const [movies, setMovies] = useState([])
  const [showFullBio, setShowFullBio] = useState(false)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const [trPerson, credits] = await Promise.all([
          tmdb(`/person/${personId}`, { language: 'tr-TR' }),
          tmdb(`/person/${personId}/movie_credits`, { language: 'tr-TR' }),
        ])
        // Türkçe biyografi yoksa İngilizcesini al
        let bio = trPerson.biography
        let bioLang = 'tr'
        if (!bio) {
          bio = (await tmdb(`/person/${personId}`, { language: 'en-US' })).biography
          bioLang = 'en'
        }
        if (cancelled) return
        const age = trPerson.birthday
          ? Math.floor((new Date(trPerson.deathday || Date.now()) - new Date(trPerson.birthday)) / (365.25 * 24 * 3600 * 1000))
          : null
        setPerson({ ...trPerson, biography: bio, bioLang, age })
        // Aynı film birden fazla rolle gelebilir: tekilleştir, popülerliğe göre sırala
        const seen = new Set()
        const list = credits.cast
          .filter(m => !seen.has(m.id) && seen.add(m.id))
          .sort((a, b) => b.popularity - a.popularity)
          .slice(0, 24)
        setMovies(list)
      } catch (err) { console.error(err) }
    }
    load()
    return () => { cancelled = true }
  }, [personId])

  if (!person) return <div className="loading">Yükleniyor... 🎬</div>

  const bio = person.biography || 'Biyografi bulunamadı.'
  const age = person.age

  return (
    <div className="person-view">
      <button className="btn-back" onClick={onBack}>← Filme dön</button>

      <div className="person-header">
        <img src={tmdbImage(person.profile_path, 'w300', PERSON_PLACEHOLDER)} alt={person.name} className="detail-poster" />
        <div className="detail-info">
          <h1>{person.name}</h1>
          <div className="detail-meta">
            {person.known_for_department && <span>🎭 {DEPARTMENTS[person.known_for_department] || person.known_for_department}</span>}
            {person.birthday && <span>🎂 {new Date(person.birthday).toLocaleDateString('tr-TR')}{age != null && !person.deathday ? ` (${age} yaşında)` : ''}</span>}
            {person.deathday && <span>🕊️ {new Date(person.deathday).toLocaleDateString('tr-TR')} ({age} yaşında)</span>}
            {person.place_of_birth && <span>📍 {trPlace(person.place_of_birth)}</span>}
          </div>
          {(() => {
            const shownBio = showFullBio || bio.length <= 500 ? bio : bio.slice(0, 500) + '...'
            return person.bioLang === 'en' && person.biography
              ? <AutoTranslate key={shownBio} text={shownBio} className="detail-overview" />
              : <p className="detail-overview">{shownBio}</p>
          })()}
          {bio.length > 500 && (
            <button className="link-btn" onClick={() => setShowFullBio(!showFullBio)}>
              {showFullBio ? 'Daha az göster' : 'Devamını oku'}
            </button>
          )}
        </div>
      </div>

      <div className="detail-section">
        <h2 className="section-title">🎬 Oynadığı Filmler</h2>
        <div className="similar-list person-movies">
          {movies.map(m => (
            <div key={m.id} className="rec-card" onClick={() => onOpenMovie(m.id)} style={{ cursor: 'pointer' }}>
              <img src={tmdbImage(m.poster_path, 'w200')} alt={m.title} />
              <p>{m.title}</p>
              {m.character && <p className="cast-char">{trCharacter(m.character)}</p>}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default PersonView
