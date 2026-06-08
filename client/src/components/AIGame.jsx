import { useState, useEffect } from 'react'
import { gameData } from '../data/gameData'
import { useAudio } from '../hooks/useAudio'

function AIGame({ difficulty, onBackToMenu }) {
  const { playSelectSound, playEventSound, playWinSound, playLoseSound, playTemperatureUpSound, playTemperatureDownSound, stopBackgroundMusic } = useAudio()
  const [gameState, setGameState] = useState('selecting') // selecting, room_selected, event, result, gameover
  const [playerTemp, setPlayerTemp] = useState(37)
  const [aiTemp, setAiTemp] = useState(37)
  const [currentRound, setCurrentRound] = useState(1)
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [aiSelectedRoom, setAiSelectedRoom] = useState(null)
  const [playerEvent, setPlayerEvent] = useState(null)
  const [aiEvent, setAiEvent] = useState(null)
  const [countdown, setCountdown] = useState(60)
  const [eventCountdown, setEventCountdown] = useState(10)
  const [winner, setWinner] = useState(null)
  const [history, setHistory] = useState([])

  // AI选择房间逻辑 - 完全随机（因为房间没有类型了）
  const selectAIRoom = () => {
    const rooms = gameData.rooms
    return rooms[Math.floor(Math.random() * rooms.length)]
  }

  // 随机选择事件
  const selectRandomEvent = (room) => {
    const events = room.events
    const random = Math.random() * 100
    let cumulative = 0

    // 根据概率选择事件
    const eventPool = events.filter(event => {
      if (event.change === 0) cumulative += 10
      else if (Math.abs(event.change) === 1) cumulative += 40
      else if (Math.abs(event.change) === 2) cumulative += 35
      else if (Math.abs(event.change) === 3) cumulative += 20
      else cumulative += 5
      return random <= cumulative
    })

    // 如果没有匹配到，随机选择一个
    return eventPool.length > 0 
      ? eventPool[Math.floor(Math.random() * eventPool.length)]
      : events[Math.floor(Math.random() * events.length)]
  }

  // 处理房间选择
  const handleRoomSelect = (room) => {
    if (gameState !== 'selecting') return

    playSelectSound()
    setSelectedRoom(room)
    const aiRoom = selectAIRoom()
    setAiSelectedRoom(aiRoom)

    // 先显示选择的房间，然后触发事件
    setGameState('room_selected')
    setEventCountdown(3)
  }

  // 触发事件（在显示房间选择后）
  const triggerEvents = () => {
    const playerE = selectRandomEvent(selectedRoom)
    const aiE = selectRandomEvent(aiSelectedRoom)

    setPlayerEvent(playerE)
    setAiEvent(aiE)

    // 更新温度
    const newPlayerTemp = Math.max(0, Math.min(50, playerTemp + playerE.change))
    const newAiTemp = Math.max(0, Math.min(50, aiTemp + aiE.change))

    setPlayerTemp(newPlayerTemp)
    setAiTemp(newAiTemp)

    // 播放温度变化音效
    if (playerE.change > 0) playTemperatureUpSound()
    else if (playerE.change < 0) playTemperatureDownSound()

    playEventSound()

    // 记录历史
    setHistory([...history, {
      round: currentRound,
      playerRoom: selectedRoom.name,
      aiRoom: aiSelectedRoom.name,
      playerEvent: playerE.text,
      aiEvent: aiE.text,
      playerChange: playerE.change,
      aiChange: aiE.change,
      playerTemp: newPlayerTemp,
      aiTemp: newAiTemp
    }])

    setGameState('event')
    setEventCountdown(25)
  }

  // 检查游戏结束
  const checkGameOver = () => {
    if (playerTemp <= 25) {
      setWinner('ai')
      setGameState('gameover')
      playLoseSound()
      return true
    }
    if (playerTemp >= 42) {
      setWinner('ai')
      setGameState('gameover')
      playLoseSound()
      return true
    }
    if (aiTemp <= 25) {
      setWinner('player')
      setGameState('gameover')
      playWinSound()
      return true
    }
    if (aiTemp >= 42) {
      setWinner('player')
      setGameState('gameover')
      playWinSound()
      return true
    }
    if (currentRound >= 8) {
      // 8轮结束，比较谁更接近37℃
      const playerDiff = Math.abs(playerTemp - 37)
      const aiDiff = Math.abs(aiTemp - 37)
      if (playerDiff < aiDiff) {
        setWinner('player')
        playWinSound()
      } else if (aiDiff < playerDiff) {
        setWinner('ai')
        playLoseSound()
      } else {
        setWinner('draw')
      }
      setGameState('gameover')
      return true
    }
    return false
  }

  // 倒计时处理
  useEffect(() => {
    let interval
    if (gameState === 'selecting' && countdown > 0) {
      interval = setInterval(() => {
        setCountdown(prev => prev - 1)
      }, 1000)
    } else if (gameState === 'selecting' && countdown === 0) {
      // 超时随机选择
      const randomRoom = gameData.rooms[Math.floor(Math.random() * gameData.rooms.length)]
      handleRoomSelect(randomRoom)
    }

    return () => clearInterval(interval)
  }, [gameState, countdown])

  // 事件倒计时处理
  useEffect(() => {
    let interval
    if (gameState === 'room_selected' && eventCountdown > 0) {
      interval = setInterval(() => {
        setEventCountdown(prev => prev - 1)
      }, 1000)
    } else if (gameState === 'room_selected' && eventCountdown === 0) {
      // 自动触发事件
      triggerEvents()
    } else if (gameState === 'event' && eventCountdown > 0) {
      interval = setInterval(() => {
        setEventCountdown(prev => prev - 1)
      }, 1000)
    } else if (gameState === 'event' && eventCountdown === 0) {
      // 自动确认
      handleConfirmEvent()
    }

    return () => clearInterval(interval)
  }, [gameState, eventCountdown])

  // 确认事件，进入下一轮
  const handleConfirmEvent = () => {
    if (checkGameOver()) return

    setCurrentRound(prev => prev + 1)
    setGameState('selecting')
    setSelectedRoom(null)
    setAiSelectedRoom(null)
    setPlayerEvent(null)
    setAiEvent(null)
    setCountdown(60)
    setEventCountdown(25)
  }

  // 获取温度条颜色
  const getTempColor = (temp) => {
    if (temp <= 25) return 'bg-blue-600'
    if (temp >= 42) return 'bg-red-600'
    if (temp > 37) return 'bg-orange-500'
    if (temp < 37) return 'bg-cyan-500'
    return 'bg-green-500'
  }

  // 获取温度条宽度
  const getTempWidth = (temp) => {
    const min = 20
    const max = 47
    const percentage = ((temp - min) / (max - min)) * 100
    return Math.max(5, Math.min(100, percentage))
  }

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 p-3 overflow-hidden">
      {/* 顶部信息栏 */}
      <div className="flex justify-between items-center mb-3 bg-black/30 backdrop-blur-sm rounded-xl p-3 border border-purple-500/30">
        <button
          onClick={onBackToMenu}
          className="text-gray-400 hover:text-white transition-colors flex items-center gap-2 text-sm"
        >
          <span>←</span> 返回菜单
        </button>
        <div className="text-cyan-400 font-bold text-lg">
          第 {currentRound} / 8 轮
        </div>
        <div className="text-pink-500 font-bold text-lg">
          {gameState === 'selecting' && `⏱️ ${countdown}s`}
        </div>
      </div>

      {/* 水平布局：左边玩家，右边对手 */}
      <div className="grid grid-cols-2 gap-4 mb-3 h-[calc(100vh-140px)]">
        {/* 玩家 */}
        <div className="bg-gradient-to-br from-blue-900/50 to-cyan-900/50 backdrop-blur-sm rounded-2xl p-4 border-2 border-cyan-500/50 shadow-lg shadow-cyan-500/20 flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-10 h-10 bg-cyan-500 rounded-full flex items-center justify-center text-xl">👤</div>
            <div>
              <h3 className="text-cyan-400 font-bold text-lg">你</h3>
              <p className="text-gray-400 text-xs">玩家</p>
            </div>
          </div>
          <div className="bg-black/40 rounded-xl p-3 mb-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-3xl font-bold text-white">{playerTemp.toFixed(1)}℃</span>
              <span className={`text-xs px-2 py-1 rounded-full ${playerTemp <= 25 ? 'bg-blue-600' : playerTemp >= 42 ? 'bg-red-600' : playerTemp > 37 ? 'bg-orange-500' : playerTemp < 37 ? 'bg-cyan-500' : 'bg-green-500'}`}>
                {playerTemp <= 25 ? '❄️ 危险' : playerTemp >= 42 ? '🔥 危险' : playerTemp > 37 ? '🌡️ 偏热' : playerTemp < 37 ? '❄️ 偏冷' : '✅ 正常'}
              </span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${getTempColor(playerTemp)}`}
                style={{ width: `${getTempWidth(playerTemp)}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>25℃</span>
              <span>37℃</span>
              <span>42℃</span>
            </div>
          </div>
          {selectedRoom && gameState === 'selecting' && (
            <div className="bg-cyan-500/20 rounded-xl p-2 border border-cyan-500/30 mb-3">
              <p className="text-cyan-400 text-xs mb-1">已选择房间</p>
              <div className="flex items-center gap-2">
                <span className="text-xl">{selectedRoom.icon}</span>
                <span className="font-bold text-white text-sm">{selectedRoom.name}</span>
              </div>
            </div>
          )}
          {gameState === 'event' && (
            <div className="flex-1 bg-black/40 rounded-xl p-4 border-2 border-cyan-500/50 flex flex-col relative overflow-hidden">
              <div className="absolute top-0 right-0 text-6xl opacity-10">👤</div>
              <div className="absolute bottom-0 left-0 text-4xl opacity-10">🌡️</div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-10 h-10 bg-cyan-500 rounded-full flex items-center justify-center text-xl">👤</div>
                  <h3 className="text-cyan-400 font-bold text-xl">你的事件</h3>
                </div>
                <p className="text-lg text-white mb-3 leading-relaxed">{playerEvent?.text}</p>
                <div className="flex items-center justify-between">
                  <div className={`text-3xl font-bold ${playerEvent?.change > 0 ? 'text-red-500' : playerEvent?.change < 0 ? 'text-blue-500' : 'text-gray-400'}`}>
                    {playerEvent?.change > 0 ? '+' : ''}{playerEvent?.change}℃
                  </div>
                  <div className="text-4xl opacity-30">
                    {playerEvent?.change > 0 ? '🔥' : playerEvent?.change < 0 ? '❄️' : '⚖️'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* AI */}
        <div className="bg-gradient-to-br from-red-900/50 to-pink-900/50 backdrop-blur-sm rounded-2xl p-4 border-2 border-pink-500/50 shadow-lg shadow-pink-500/20 flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center text-xl">🤖</div>
            <div>
              <h3 className="text-pink-400 font-bold text-lg">AI对手</h3>
              <p className="text-gray-400 text-xs">{difficulty === 'easy' ? '简单' : difficulty === 'medium' ? '中等' : '困难'}</p>
            </div>
          </div>
          <div className="bg-black/40 rounded-xl p-3 mb-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-3xl font-bold text-white">{aiTemp.toFixed(1)}℃</span>
              <span className={`text-xs px-2 py-1 rounded-full ${aiTemp <= 25 ? 'bg-blue-600' : aiTemp >= 42 ? 'bg-red-600' : aiTemp > 37 ? 'bg-orange-500' : aiTemp < 37 ? 'bg-cyan-500' : 'bg-green-500'}`}>
                {aiTemp <= 25 ? '❄️ 危险' : aiTemp >= 42 ? '🔥 危险' : aiTemp > 37 ? '🌡️ 偏热' : aiTemp < 37 ? '❄️ 偏冷' : '✅ 正常'}
              </span>
            </div>
            <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-500 ${getTempColor(aiTemp)}`}
                style={{ width: `${getTempWidth(aiTemp)}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>25℃</span>
              <span>37℃</span>
              <span>42℃</span>
            </div>
          </div>
          {aiSelectedRoom && gameState === 'selecting' && (
            <div className="bg-pink-500/20 rounded-xl p-2 border border-pink-500/30 mb-3">
              <p className="text-pink-400 text-xs mb-1">已选择房间</p>
              <div className="flex items-center gap-2">
                <span className="text-xl">{aiSelectedRoom.icon}</span>
                <span className="font-bold text-white text-sm">{aiSelectedRoom.name}</span>
              </div>
            </div>
          )}
          {gameState === 'event' && (
            <div className="flex-1 bg-black/40 rounded-xl p-4 border-2 border-pink-500/50 flex flex-col relative overflow-hidden">
              <div className="absolute top-0 right-0 text-6xl opacity-10">🤖</div>
              <div className="absolute bottom-0 left-0 text-4xl opacity-10">🌡️</div>
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center text-xl">🤖</div>
                  <h3 className="text-pink-400 font-bold text-xl">AI事件</h3>
                </div>
                <p className="text-lg text-white mb-3 leading-relaxed">{aiEvent?.text}</p>
                <div className="flex items-center justify-between">
                  <div className={`text-3xl font-bold ${aiEvent?.change > 0 ? 'text-red-500' : aiEvent?.change < 0 ? 'text-blue-500' : 'text-gray-400'}`}>
                    {aiEvent?.change > 0 ? '+' : ''}{aiEvent?.change}℃
                  </div>
                  <div className="text-4xl opacity-30">
                    {aiEvent?.change > 0 ? '🔥' : aiEvent?.change < 0 ? '❄️' : '⚖️'}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 房间选择 - 房屋平面图布局 */}
      {gameState === 'selecting' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-4 border-4 border-purple-600/50 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-purple-400 font-bold text-xl mb-4 text-center">🏠 选择你要进入的房间</h3>
            <div className="flex justify-center gap-8 mb-4">
              <div className="bg-gradient-to-br from-cyan-900/50 to-blue-900/50 rounded-xl px-6 py-3 border-2 border-cyan-500/50">
                <p className="text-cyan-400 text-xs mb-1">你的温度</p>
                <p className="text-2xl font-bold text-white">{playerTemp.toFixed(1)}℃</p>
              </div>
              <div className="bg-gradient-to-br from-pink-900/50 to-red-900/50 rounded-xl px-6 py-3 border-2 border-pink-500/50">
                <p className="text-pink-400 text-xs mb-1">AI温度</p>
                <p className="text-2xl font-bold text-white">{aiTemp.toFixed(1)}℃</p>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {gameData.rooms.map((room) => (
                <div
                  key={room.id}
                  onClick={() => handleRoomSelect(room)}
                  className={`relative bg-gradient-to-br from-gray-700 to-gray-800 rounded-lg p-3 cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-lg border-2 ${selectedRoom?.id === room.id ? 'border-cyan-500 shadow-lg shadow-cyan-500/30' : 'border-gray-600 hover:border-purple-500'}`}
                >
                  <div className="text-center">
                    <div className="text-3xl mb-1">{room.icon}</div>
                    <div className="font-bold text-white text-xs">{room.name}</div>
                  </div>
                  {selectedRoom?.id === room.id && (
                    <div className="absolute -top-1 -right-1 w-5 h-5 bg-cyan-500 rounded-full flex items-center justify-center text-xs">✓</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 显示选择的房间 */}
      {gameState === 'room_selected' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-black/60 backdrop-blur-sm rounded-2xl p-6 border border-purple-500/50 max-w-2xl w-full text-center">
            <h3 className="text-purple-400 font-bold text-2xl mb-6">🚪 双方已选择房间</h3>
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gradient-to-br from-cyan-900/50 to-blue-900/50 rounded-xl p-4 border-2 border-cyan-500/50">
                <p className="text-cyan-400 text-xs mb-2">你的房间</p>
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{selectedRoom?.icon}</span>
                  <div>
                    <p className="text-lg font-bold text-white">{selectedRoom?.name}</p>
                  </div>
                </div>
              </div>
              <div className="bg-gradient-to-br from-pink-900/50 to-red-900/50 rounded-xl p-4 border-2 border-pink-500/50">
                <p className="text-pink-400 text-xs mb-2">AI的房间</p>
                <div className="flex items-center gap-3">
                  <span className="text-4xl">{aiSelectedRoom?.icon}</span>
                  <div>
                    <p className="text-lg font-bold text-white">{aiSelectedRoom?.name}</p>
                  </div>
                </div>
              </div>
            </div>
            <p className="text-gray-400 mb-2">即将触发事件...</p>
            <p className="text-purple-400 font-bold text-2xl">{eventCountdown}s</p>
          </div>
        </div>
      )}

      {/* 确认按钮 */}
      {gameState === 'event' && (
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50">
          <button
            onClick={handleConfirmEvent}
            className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg shadow-purple-500/30"
          >
            确认进入下一轮 ({eventCountdown}s)
          </button>
        </div>
      )}

      {/* 游戏结束 */}
      {gameState === 'gameover' && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-black/60 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/50 max-w-2xl w-full text-center">
            <h2 className="text-4xl font-bold mb-6">
              {winner === 'player' && '🎉 你获胜了！'}
              {winner === 'ai' && '💀 你失败了...'}
              {winner === 'draw' && '🤝 平局！'}
            </h2>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-gradient-to-br from-cyan-900/50 to-blue-900/50 rounded-xl p-4 border-2 border-cyan-500/50">
                <h3 className="text-cyan-400 font-bold text-lg mb-2">你</h3>
                <p className="text-4xl font-bold text-white">{playerTemp.toFixed(1)}℃</p>
              </div>
              <div className="bg-gradient-to-br from-pink-900/50 to-red-900/50 rounded-xl p-4 border-2 border-pink-500/50">
                <h3 className="text-pink-400 font-bold text-lg mb-2">AI</h3>
                <p className="text-4xl font-bold text-white">{aiTemp.toFixed(1)}℃</p>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => {
                  setGameState('selecting')
                  setPlayerTemp(37)
                  setAiTemp(37)
                  setCurrentRound(1)
                  setSelectedRoom(null)
                  setAiSelectedRoom(null)
                  setPlayerEvent(null)
                  setAiEvent(null)
                  setCountdown(60)
                  setEventCountdown(10)
                  setWinner(null)
                  setHistory([])
                }}
                className="w-full px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg shadow-purple-500/30"
              >
                🔄 再来一局
              </button>
              <button
                onClick={onBackToMenu}
                className="w-full px-8 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold rounded-xl hover:from-cyan-700 hover:to-blue-700 transition-all duration-300 shadow-lg shadow-cyan-500/30"
              >
                🏠 返回菜单
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AIGame
