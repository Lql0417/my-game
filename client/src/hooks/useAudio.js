import { useState, useEffect, useRef } from 'react'

export const useAudio = () => {
  const [isMuted, setIsMuted] = useState(false)
  const [volume, setVolume] = useState(0.5)
  const bgMusicRef = useRef(null)

  useEffect(() => {
    return () => {
      if (bgMusicRef.current) {
        bgMusicRef.current.pause()
        bgMusicRef.current = null
      }
    }
  }, [])

  // 播放背景音乐
  const playBackgroundMusic = () => {
    if (isMuted) return

    try {
      if (bgMusicRef.current) {
        bgMusicRef.current.pause()
      }

      bgMusicRef.current = new Audio('/audio/background.mp3')
      bgMusicRef.current.loop = true
      bgMusicRef.current.volume = volume * 0.3
      bgMusicRef.current.play().catch(err => {
        console.log('背景音乐播放失败:', err)
      })
    } catch (err) {
      console.log('背景音乐文件不存在，请添加 /audio/background.mp3')
    }
  }

  // 停止背景音乐
  const stopBackgroundMusic = () => {
    if (bgMusicRef.current) {
      bgMusicRef.current.pause()
      bgMusicRef.current = null
    }
  }

  // 播放音效
  const playSoundEffect = (soundName) => {
    if (isMuted) return

    try {
      const sound = new Audio(`/audio/${soundName}.mp3`)
      sound.volume = volume
      sound.play().catch(err => {
        console.log(`音效 ${soundName} 播放失败:`, err)
      })
    } catch (err) {
      console.log(`音效文件 /audio/${soundName}.mp3 不存在`)
    }
  }

  // 各种游戏音效
  const playClickSound = () => {
    playSoundEffect('click')
  }

  const playSelectSound = () => {
    playSoundEffect('select')
  }

  const playEventSound = () => {
    playSoundEffect('event')
  }

  const playWinSound = () => {
    playSoundEffect('win')
  }

  const playLoseSound = () => {
    playSoundEffect('lose')
  }

  const playTemperatureUpSound = () => {
    playSoundEffect('temp_up')
  }

  const playTemperatureDownSound = () => {
    playSoundEffect('temp_down')
  }

  const toggleMute = () => {
    const newMuted = !isMuted
    setIsMuted(newMuted)

    if (newMuted) {
      if (bgMusicRef.current) {
        bgMusicRef.current.pause()
      }
    } else {
      if (bgMusicRef.current) {
        bgMusicRef.current.play()
      }
    }
  }

  const changeVolume = (newVolume) => {
    setVolume(newVolume)
    if (bgMusicRef.current) {
      bgMusicRef.current.volume = newVolume * 0.3
    }
  }

  return {
    isMuted,
    volume,
    playBackgroundMusic,
    stopBackgroundMusic,
    playClickSound,
    playSelectSound,
    playEventSound,
    playWinSound,
    playLoseSound,
    playTemperatureUpSound,
    playTemperatureDownSound,
    toggleMute,
    changeVolume
  }
}
