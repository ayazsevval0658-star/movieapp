// İngilizce metinleri Türkçeye çevirir (MyMemory ücretsiz çeviri servisi).
// Anahtarsız kullanımda günlük ~5000 karakter sınırı var; bu yüzden çeviriler
// tarayıcıda saklanır ve aynı metin bir daha çevrilmez.

const CACHE_KEY = 'translationCache'
const MAX_CACHE = 300
const CHUNK = 450 // servis istek başına ~500 bayt kabul ediyor

const readCache = () => {
  try { return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') } catch { return {} }
}

const writeCache = (key, value) => {
  try {
    const cache = readCache()
    cache[key] = value
    const keys = Object.keys(cache)
    if (keys.length > MAX_CACHE) keys.slice(0, keys.length - MAX_CACHE).forEach(k => delete cache[k])
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
  } catch { /* depolama doluysa önbelleksiz devam et */ }
}

// Basit ve hızlı bir metin özeti (önbellek anahtarı için)
const hash = (s) => {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return `${s.length}:${h}`
}

// Metni cümle sınırlarından ~450 karakterlik parçalara böler
const splitText = (text) => {
  const sentences = text.match(/[^.!?\n]+[.!?]*[\s\n]*/g) || [text]
  const chunks = []
  let current = ''
  for (const s of sentences) {
    if ((current + s).length > CHUNK && current) { chunks.push(current); current = '' }
    if (s.length > CHUNK) {
      for (let i = 0; i < s.length; i += CHUNK) chunks.push(s.slice(i, i + CHUNK))
    } else current += s
  }
  if (current) chunks.push(current)
  return chunks
}

export const translateToTurkish = async (text, from = 'en') => {
  const clean = (text || '').trim()
  if (!clean) return ''
  const key = hash(`${from}|${clean}`)
  const cached = readCache()[key]
  if (cached) return cached

  const parts = []
  for (const chunk of splitText(clean)) {
    const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(chunk)}&langpair=${from}%7Ctr`
    const res = await fetch(url)
    const data = await res.json()
    const out = data?.responseData?.translatedText
    if (data?.responseStatus !== 200 || !out || /MYMEMORY WARNING|QUERY LENGTH LIMIT/i.test(out)) {
      throw new Error(data?.responseDetails || 'Çeviri yapılamadı')
    }
    parts.push(out)
  }
  const result = parts.join(' ').replace(/\s+/g, ' ').trim()
  writeCache(key, result)
  return result
}
