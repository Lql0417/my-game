import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()
app.use(cors())

// Serve static files from client build
app.use(express.static(path.join(__dirname, '../../client/dist')))

// SPA fallback - serve index.html for all non-API routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../client/dist/index.html'))
})

const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: {
    origin: ["http://localhost:3002", "https://my-game-1-hf2y.onrender.com"],
    methods: ["GET", "POST"],
    allowedHeaders: ["my-custom-header"],
    credentials: true
  }
})

// 房间管理
const rooms = new Map()
const playerRooms = new Map()

// 生成随机房间号
function generateRoomCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return code
}

// 游戏数据
const gameData = {
  rooms: [
    {
      id: 1,
      name: '游戏厅',
      events: [
        { text: '跳舞机连跳三首，汗湿的后背死死黏在人造革座椅上', change: 2 },
        { text: '邻座小孩硬塞给你一杯热奶茶，纸杯壁烫得你指节发红', change: 1 },
        { text: 'CRT 大背投的散热格栅就在头顶，热风轰鸣着把脸熏得发晕', change: 3 },
        { text: '休眠的空调突然苏醒，冷风直扑后颈，你本能地缩了下肩膀', change: -2 },
        { text: '谁打翻了冰镇气泡水，冷沫溅上小腿，激得你倒抽一口凉气', change: -1 },
        { text: '维护工推开机房铁门，一股混合着灰尘的地下室冷气漫过脚面', change: -3 },
        { text: '瘫进空座位发呆半分钟，周围嘈杂忽远忽近，体温不增不减', change: 0 },
        { text: '警报灯徒劳地闪了两下，全场跳电三秒 —— 温度没来得及动弹', change: 0 }
      ]
    },
    {
      id: 2,
      name: '卧室',
      events: [
        { text: '厚棉被裹得人翻身都费劲，热气闷在纤维里，脸颊烘得发烫', change: 2 },
        { text: '午后阳光从百叶窗切进来，正好烙在手背上，烫得你猛地缩手', change: 1 },
        { text: '暖水袋忘了关电源，被窝里焐出的热度已经到了让人烦躁的地步', change: 3 },
        { text: '窗缝漏进的穿堂风掀动窗帘，冷气流爬过脚踝，冻得一激灵', change: -2 },
        { text: '凌晨空调滴答掉冷凝水，冷气沿墙根沉下来，床单边角一片冰凉', change: -1 },
        { text: '半夜醒来摸到床柱铁架 —— 那金属触感冰得像刚从冰柜里掏出来', change: -3 },
        { text: '翻个身把被子蹬开，又懒得去关灯，周遭的温度和刚才一模一样', change: 0 },
        { text: '楼道声控灯亮了又灭，影子扫过天花板，你发现自己其实挺平静', change: 0 }
      ]
    },
    {
      id: 3,
      name: '浴室（桑拿）',
      events: [
        { text: '花洒忘关，热水蒸汽糊满镜面，吸进肺里的空气稠得发烫', change: 3 },
        { text: '排气扇彻底罢工，闷罐效应炸裂，连瓷砖墙面摸上去都是温的', change: 2 },
        { text: '"桑拿模式" 没被复位，狭小空间里的温度还在惯性地向上爬升', change: 3 },
        { text: '天花板通风阀叩开，一口凉风倒灌，水汽瞬间凝结成细密的冷雾', change: -2 },
        { text: '脚底踩到未干的水渍 —— 蒸发吸走的热量，比预想中要凶猛得多', change: -1 },
        { text: '水箱怪响后冲下偏冷的淋浴水，你骂了一句，狼狈地从水幕中跳开', change: -3 },
        { text: '水汽饱和到了极限，温度计读数原地颤抖，不上不下地卡死不动', change: 0 },
        { text: '门锁咔哒弹回，走廊的气流涌进来搅了一下，又被室内的热顶回去', change: 0 }
      ]
    },
    {
      id: 4,
      name: '天台（暴晒）',
      events: [
        { text: '水泥地面被正午晒得能煎蛋，热气从脚底板反上来，直冲膝盖', change: 3 },
        { text: '防晒漆面烫得惊人，扶栏杆的掌心残留一圈灼痕，不得不甩手', change: 2 },
        { text: '无风，空气像凝固的暖玻璃，每一次呼吸都比上一次更加沉重滞涩', change: 3 },
        { text: '楼角突然窜过一阵阵风，把你汗湿的后发际吹得冰凉，紧紧贴在头皮', change: -1 },
        { text: '一片云遮住太阳三十秒，天光暗了一度，铁皮阴影下的温度骤降', change: -2 },
        { text: '水塔边缘渗水滴落阴面墙壁，那片区域冷得仿佛和别处不在一个季节', change: -3 },
        { text: '蹲到天线底座的影子里歇气，温度谈不上变化，只是暂时没再上涨', change: 0 },
        { text: '远处通风嗡鸣和鸽群起飞同时发生，你站在那儿发了足足几秒的呆', change: 0 }
      ]
    },
    {
      id: 5,
      name: '夜店 / 酒吧',
      events: [
        { text: '舞池人挤人，背后陌生人的汗水沾上衬衫，体温像叠积木般垒高', change: 2 },
        { text: '闪光灯烤热的空气混着酒精挥发，每一次呼吸都带着不必要的热度', change: 1 },
        { text: '调酒师失手甩来半杯龙舌兰 —— 不是冰的，是室温琥珀色的那种燥热', change: 3 },
        { text: 'VIP 区的工业空调正对着立柱，你靠着它，冷风激得人打了个冷战', change: -2 },
        { text: '有人推开冷藏仓取冰，冷雾漫过脚面，你脚趾不自觉地蜷缩了一下', change: -1 },
        { text: '洗手间地砖常年泡在冷水里，进去洗手的半分钟反而比舞池舒服太多', change: -3 },
        { text: '鼓点震得胸腔发麻，但你其实刚好适应了，温度读数稳稳停在原地', change: 0 },
        { text: '灯光换色的一瞬，DJ 切歌间隙安静两秒 —— 热度悬在半空，没走也没来', change: 0 }
      ]
    },
    {
      id: 6,
      name: '医院',
      events: [
        { text: '走廊恒温空调调到离谱的低，白炽灯照着的地方，皮肤起了鸡皮', change: -2 },
        { text: '护士贴体温计时，金属探头冰得锁骨一缩 —— 那东西刚从消毒液里捞出', change: -1 },
        { text: '推门进标本暂存走廊，冷气密度肉眼可见地不同，呼吸都不自觉变浅', change: -3 },
        { text: '点滴瓶里的液体凉得过分，针头附近的皮肤泛白，握拳也暖不回来', change: -2 },
        { text: '护士站咖啡机刚出杯热美式，有人把纸杯塞进你手里，掌心终于回暖', change: 2 },
        { text: '清洁工拖完地开了暖风烘干机，热风扫过小腿，算是这层楼唯一的善意', change: 1 },
        { text: '心电监护仪规律地嘀嘀响，你坐着等待，温度和这条苍白的走廊一样', change: 0 },
        { text: '电梯门开合，仅仅卷进来一团本楼层的空气，温度就是这样，不好不坏', change: 0 }
      ]
    },
    {
      id: 7,
      name: '便利店（冰柜旁）',
      events: [
        { text: '上一个顾客敞着冰柜门挑了半分钟，冷气瀑布般沿柜沿倾泻到地', change: -3 },
        { text: '胳膊无意贴住冷柜外壳取关东煮，金属边缘冰得前臂起了一层鸡皮', change: -2 },
        { text: '店员进货拉开了后仓冷库门，整间店的气温肉眼可见地往下垮了一截', change: -3 },
        { text: '关东煮汤锅就在手边，咸热的蒸汽扑上手腕，雾气瞬间裹住了半张脸', change: 2 },
        { text: '收银台的老式加热灯照着包子笼屉，你站过去，借了十秒钟的暖意', change: 1 },
        { text: '热饮柜刚补完货被拉开，一缕热湿气反冲出来，正好和你额头碰个正着', change: 3 },
        { text: '拿起一包薯片翻到背面看配料表，站的地方不靠冰柜，也不挨着热柜', change: 0 },
        { text: '感应门开开关关，街面的热风涌进来一次又退出去，温度回到了基线', change: 0 }
      ]
    },
    {
      id: 8,
      name: '地铁（空调过冷）',
      events: [
        { text: '冷气出风口正上方的座位偏偏有人，你站在底下，牙根被冷风吹得发酸', change: -2 },
        { text: '隧道风从门缝楔进来，贴地那一截尤其狠，凉飕飕地往裤管里灌', change: -1 },
        { text: '这班车空得诡异，灯管色温偏冷，不锈钢扶手摸上去像严冬的室外', change: -3 },
        { text: '晚高峰人潮挤成一体，后背谁的体温隔着衬衫传过来，闷得你想扭身', change: 2 },
        { text: '热心大叔拎着热豆浆挤过人堆，杯壁蹭过手背，留下一道温热的印子', change: 1 },
        { text: '列车停站，对面那列刚走，引擎余热反扑进车窗 —— 短促，但确实变暖了', change: 3 },
        { text: '盯手机的半分钟里，车厢温度就在冷风循环里，维持着一个恒定的灰区', change: 0 },
        { text: '广播滋啦响了一句 "临时停车"，灯闪了一下 —— 温度没跟着一起波动', change: 0 }
      ]
    },
    {
      id: 9,
      name: '车库（阴冷）',
      events: [
        { text: '地下二层的水泥墙渗着凉气，呼吸时的白雾虽淡，但确实存在', change: -2 },
        { text: '风井从斜坡道口抽风下来，那股气流贴地流动，裤脚全被浸得凉透了', change: -1 },
        { text: '排水沟旁积了一滩水，蒸发把周围的空气抽得更冷，绕开时还是踩湿了', change: -3 },
        { text: '某辆越野车刚熄火，引擎盖还烫得惊人，手无意撑上去赶紧缩了回来', change: 2 },
        { text: '排气管附近一小片区域反常地热，尾气残留把空气煨出一层虚假暖意', change: 1 },
        { text: '维修间门虚掩着，里面的烤漆灯大开着，热浪扑脸像有人开了个暖炉', change: 3 },
        { text: '靠在消防栓箱旁等了半支烟的时间（没抽），温度就这么不高不低地悬着', change: 0 },
        { text: '卷闸门升起来又降下去，外面的热和里面的冷对冲，读数回到了原位', change: 0 }
      ]
    },
    {
      id: 10,
      name: '商场',
      events: [
        { text: '中庭灯展聚光灯全功率开启，下方人流密集，空气被烘得发闷，领口尽湿', change: 3 },
        { text: '暖气管道不知哪年破裂，三楼走廊局部热浪翻涌，像闯进了工业烘干机房', change: 5 },
        { text: '试衣间帘子拉不严，隔壁的暖灯把窄空间烤得像小型烤箱，你很快退了出来', change: 2 },
        { text: '冷气主风管恰恰经过头顶，出风口角度刁钻，后颈一片持续的冰凉刺痛', change: -3 },
        { text: '冰饮快闪摊位的碎冰化了淌到脚边，冷气贴地面铺开，脚指头最先开始抗议', change: -2 },
        { text: '保洁拖完石材地面后开了低温除湿，整条走道温度跳水，瓷砖吸走脚底热量', change: -5 },
        { text: '扶梯中段既不靠近风口也不挨着展灯，匀速运行的机械声反而让人定神', change: 0 },
        { text: '人流一波涌过一波退去，商场的温控系统默默追着设定值回调 —— 卡在中间', change: 0 }
      ]
    },
    {
      id: 11,
      name: '密室',
      events: [
        { text: '密不透风，空气中的二氧化碳在循环，闷得耳膜微微发胀，后背见汗', change: 3 },
        { text: '墙内预埋的暖气管不知被谁拧开，窄空间的温度以一种不讲理的速度爬升', change: 5 },
        { text: '冷风从地板缝隙有节律地抽进来，像有什么东西在呼吸，每次都带走一点热', change: -3 },
        { text: '墙角不知什么管道结露滴水，水迹蔓延到的地方，空气冷了一个明显的层级', change: -5 },
        { text: '天花板某块金属饰板被晒透 —— 上面烫下面凉，诡异的温差让你方向感错乱', change: 1 },
        { text: '通风扇间歇性反转，每次把阴冷气流旋进来又抽走，像是在跟你开恶劣的玩笑', change: -1 },
        { text: '站在空荡荡的暗室中央，什么声音都没有，只有自身体温代谢撑着基线', change: 0 },
        { text: '灯闪了一下忽然灭了又亮 —— 机关？故障？无所谓，温度没功夫跟着瞎折腾', change: 0 }
      ]
    },
    {
      id: 12,
      name: '走廊',
      events: [
        { text: '声控灯亮着你走过的轨迹，灯泡发热罩暖出一小圈空气，路过脸颊微烘', change: 1 },
        { text: '楼梯间防火门漏了缝，楼道负压把一楼冷气抽上来，脚踝处猝不及防一凉', change: -1 },
        { text: '消防管道表皮冷凝挂满水珠，经过时那团阴冷空气扫过手背，短促但实打实', change: -2 },
        { text: '某扇住户门缝底下泄出一缕炒菜油温的热香，走廊局部莫名升了零点几度', change: 2 },
        { text: '靠墙歇了半分钟数呼吸，走廊本身不制造温度，它只是整栋楼热量的搬运工', change: 0 },
        { text: '拖布桶刚经过，湿地痕的反光里温度没变 —— 只是视觉上你觉得该冷了', change: 0 },
        { text: '窗口正对着外墙 —— 既晒不到也吹不到真风，空气就…… 在那儿，仅此而已', change: 0 },
        { text: '配电箱嗡嗡低鸣，站旁边三秒觉得热了一点，走开又不觉得 —— 误差级', change: 0 }
      ]
    }
  ]
}

