import { useState } from 'react'
import MainMenu from './components/MainMenu'
import AIGame from './components/AIGame'
import FriendGame from './components/FriendGame'

function App() {
  const [currentScreen, setCurrentScreen] = useState('menu')
  const [gameMode, setGameMode] = useState(null)

  const handleStartAIGame = (difficulty) => {
    setGameMode({ type: 'ai', difficulty })
    setCurrentScreen('ai-game')
  }

  const handleStartFriendGame = () => {
    setGameMode({ type: 'friend' })
    setCurrentScreen('friend-game')
  }

  const handleBackToMenu = () => {
    setCurrentScreen('menu')
    setGameMode(null)
  }

  return (
    <div className="min-h-screen bg-dark-bg">
      {currentScreen === 'menu' && (
        <MainMenu 
          onStartAIGame={handleStartAIGame}
          onStartFriendGame={handleStartFriendGame}
        />
      )}
      {currentScreen === 'ai-game' && gameMode?.type === 'ai' && (
        <AIGame 
          difficulty={gameMode.difficulty}
          onBackToMenu={handleBackToMenu}
        />
      )}
      {currentScreen === 'friend-game' && gameMode?.type === 'friend' && (
        <FriendGame 
          onBackToMenu={handleBackToMenu}
        />
      )}
    </div>
  )
}

export default App
