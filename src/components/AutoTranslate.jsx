import { useState, useEffect } from 'react'
import { translateToTurkish } from '../utils/translate'

// İngilizce bir metni otomatik Türkçeye çevirip gösterir.
// Çeviri olmazsa orijinali ve bir Google Translate bağlantısını gösterir.
function AutoTranslate({ text, from = 'en', as: Tag = 'p', className }) {
  const [translated, setTranslated] = useState(null)
  const [failed, setFailed] = useState(false)
  const [showOriginal, setShowOriginal] = useState(false)

  useEffect(() => {
    let cancelled = false
    translateToTurkish(text, from)
      .then(t => { if (!cancelled) { setTranslated(t); setFailed(false) } })
      .catch(() => { if (!cancelled) setFailed(true) })
    // Metin değişince bileşen key ile yeniden oluşturulur, burada sadece iptal yeterli
    return () => { cancelled = true }
  }, [text, from])

  const loading = !translated && !failed
  const shown = translated && !showOriginal ? translated : text

  return (
    <>
      <Tag className={className} style={loading ? { opacity: 0.6 } : undefined}>{shown}</Tag>
      <p className="translate-note">
        {loading && '🌐 Türkçeye çevriliyor...'}
        {translated && (
          <>
            🌐 {showOriginal ? 'Orijinal metin' : 'Otomatik çeviri'} ·{' '}
            <button className="link-btn" onClick={() => setShowOriginal(!showOriginal)}>
              {showOriginal ? 'Türkçesini göster' : 'Orijinalini göster'}
            </button>
          </>
        )}
        {failed && (
          <>
            Otomatik çeviri şu an yapılamadı ·{' '}
            <a
              href={`https://translate.google.com/?sl=${from}&tl=tr&op=translate&text=${encodeURIComponent(text.slice(0, 4000))}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Google Translate'te aç
            </a>
          </>
        )}
      </p>
    </>
  )
}

export default AutoTranslate
