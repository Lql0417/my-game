# 音频文件说明

本游戏需要背景音乐和音效文件才能正常播放。请将以下音频文件放置在此目录中。

## 必需的音频文件

### 背景音乐
- `background.mp3` - 游戏背景音乐（暗黑恐怖+赛博朋克风格）
  - 建议时长：2-3分钟循环
  - 风格：电子音乐、暗黑氛围、赛博朋克
  - 搜索关键词：dark ambient, cyberpunk, electronic, horror atmosphere

### 音效文件
- `click.mp3` - 按钮点击音效（短促清脆）
- `select.mp3` - 房间选择音效（确认音）
- `event.mp3` - 事件触发音效（提示音）
- `win.mp3` - 胜利音效（欢快、成就感）
- `lose.mp3` - 失败音效（低沉、紧张）
- `temp_up.mp3` - 温度上升音效（上升音调）
- `temp_down.mp3` - 温度下降音效（下降音调）

## 免费音频资源推荐

### 背景音乐资源
1. **Freesound.org** - https://freesound.org/
   - 搜索：dark ambient, cyberpunk background, electronic atmosphere
   - 许可证：选择 CC0 或 CC BY 许可证

2. **OpenGameArt.org** - https://opengameart.org/
   - 搜索：dark music, cyberpunk, horror background
   - 许可证：选择 CC0 或 CC-BY 许可证

3. **YouTube Audio Library** - https://www.youtube.com/audiolibrary
   - 搜索：dark electronic, ambient, cyberpunk
   - 许可证：免费使用

4. **Pixabay Music** - https://pixabay.com/music/
   - 搜索：dark, electronic, ambient
   - 许可证：免费商用

### 音效资源
1. **Freesound.org** - https://freesound.org/
   - 搜索：ui click, button sound, interface sounds
   - 搜索：win sound, lose sound, success, failure
   - 搜索：temperature, rise, fall, pitch up, pitch down

2. **Zapsplat** - https://www.zapsplat.com/
   - 搜索：game ui, button clicks, interface sounds
   - 免费账户可下载部分音效

3. **OpenGameArt.org** - https://opengameart.org/
   - 搜索：sound effects, ui sounds, game sfx

4. **Mixkit** - https://mixkit.co/free-sound-effects/
   - 搜索：ui, click, button, game sounds

## 快速下载指南

### 背景音乐推荐
1. 访问 Freesound.org
2. 搜索 "dark ambient cyberpunk"
3. 过滤条件：Duration > 2分钟，License: CC0
4. 下载并重命名为 `background.mp3`

### 音效推荐
1. 访问 Freesound.org 或 Mixkit
2. 分别搜索以下关键词并下载：
   - "ui click" → 重命名为 `click.mp3`
   - "ui select" → 重命名为 `select.mp3`
   - "notification" → 重命名为 `event.mp3`
   - "win sound" → 重命名为 `win.mp3`
   - "lose sound" → 重命名为 `lose.mp3`
   - "pitch up" → 重命名为 `temp_up.mp3`
   - "pitch down" → 重命名为 `temp_down.mp3`

## 文件放置步骤

1. 下载所有必需的音频文件
2. 确保文件格式为 MP3 或 OGG
3. 将文件重命名为上述指定的文件名
4. 将所有文件放置到此目录：`client/public/audio/`
5. 刷新游戏页面，音频将自动加载

## 注意事项

- **音频文件是必需的**：游戏不会在没有音频文件的情况下播放声音
- **文件格式**：建议使用 MP3 格式（兼容性最好）
- **音效时长**：建议控制在 1-3 秒之间
- **文件大小**：背景音乐建议不超过 5MB，音效建议不超过 500KB
- **音量平衡**：确保背景音乐音量适中，不要盖过音效
- **许可证**：使用免费资源时请注意遵守许可证要求

## 测试音频

放置音频文件后，启动游戏并：
1. 点击任意按钮触发背景音乐
2. 测试各个音效是否正常播放
3. 调整音量设置确保音量平衡