// 随机选择事件
function selectRandomEvent(room) {
  const events = room.events
  const random = Math.random() * 100
  let cumulative = 0

  // 根据概率选择事件
  for (const event of events) {
    if (event.change === 0) cumulative += 10
    else if (Math.abs(event.change) === 1) cumulative += 40
    else if (Math.abs(event.change) === 2) cumulative += 35
    else if (Math.abs(event.change) === 3) cumulative += 20
    else cumulative += 5

    if (random <= cumulative) {
      return event
    }
  }

  // 如果没有匹配到，随机选择一个
  return events[Math.floor(Math.random() * events.length)]
}

// 检查游戏结束
function checkGameOver(playerTemp, opponentTemp, currentRound) {
  if (playerTemp <= 25) return 'opponent'
  if (playerTemp >= 42) return 'opponent'
  if (opponentTemp <= 25) return 'player'
  if (opponentTemp >= 42) return 'player'
  if (currentRound >= 8) {
    const playerDiff = Math.abs(playerTemp - 37)
    const opponentDiff = Math.abs(opponentTemp - 37)
    if (playerDiff < opponentDiff) return 'player'
    if (opponentDiff < playerDiff) return 'opponent'
    return 'draw'
  }
  return null
}

io.on('connection', (socket) => {
  console.log('玩家连接:', socket.id)

  // 创建房间
  socket.on('create_room', () => {
    let code
    do {
      code = generateRoomCode()
    } while (rooms.has(code))

    rooms.set(code, {
      host: socket.id,
      players: [socket.id],
      ready: {},
      gameState: 'waiting',
      currentRound: 1,
      playerTemps: { [socket.id]: 37 },
      selectedRooms: {}
    })

    playerRooms.set(socket.id, code)
    socket.join(code)

    socket.emit('room_created', code)
    console.log('房间创建:', code, '主机:', socket.id)
  })

  // 加入房间
  socket.on('join_room', (code) => {
    const room = rooms.get(code)
    
    if (!room) {
      socket.emit('error', '房间不存在')
      return
    }

    if (room.players.length >= 2) {
      socket.emit('error', '房间已满')
      return
    }

    if (room.players.includes(socket.id)) {
      socket.emit('error', '你已经在房间中')
      return
    }

    room.players.push(socket.id)
    room.playerTemps[socket.id] = 37
    playerRooms.set(socket.id, code)
    socket.join(code)

    socket.emit('room_joined', { code })
    io.to(code).emit('player_joined')
    console.log('玩家加入房间:', code, socket.id)
  })

  // 玩家准备
  socket.on('player_ready', ({ ready }) => {
    const code = playerRooms.get(socket.id)
    if (!code) return

    const room = rooms.get(code)
    if (!room) return

    room.ready[socket.id] = ready
    io.to(code).emit('player_ready', { playerId: socket.id, ready })
    console.log('玩家准备状态:', socket.id, ready)
  })

  // 开始游戏
  socket.on('start_game', () => {
    const code = playerRooms.get(socket.id)
    if (!code) return

    const room = rooms.get(code)
    if (!room) return

    if (room.host !== socket.id) {
      socket.emit('error', '只有主机可以开始游戏')
      return
    }

    if (room.players.length < 2) {
      socket.emit('error', '需要至少2名玩家')
      return
    }

    const allReady = room.players.every(id => room.ready[id])
    if (!allReady) {
      socket.emit('error', '所有玩家都需要准备')
      return
    }

    room.gameState = 'playing'
    room.currentRound = 1
    room.selectedRooms = {}

    io.to(code).emit('game_start')
    console.log('游戏开始:', code)
  })

  // 选择房间
  socket.on('select_room', ({ roomId }) => {
    const code = playerRooms.get(socket.id)
    if (!code) return

    const room = rooms.get(code)
    if (!room || room.gameState !== 'playing') return

    room.selectedRooms[socket.id] = roomId

    // 检查双方是否都选择了
    if (room.players.length === 2 && 
        room.players.every(id => room.selectedRooms[id])) {
      
      const [player1, player2] = room.players
      const room1Id = room.selectedRooms[player1]
      const room2Id = room.selectedRooms[player2]

      const room1 = gameData.rooms.find(r => r.id === room1Id)
      const room2 = gameData.rooms.find(r => r.id === room2Id)

      const event1 = selectRandomEvent(room1)
      const event2 = selectRandomEvent(room2)

      const temp1 = room.playerTemps[player1] + event1.change
      const temp2 = room.playerTemps[player2] + event2.change

      room.playerTemps[player1] = Math.max(0, Math.min(50, temp1))
      room.playerTemps[player2] = Math.max(0, Math.min(50, temp2))

      io.to(code).emit('rooms_selected', {
        rooms: room.selectedRooms,
        events: {
          [player1]: event1,
          [player2]: event2
        },
        temps: room.playerTemps,
        opponentId: player1 === socket.id ? player2 : player1
      })

      // 检查游戏结束
      const winner = checkGameOver(
        room.playerTemps[player1],
        room.playerTemps[player2],
        room.currentRound
      )

      if (winner) {
        room.gameState = 'gameover'
        setTimeout(() => {
          io.to(code).emit('game_over', { winner })
        }, 5000)
      }

      console.log('房间选择完成:', code, room.selectedRooms)
    }
  })

  // 确认事件，进入下一轮
  socket.on('confirm_event', () => {
    const code = playerRooms.get(socket.id)
    if (!code) return

    const room = rooms.get(code)
    if (!room || room.gameState !== 'playing') return

    // 清空选择
    room.selectedRooms = {}
    room.currentRound++

    if (room.currentRound > 8) {
      room.gameState = 'gameover'
      const [player1, player2] = room.players
      const winner = checkGameOver(
        room.playerTemps[player1],
        room.playerTemps[player2],
        room.currentRound
      )
      io.to(code).emit('game_over', { winner })
    } else {
      io.to(code).emit('next_round', room.currentRound)
    }

    console.log('进入下一轮:', code, room.currentRound)
  })

  // 断开连接
  socket.on('disconnect', () => {
    const code = playerRooms.get(socket.id)
    if (code) {
      const room = rooms.get(code)
      if (room) {
        const opponentId = room.players.find(id => id !== socket.id)
        if (opponentId) {
          io.to(code).emit('opponent_disconnected')
        }
        rooms.delete(code)
      }
      playerRooms.delete(socket.id)
    }
    console.log('玩家断开:', socket.id)
  })
})

const PORT = process.env.PORT || 5000

httpServer.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`)
})
