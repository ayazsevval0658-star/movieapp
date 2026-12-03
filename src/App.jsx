import { useState } from 'react'
import Sidebar from './components/Sidebar'
import HomePage from './pages/HomePage'
import ExplorePage from './pages/ExplorePage'
import ReviewPage from './pages/ReviewPage'
import ProfilePage from './pages/ProfilePage'
import './App.css'
import ListsPage from './pages/ListsPage'

function App() {
  const [activePage, setActivePage] = useState('home')
  const [darkMode, setDarkMode] = useState(true)

  const renderPage = () => {
    switch(activePage) {
      case 'lists': return <ListsPage />
      case 'home': return <HomePage />
      case 'explore': return <ExplorePage />
      case 'review': return <ReviewPage />
      case 'profile': return <ProfilePage />
      default: return <HomePage />
    }
  }

  return (
    <div className={`app ${darkMode ? 'dark' : 'light'}`}>
      <Sidebar activePage={activePage} setActivePage={setActivePage} darkMode={darkMode} setDarkMode={setDarkMode} />
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  )
}

export default App