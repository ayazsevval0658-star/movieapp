const K = process.argv[2], B = 'https://api.themoviedb.org/3'
const j = u => fetch(u).then(r => r.json())
for (const src of ['/movie/popular', '/trending/movie/week']) {
  const list = (await j(`${B}${src}?api_key=${K}&language=tr-TR`)).results
  let has = 0, rows = []
  for (const m of list) {
    const w = (await j(`${B}/movie/${m.id}/watch/providers?api_key=${K}`)).results
    const tr = w.TR
    if (tr && (tr.flatrate || tr.rent || tr.buy)) has++
    rows.push(`${m.title.slice(0,30).padEnd(30)} TR:${tr ? Object.keys(tr).filter(k=>k!=='link').join('+') || 'sadece link' : 'YOK'}  (US:${w.US ? 'var' : 'yok'}, ülke sayısı:${Object.keys(w).length})`)
  }
  console.log(`\n${src}: ${has}/${list.length} filmde TR verisi var`); console.log(rows.slice(0,20).join('\n'))
}
