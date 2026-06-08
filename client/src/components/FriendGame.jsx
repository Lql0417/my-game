import { useState, useEffect, useRef } from 'react'
import { io } from 'socket.io-client'
import { gameData } from '../data/gameData'

function FriendGame({ onBackToMenu }) {
  const socketRef = useRef(null)
  const [gameState, setGameState] = useState('lobby') // lobby, waiting, ready, selecting, room_selected, event, result, gameover
  const [roomCode, setRoomCode] = useState('')
  const [playerId, setPlayerId] = useState(null)
  const [isHost, setIsHost] = useState(false)
  const [opponentReady, setOpponentReady] = useState(false)
  const [playerReady, setPlayerReady] = useState(false)
  const [playerTemp, setPlayerTemp] = useState(37)
  const [opponentTemp, setOpponentTemp] = useState(37)
  const [currentRound, setCurrentRound] = useState(1)
  const [selectedRoom, setSelectedRoom] = useState(null)
  const [opponentRoom, setOpponentRoom] = useState(null)
  const [playerEvent, setPlayerEvent] = useState(null)
  const [opponentEvent, setOpponentEvent] = useState(null)
  const [countdown, setCountdown] = useState(60)
  const [eventCountdown, setEventCountdown] = useState(10)
  const [winner, setWinner] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    // 初始化 socket 连接
    if (!socketRef.current) {
      socketRef.current = io('https://my-game-1-hf2y.onrender.com', {
        transports: ['websocket']
      })
    }

    const socket = socketRef.current

    // 连接成功
    socket.on('connect', () => {
      setPlayerId(socket.id)
    })

    // 房间创建成功
    socket.on('room_created', (code) => {
      setRoomCode(code)
      setIsHost(true)
      setGameState('waiting')
    })

    // 加入房间成功
    socket.on('room_joined', (data) => {
      setRoomCode(data.code)
      setIsHost(false)
      setGameState('waiting')
    })

    // 错误信息
    socket.on('error', (message) => {
      setErrorMessage(message)
      setTimeout(() => setErrorMessage(''), 3000)
    })

    // 玩家加入
    socket.on('player_joined', () => {
      // 对手加入房间
    })

    // 玩家准备状态更新
    socket.on('player_ready', (data) => {
      if (data.playerId !== playerId) {
        setOpponentReady(data.ready)
      }
    })

    // 游戏开始
    socket.on('game_start', () => {
      setGameState('selecting')
      setCurrentRound(1)
      setPlayerTemp(37)
      setOpponentTemp(37)
      setCountdown(30)
    })

    // 双方都选择了房间
    socket.on('rooms_selected', (data) => {
      const myRoom = gameData.rooms.find(r => r.id === data.rooms[playerId])
      const opponentRoom = gameData.rooms.find(r => r.id === data.rooms[data.opponentId])

      setSelectedRoom(myRoom)
      setOpponentRoom(opponentRoom)

      // 使用服务器发送的事件和温度数据
      setPlayerEvent(data.events[playerId])
      setOpponentEvent(data.events[data.opponentId])
      setPlayerTemp(data.temps[playerId])
      setOpponentTemp(data.temps[data.opponentId])

      // 先显示选择的房间
      setGameState('room_selected')
      setEventCountdown(3)
    })

    // 游戏结束
    socket.on('game_over', (data) => {
      setWinner(data.winner)
      setGameState('gameover')
    })

    // 下一轮
    socket.on('next_round', (round) => {
      setCurrentRound(round)
      setGameState('selecting')
      setSelectedRoom(null)
      setOpponentRoom(null)
      setPlayerEvent(null)
      setOpponentEvent(null)
      setCountdown(60)
      setEventCountdown(25)
    })

    // 对手断开
    socket.on('opponent_disconnected', () => {
      setErrorMessage('对手已断开连接')
      setGameState('lobby')
    })

    return () => {
      // 不在这里断开连接，因为组件可能重新挂载
    }
  }, [playerId])

  // 组件卸载时断开连接
  useEffect(() => {
    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
      }
    }
  }, [])

  const createRoom = () => {
    socketRef.current.emit('create_room')
  }

  const joinRoom = () => {
    if (roomCode.trim()) {
      socketRef.current.emit('join_room', roomCode.trim())
    }
  }

  const toggleReady = () => {
    const newReady = !playerReady
    setPlayerReady(newReady)
    socketRef.current.emit('player_ready', { ready: newReady })

    if (newReady && opponentReady && isHost) {
      // 双方都准备好了，主机开始游戏
      socketRef.current.emit('start_game')
    }
  }

  const handleRoomSelect = (room) => {
    if (gameState !== 'selecting') return
    setSelectedRoom(room)
    socketRef.current.emit('select_room', { roomId: room.id })
  }

  const triggerEvents = () => {
    // 事件和温度已经在 rooms_selected 中由服务器设置
    setGameState('event')
    setEventCountdown(25)
  }

  const handleConfirmEvent = () => {
    socketRef.current.emit('confirm_event')
  }

  // 处理room_selected倒计时
  useEffect(() => {
    let interval
    if (gameState === 'room_selected' && eventCountdown > 0) {
      interval = setInterval(() => {
        setEventCountdown(prev => prev - 1)
      }, 1000)
    } else if (gameState === 'room_selected' && eventCountdown === 0) {
      triggerEvents()
    }
    return () => clearInterval(interval)
  }, [gameState, eventCountdown])

  const getTempColor = (temp) => {
    if (temp <= 25) return 'bg-blue-600'
    if (temp >= 42) return 'bg-red-600'
    if (temp > 37) return 'bg-orange-500'
    if (temp < 37) return 'bg-cyan-500'
    return 'bg-green-500'
  }

  const getTempWidth = (temp) => {
    const min = 20
    const max = 47
    const percentage = ((temp - min) / (max - min)) * 100
    return Math.max(5, Math.min(100, percentage))
  }

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 p-3 overflow-hidden">
      {/* 错误提示 */}
      {errorMessage && (
        <div className="fixed top-4 left-1/2 transform -translate-x-1/2 bg-red-600 text-white px-6 py-3 rounded-lg z-50">
          {errorMessage}
        </div>
      )}

      {/* 大厅 */}
      {gameState === 'lobby' && (
        <div className="max-w-md mx-auto">
          <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/30 text-center">
            <h2 className="text-3xl font-bold text-purple-400 mb-6">🎮 好友对战</h2>
            
            <div className="space-y-4">
              <button
                onClick={createRoom}
                className="w-full px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg shadow-purple-500/30"
              >
                🏠 创建房间
              </button>
              
              <div className="flex gap-2">
                <input
                  type="text"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value)}
                  placeholder="输入房间号"
                  className="flex-1 bg-black/40 border-2 border-purple-500/50 rounded-xl px-4 py-3 text-white focus:border-cyan-500 outline-none"
                />
                <button
                  onClick={joinRoom}
                  className="px-8 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold rounded-xl hover:from-cyan-700 hover:to-blue-700 transition-all duration-300 shadow-lg shadow-cyan-500/30"
                >
                  加入
                </button>
              </div>
            </div>
            
            <button
              onClick={onBackToMenu}
              className="mt-6 text-gray-400 hover:text-white transition-colors"
            >
              ← 返回菜单
            </button>
          </div>
        </div>
      )}

      {/* 等待房间 */}
      {gameState === 'waiting' && (
        <div className="max-w-md mx-auto">
          <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-8 border border-purple-500/30 text-center">
            <h2 className="text-3xl font-bold text-purple-400 mb-4">房间号</h2>
            <div className="text-5xl font-bold text-pink-500 mb-6 tracking-wider">
              {roomCode}
            </div>
            
            <p className="text-gray-400 mb-6">
              {isHost ? '等待好友加入房间...' : '等待主机开始游戏...'}
            </p>

            <div className="space-y-4">
              <div className="flex justify-between items-center bg-black/30 rounded-xl p-4">
                <span className="text-cyan-400">你: {playerReady ? '✅ 已准备' : '⏳ 未准备'}</span>
                <span className="text-pink-400">对手: {opponentReady ? '✅ 已准备' : '⏳ 未准备'}</span>
              </div>

              <button
                onClick={toggleReady}
                className={`w-full px-8 py-4 font-bold rounded-xl transition-all duration-300 ${playerReady ? 'bg-gray-700 text-gray-400' : 'bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:from-purple-700 hover:to-pink-700 shadow-lg shadow-purple-500/30'}`}
              >
                {playerReady ? '取消准备' : '准备'}
              </button>

              {isHost && playerReady && opponentReady && (
                <button
                  onClick={() => socketRef.current.emit('start_game')}
                  className="w-full px-8 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold rounded-xl hover:from-cyan-700 hover:to-blue-700 transition-all duration-300 shadow-lg shadow-cyan-500/30"
                >
                  🚀 开始游戏
                </button>
              )}
            </div>
            
            <button
              onClick={onBackToMenu}
              className="mt-6 text-gray-400 hover:text-white transition-colors"
            >
              ← 返回菜单
            </button>
          </div>
        </div>
      )}

      {/* 游戏进行中 */}
      {(gameState === 'selecting' || gameState === 'room_selected' || gameState === 'event' || gameState === 'gameover') && (
        <>
          {/* 顶部信息栏 */}
          <div className="flex justify-between items-center mb-3 bg-black/30 backdrop-blur-sm rounded-xl p-3 border border-purple-500/30">
            <button
              onClick={onBackToMenu}
              className="text-gray-400 hover:text-white transition-colors flex items-center gap-2 text-sm"
            >
              <span>←</span> 返回菜单
            </button>
            <div className="text-cyan-400 font-bold text-lg">
              房间: {roomCode}
            </div>
            <div className="text-purple-400 font-bold text-lg">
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

            {/* 对手 */}
            <div className="bg-gradient-to-br from-red-900/50 to-pink-900/50 backdrop-blur-sm rounded-2xl p-4 border-2 border-pink-500/50 shadow-lg shadow-pink-500/20 flex flex-col">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center text-xl">👥</div>
                <div>
                  <h3 className="text-pink-400 font-bold text-lg">对手</h3>
                  <p className="text-gray-400 text-xs">好友</p>
                </div>
              </div>
              <div className="bg-black/40 rounded-xl p-3 mb-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-3xl font-bold text-white">{opponentTemp.toFixed(1)}℃</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${opponentTemp <= 25 ? 'bg-blue-600' : opponentTemp >= 42 ? 'bg-red-600' : opponentTemp > 37 ? 'bg-orange-500' : opponentTemp < 37 ? 'bg-cyan-500' : 'bg-green-500'}`}>
                    {opponentTemp <= 25 ? '❄️ 危险' : opponentTemp >= 42 ? '🔥 危险' : opponentTemp > 37 ? '🌡️ 偏热' : opponentTemp < 37 ? '❄️ 偏冷' : '✅ 正常'}
                  </span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${getTempColor(opponentTemp)}`}
                    style={{ width: `${getTempWidth(opponentTemp)}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>25℃</span>
                  <span>37℃</span>
                  <span>42℃</span>
                </div>
              </div>
              {opponentRoom && gameState === 'selecting' && (
                <div className="bg-pink-500/20 rounded-xl p-2 border border-pink-500/30 mb-3">
                  <p className="text-pink-400 text-xs mb-1">已选择房间</p>
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{opponentRoom.icon}</span>
                    <span className="font-bold text-white text-sm">{opponentRoom.name}</span>
                  </div>
                </div>
              )}
              {gameState === 'event' && (
                <div className="flex-1 bg-black/40 rounded-xl p-4 border-2 border-pink-500/50 flex flex-col relative overflow-hidden">
                  <div className="absolute top-0 right-0 text-6xl opacity-10">👥</div>
                  <div className="absolute bottom-0 left-0 text-4xl opacity-10">🌡️</div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center text-xl">👥</div>
                      <h3 className="text-pink-400 font-bold text-xl">对手事件</h3>
                    </div>
                    <p className="text-lg text-white mb-3 leading-relaxed">{opponentEvent?.text}</p>
                    <div className="flex items-center justify-between">
                      <div className={`text-3xl font-bold ${opponentEvent?.change > 0 ? 'text-red-500' : opponentEvent?.change < 0 ? 'text-blue-500' : 'text-gray-400'}`}>
                        {opponentEvent?.change > 0 ? '+' : ''}{opponentEvent?.change}℃
                      </div>
                      <div className="text-4xl opacity-30">
                        {opponentEvent?.change > 0 ? '🔥' : opponentEvent?.change < 0 ? '❄️' : '⚖️'}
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
                    <p className="text-pink-400 text-xs mb-1">对手温度</p>
                    <p className="text-2xl font-bold text-white">{opponentTemp.toFixed(1)}℃</p>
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
                    <p className="text-pink-400 text-xs mb-2">对手的房间</p>
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{opponentRoom?.icon}</span>
                      <div>
                        <p className="text-lg font-bold text-white">{opponentRoom?.name}</p>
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
                  {winner === playerId && '🎉 你获胜了！'}
                  {winner !== playerId && winner !== 'draw' && '💀 你失败了...'}
                  {winner === 'draw' && '🤝 平局！'}
                </h2>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-gradient-to-br from-cyan-900/50 to-blue-900/50 rounded-xl p-4 border-2 border-cyan-500/50">
                    <h3 className="text-cyan-400 font-bold text-lg mb-2">你</h3>
                    <p className="text-4xl font-bold text-white">{playerTemp.toFixed(1)}℃</p>
                  </div>
                  <div className="bg-gradient-to-br from-pink-900/50 to-red-900/50 rounded-xl p-4 border-2 border-pink-500/50">
                    <h3 className="text-pink-400 font-bold text-lg mb-2">对手</h3>
                    <p className="text-4xl font-bold text-white">{opponentTemp.toFixed(1)}℃</p>
                  </div>
                </div>

                <div className="space-y-3">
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
        </>
      )}
    </div>
  )
}

export default FriendGame
