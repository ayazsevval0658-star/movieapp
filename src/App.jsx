import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Onboarding from './components/Onboarding'
import HomePage from './pages/HomePage'
import ExplorePage from './pages/ExplorePage'
import ReviewPage from './pages/ReviewPage'
import ProfilePage from './pages/ProfilePage'
import ListsPage from './pages/ListsPage'
import { getProfile } from './utils/profile'
import './App.css'

function App() {
  const [activePage, setActivePage] = useState('home')
  const [darkMode, setDarkMode] = useState(true)
  const [profile, setProfile] = useState(getProfile)

  const renderPage = () => {
    switch (activePage) {
      case 'lists': return <ListsPage />
      case 'home': return <HomePage profile={profile} />
      case 'explore': return <ExplorePage />
      case 'review': return <ReviewPage />
      case 'profile': return <ProfilePage profile={profile} onProfileChange={setProfile} />
      default: return <HomePage profile={profile} />
    }
  }

  return (
    <div className={`app ${darkMode ? 'dark' : 'light'}`}>
      {!profile ? (
        <Onboarding onDone={setProfile} />
      ) : (
        <>
          <Sidebar activePage={activePage} setActivePage={setActivePage} darkMode={darkMode} setDarkMode={setDarkMode} />
          <main className="main-content">
            {renderPage()}
          </main>
        </>
      )}
    </div>
  )
}

export default App
