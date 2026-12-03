function SearchBar({ searchQuery, setSearchQuery, onSearch, onReset }) {
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') onSearch()
  }

  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder="🔍 Film ara..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        onKeyDown={handleKeyDown}
      />
      <button onClick={onSearch} className="btn-search">Ara</button>
      <button onClick={onReset} className="btn-reset">🏠 Popüler</button>
    </div>
  )
}

export default SearchBar