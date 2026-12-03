function Sidebar({ activePage, setActivePage, darkMode, setDarkMode }) {
const menuItems = [
  { id: 'home', icon: '🏠', label: 'Ana Sayfa' },
  { id: 'explore', icon: '🔍', label: 'Keşfet' },
  { id: 'lists', icon: '📋', label: 'Listelerim' },
  { id: 'review', icon: '💬', label: 'Yorumla' },
  { id: 'profile', icon: '👤', label: 'Kişisel' },
]

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>🎬 Movie App</h1>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map(item => (
          <button
            key={item.id}
            className={`nav-item ${activePage === item.id ? 'active' : ''}`}
            onClick={() => setActivePage(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <button className="dark-toggle" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? '☀️ Aydınlık' : '🌙 Karanlık'}
        </button>
      </div>
    </aside>
  )
}

export default Sidebar