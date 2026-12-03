import { useRef, useState } from 'react'

// Uygulamanın localStorage'da tuttuğu tüm veriler
const BACKUP_KEYS = {
  myList: 'Filmlerim',
  customLists: 'Özel listeler',
  reviews: 'Yorumlar',
  privateNotes: 'Gizli notlar',
  yearlyGoals: 'Yıllık hedefler',
  profile: 'Profil (ad ve avatar)',
}

const readKey = (key) => {
  try { return JSON.parse(localStorage.getItem(key) || 'null') } catch { return null }
}

function BackupBox() {
  const fileInput = useRef(null)
  const [message, setMessage] = useState(null) // { type: 'ok' | 'error', text }

  const downloadBackup = () => {
    const data = {}
    Object.keys(BACKUP_KEYS).forEach(key => {
      const value = readKey(key)
      if (value !== null) data[key] = value
    })
    const backup = { app: 'movieapp', version: 1, createdAt: new Date().toISOString(), data }
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    const pad = n => String(n).padStart(2, '0')
    const d = new Date()
    a.href = url
    a.download = `movieapp-yedek-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.json`
    a.click()
    URL.revokeObjectURL(url)
    const count = Array.isArray(data.myList) ? data.myList.length : 0
    setMessage({ type: 'ok', text: `Yedek indirildi (${count} film).` })
  }

  const restoreBackup = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = '' // aynı dosya tekrar seçilebilsin
    if (!file) return
    try {
      const backup = JSON.parse(await file.text())
      if (backup?.app !== 'movieapp' || typeof backup.data !== 'object' || backup.data === null) {
        throw new Error('format')
      }
      const data = backup.data
      if (data.myList !== undefined && !Array.isArray(data.myList)) throw new Error('format')

      const filmCount = Array.isArray(data.myList) ? data.myList.length : 0
      const date = backup.createdAt ? new Date(backup.createdAt).toLocaleString('tr-TR') : 'bilinmeyen tarih'
      const ok = window.confirm(
        `${date} tarihli yedek (${filmCount} film) yüklenecek.\n\n` +
        'Şu anki verilerin bu yedekle DEĞİŞTİRİLECEK. Devam edilsin mi?\n\n' +
        '(İstersen önce "Yedeği indir" ile mevcut hâlini kaydedebilirsin.)'
      )
      if (!ok) return

      Object.keys(BACKUP_KEYS).forEach(key => {
        if (data[key] !== undefined) localStorage.setItem(key, JSON.stringify(data[key]))
        // Eski yedeklerde profil olmayabilir: o durumda mevcut profili koru
        else if (key !== 'profile') localStorage.removeItem(key)
      })
      // Tüm sayfalar yeni veriyi okusun
      window.location.reload()
    } catch {
      setMessage({ type: 'error', text: 'Bu dosya geçerli bir movieapp yedeği değil.' })
    }
  }

  return (
    <div className="backup-box note-card">
      <h3>💾 Yedekleme</h3>
      <p className="muted-hint">
        Verilerin sadece bu tarayıcıda saklanıyor. Ara sıra yedek indirirsen tarayıcı verisi silinse ya da
        başka bir bilgisayara geçsen de geri yükleyebilirsin.
      </p>
      <p className="muted-hint" style={{ fontSize: '0.75rem' }}>
        Yedeğe dahil: {Object.values(BACKUP_KEYS).join(', ')}.
      </p>
      <div className="backup-actions">
        <button className="save-note-btn" onClick={downloadBackup}>⬇️ Yedeği indir</button>
        <button className="btn-back" style={{ margin: 0 }} onClick={() => fileInput.current?.click()}>
          📂 Yedekten yükle
        </button>
        <input ref={fileInput} type="file" accept=".json,application/json" onChange={restoreBackup} hidden />
      </div>
      {message && (
        <p className={message.type === 'ok' ? 'saved-hint' : 'backup-error'}>
          {message.type === 'ok' ? '✓ ' : '⚠️ '}{message.text}
        </p>
      )}
    </div>
  )
}

export default BackupBox
