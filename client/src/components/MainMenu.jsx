import { useState, useEffect } from 'react'
import { useAudio } from '../hooks/useAudio'

function MainMenu({ onStartAIGame, onStartFriendGame }) {
  const { playBackgroundMusic, playClickSound, toggleMute, isMuted, volume, changeVolume } = useAudio()
  const [showSettings, setShowSettings] = useState(false)
  const [showDifficulty, setShowDifficulty] = useState(false)
  const [hasInteracted, setHasInteracted] = useState(false)

  // 用户第一次点击时播放背景音乐
  const handleFirstInteraction = () => {
    if (!hasInteracted) {
      setHasInteracted(true)
      playBackgroundMusic()
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-dark-bg relative overflow-hidden">
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-10 left-10 w-32 h-32 bg-cyber-red/20 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute bottom-10 right-10 w-40 h-40 bg-cyber-blue/20 rounded-full blur-3xl animate-pulse-slow"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyber-purple/10 rounded-full blur-3xl"></div>
      </div>

      {/* 音频控制按钮 */}
      <div className="absolute top-4 right-4 z-20">
        <button
          onClick={() => {
            handleFirstInteraction()
            playClickSound()
            setShowSettings(!showSettings)
          }}
          className="text-gray-400 hover:text-white transition-colors text-2xl"
        >
          {isMuted ? '🔇' : '🔊'}
        </button>

        {showSettings && (
          <div className="absolute right-0 top-10 cyber-card p-4 w-48">
            <div className="mb-4">
              <label className="block text-sm text-gray-400 mb-2">音量</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.1"
                value={volume}
                onChange={(e) => changeVolume(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>
            <button
              onClick={() => {
                handleFirstInteraction()
                playClickSound()
                toggleMute()
              }}
              className="cyber-button w-full text-sm"
            >
              {isMuted ? '取消静音' : '静音'}
            </button>
          </div>
        )}
      </div>

      {/* 主内容 */}
      <div className="relative z-10 text-center">
        {/* 游戏标题 */}
        <h1 className="text-6xl font-bold mb-4 glitch-text">
          体温博弈
        </h1>
        <h2 className="text-3xl text-cyber-blue mb-2 tracking-wider">
          绝境 72℃
        </h2>
        <p className="text-gray-400 mb-12 text-lg">
          双人对战 · 回合博弈 · 生死抉择
        </p>

        {/* 游戏模式选择 */}
        {!showDifficulty ? (
          <div className="space-y-6">
            <button
              onClick={() => {
                handleFirstInteraction()
                playClickSound()
                setShowDifficulty(true)
              }}
              className="cyber-button w-64 text-xl"
            >
              人机对战
            </button>
            <button
              onClick={() => {
                handleFirstInteraction()
                playClickSound()
                onStartFriendGame()
              }}
              className="cyber-button-blue w-64 text-xl"
            >
              好友对战
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-cyber-blue mb-6 text-lg">选择难度</p>
            <button
              onClick={() => {
                handleFirstInteraction()
                playClickSound()
                onStartAIGame('easy')
              }}
              className="cyber-button w-64"
            >
              简单
            </button>
            <button
              onClick={() => {
                handleFirstInteraction()
                playClickSound()
                onStartAIGame('medium')
              }}
              className="cyber-button w-64"
            >
              中等
            </button>
            <button
              onClick={() => {
                handleFirstInteraction()
                playClickSound()
                onStartAIGame('hard')
              }}
              className="cyber-button w-64"
            >
              困难
            </button>
            <button
              onClick={() => {
                handleFirstInteraction()
                playClickSound()
                setShowDifficulty(false)
              }}
              className="text-gray-500 hover:text-white transition-colors mt-4"
            >
              返回
            </button>
          </div>
        )}

        {/* 游戏规则提示 */}
        <div className="mt-16 cyber-card max-w-md mx-auto">
          <h3 className="text-cyber-red font-bold mb-3 text-lg">游戏规则</h3>
          <div className="text-left text-sm text-gray-300 space-y-2">
            <p>• 初始体温：37℃</p>
            <p>• 冻死线：≤25℃ | 热死线：≥42℃</p>
            <p>• 共8轮，每轮选择房间触发事件</p>
            <p>• 体温更接近37℃者获胜</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default MainMenu
