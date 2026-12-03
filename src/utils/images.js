// Afişi / fotoğrafı olmayan filmler ve oyuncular için yer tutucu görsel
const placeholder = (emoji) =>
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="300" viewBox="0 0 200 300">` +
    `<rect width="200" height="300" fill="#2d1b4e"/>` +
    `<text x="100" y="165" font-size="64" text-anchor="middle">${emoji}</text>` +
    `</svg>`
  )

export const POSTER_PLACEHOLDER = placeholder('🎬')
export const PERSON_PLACEHOLDER = placeholder('👤')

// TMDB görsel adresi üretir; yol yoksa yer tutucuyu döndürür
export const tmdbImage = (path, size = 'w300', fallback = POSTER_PLACEHOLDER) =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : fallback

// Listeye kaydedilmiş bir filmin afişi: önce poster_path, yoksa kayıtlı tam adres (poster)
export const listPoster = (movie, size = 'w185') => {
  if (movie.poster_path) return tmdbImage(movie.poster_path, size)
  if (movie.poster && !/(null|undefined)$/.test(movie.poster)) return movie.poster
  return POSTER_PLACEHOLDER
}
