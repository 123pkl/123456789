/**
 * 十二鬼月 · 上弦 / 鬼王 恶鬼录
 * ------------------------------------------------------------------
 * 这是全项目关于「鬼」的单一数据源。
 *  - 图鉴页（DemonCodex.vue）直接 import 本模块渲染资料卡；
 *  - 选中对手后由 setChallenge() 写入 localStorage，根目录的独立战斗页
 *    tanjiro-battle.html 读取同一份数据，避免两处资料不同步。
 *  - theme 字段用于覆盖战斗页的 CSS 变量，让每个鬼有自己的战场配色。
 *  - portrait 字段指向 public/portraits 下按角色裁好的肖像，供图鉴卡片使用。
 *
 * 席位说明：半天狗战死后，鸣女被无惨提拔为上弦之肆，
 * 故两人分别标注「前任 / 继任」，均列为可挑战对象。
 */

export const CHALLENGE_KEY = 'kimetsu_challenge_v1'

/**
 * 恶鬼录肖像：由用户提供的「上弦群像绘卷」按角色逐一裁切而来，
 * 另有黑死牟的高清单人立绘单独用于上弦之壹。
 * 文件放在前端 public/portraits，图鉴卡片与卷首群像共用这一处路径。
 * 半天狗（及妓夫太郎）未出现在这张绘卷中，hantengu 留空，
 * 卡片会渲染「画像未收录」占位，待补照片后填入路径即可。
 */
const PORTRAITS = {
  muzan: '/portraits/muzan.jpg',
  kokushibo: '/portraits/kokushibo.jpg',
  doma: '/portraits/doma.jpg',
  akaza: '/portraits/akaza.jpg',
  hantengu: '',
  nakime: '/portraits/nakime.jpg',
  gyokko: '/portraits/gyokko.jpg',
  daki: '/portraits/daki.jpg'
}

/** 给每个鬼挂上对应肖像；缺照片时为空串，模板会渲染占位框 */
function withPortrait(d) {
  return { ...d, portrait: PORTRAITS[d.id] || '' }
}

/** 鬼王单独一档，图鉴中置顶、独立大卡 */
export const DEMON_KING = withPortrait({
  id: 'muzan',
  rank: '鬼王',
  rankShort: '王',
  rankNote: '鬼之始祖',
  isKing: true,
  name: '鬼舞辻无惨',
  jp: '鬼舞辻無惨',
  en: 'MUZAN KIBUTSUJI',
  alias: '最初的鬼 · 千变万化之貌',
  art: '黑血枷锁 · 血鬼术「荆棘」',
  intro: '平安时代因一剂药而成为世上最初的鬼。他能把血液分给人类造出眷属，也能随意改写自己的肉体与容貌；为躲避阳光，他追寻了千年的「青色彼岸花」。所有上弦鬼的席位，都由他亲手授予。',
  traits: ['拟态与分身', '黑血枷锁', '五感超常', '畏惧阳光'],
  field: '无限城 · 最终决战',
  weak: '阳光、藤花毒、珠世的「变回人类的药」、赫刀；日出前的决战是唯一机会。',
  hp: 260,
  difficulty: 5,
  quote: '「我即是永恒，你们不过是一瞬的火花。」',
  moves: [
    ['壱', '黒血枷鎖', '黑血枷锁'],
    ['弐', '茨の鞭', '荆棘之鞭'],
    ['参', '千変万化', '千变万化']
  ],
  theme: {
    bg: '#080306', bg2: '#210812',
    c1: '#ff3b57', c2: '#8c0d22', c3: '#ffd9df',
    glow: 'rgba(255,59,87,.55)', deep: 'rgba(140,13,34,.24)',
    line: 'rgba(255,59,87,.24)'
  }
})

/** 上弦六席 + 继任者，按剧情中的席位从壹到陆排列 */
export const UPPER_MOONS = [
  {
    id: 'kokushibo',
    rank: '上弦之壹',
    rankShort: '壱',
    rankNote: '最强上弦 / 剑士之鬼',
    name: '黑死牟',
    jp: '黒死牟',
    en: 'KOKUSHIBO',
    alias: '继国岩胜 · 继国缘壹之兄',
    art: '月之呼吸 · 异形之刃「虚哭神去」',
    intro: '原名继国岩胜，曾是鬼杀队剑士，因恐惧斑纹的寿命与追赶弟弟的才能，接受了无惨的血。鬼化后生出六只眼，刀身由自己的血肉化成，挥斩时会溢出无数细小的月牙。上弦之壹的席位，百年无人撼动。',
    traits: ['六眼', '鬼化剑士', '月之呼吸', '斑纹'],
    field: '无限城 · 最高层',
    weak: '被时透无一郎、不死川玄弥、悲鸣屿行冥、不死川实弥合力重创；执念崩解后，异形之刃连同身体一同瓦解。',
    hp: 200,
    difficulty: 5,
    quote: '「我……不愿输给任何人，哪怕要舍弃为人之身。」',
    moves: [
      ['壱', '暗月宵ノ宮', '暗月·宵之宫'],
      ['弐', '珠華弄月', '珠华弄月'],
      ['参', '厭忌月銷', '厌忌月销']
    ],
    theme: {
      bg: '#07060b', bg2: '#191323',
      c1: '#e8c86a', c2: '#8e2b3f', c3: '#fff2cf',
      glow: 'rgba(232,200,106,.5)', deep: 'rgba(142,43,63,.20)',
      line: 'rgba(232,200,106,.22)'
    }
  },
  {
    id: 'doma',
    rank: '上弦之贰',
    rankShort: '弐',
    rankNote: '极乐教祖',
    name: '童磨',
    jp: '童磨',
    en: 'DOMA',
    alias: '万世极乐教 · 教祖',
    art: '冰之血鬼术「结晶 / 莲华 / 睡莲菩萨」',
    intro: '以救世主自居的教祖，笑颜不改地吞噬信徒。呼出的雾气会冻结对手的肺，血鬼术能造出冰莲与分身般的结晶人偶。他记得每一位被自己吃掉的人的名字，却从不记得悲伤。',
    traits: ['冰之血鬼术', '极寒吐息', '结晶分身', '彩虹之眼'],
    field: '无限城 · 莲花池',
    weak: '蝴蝶忍以自身为饵积累的藤花毒，加上栗花落香奈乎的「彼岸朱眼」与嘴平伊之助的合击，最终使其毒发崩解。',
    hp: 165,
    difficulty: 5,
    quote: '「好可怜呀……不过没关系，我会把你带去极乐的。」',
    moves: [
      ['壱', '結晶', '结晶'],
      ['弐', '蓮華', '莲华'],
      ['参', '霧氷・睡蓮菩薩', '雾冰·睡莲菩萨']
    ],
    theme: {
      bg: '#03080f', bg2: '#0c2233',
      c1: '#8be6ff', c2: '#2f7fa8', c3: '#e6f8ff',
      glow: 'rgba(139,230,255,.5)', deep: 'rgba(47,127,168,.20)',
      line: 'rgba(139,230,255,.24)'
    }
  },
  {
    id: 'akaza',
    rank: '上弦之叁',
    rankShort: '参',
    rankNote: '斗鬼',
    name: '猗窝座',
    jp: '猗窩座',
    en: 'AKAZA',
    alias: '狛治 · 素流武术',
    art: '破坏杀 · 罗针',
    intro: '原名狛治，人类时期为守护师父与恋人而活。成为鬼后只与强者交手、绝不伤害女人。罗针能感知对手的斗气，让每一击都直取要害；越是濒死，越会露出属于武者的笑。',
    traits: ['破坏杀·罗针', '斗气感知', '不食女子', '武者执念'],
    field: '无限城 · 崩落回廊',
    weak: '炭治郎进入「通透世界」抹去斗气后斩首；恢复记忆的他自行捏碎头颅，与恋雪相认而去。',
    hp: 150,
    difficulty: 4,
    quote: '「来吧！让我看看你的斗气能燃烧到什么地步！」',
    moves: [
      ['壱', '乱式', '乱式'],
      ['弐', '滅式', '灭式'],
      ['終', '青銀乱残光', '青银乱残光']
    ],
    theme: {
      bg: '#0d0503', bg2: '#2a0d0b',
      c1: '#ff6a4d', c2: '#c22a20', c3: '#ffe0c4',
      glow: 'rgba(255,106,77,.55)', deep: 'rgba(194,42,32,.22)',
      line: 'rgba(255,106,77,.26)'
    }
  },
  {
    id: 'hantengu',
    rank: '上弦之肆',
    rankShort: '肆',
    rankNote: '前任 · 怯鬼',
    name: '半天狗',
    jp: '半天狗',
    en: 'HANTENGU',
    alias: '喜怒哀乐四化身 · 憎珀天',
    art: '分裂血鬼术「积怒 / 可乐 / 空喜 / 哀绝」',
    intro: '永远在颤抖着喊冤的胆小之鬼。被斩首时会将「喜怒哀乐」分裂成四具化身，四者合体即为「憎珀天」，能召出木龙与雷击。本体「怯」藏得极深，小如鼠辈。',
    traits: ['四化身分裂', '憎珀天合体', '木龙 / 雷杀', '本体善藏'],
    field: '刀匠村 · 夜间',
    weak: '炭治郎以祢豆子的血化出「赫刀」斩断憎珀天；本体在日出中被晒成灰，临死把祢豆子克服阳光的消息送回无惨。',
    hp: 120,
    difficulty: 3,
    quote: '「我、我什么都没做啊……是他们、是他们逼我的！」',
    moves: [
      ['壱', '分裂・喜怒哀楽', '分裂·喜怒哀乐'],
      ['弐', '憎珀天', '憎珀天'],
      ['参', '木龍・雷殺', '木龙·雷杀']
    ],
    theme: {
      bg: '#080611', bg2: '#1d1730',
      c1: '#a988ff', c2: '#4c3a7a', c3: '#e9dcff',
      glow: 'rgba(169,136,255,.5)', deep: 'rgba(76,58,122,.22)',
      line: 'rgba(169,136,255,.24)'
    }
  },
  {
    id: 'nakime',
    rank: '上弦之肆',
    rankShort: '肆',
    rankNote: '继任 · 半天狗战死后补位',
    name: '鸣女',
    jp: '鳴女',
    en: 'NAKIME',
    alias: '无限城之主 · 琵琶女',
    art: '血鬼术「无限城」· 空间操纵',
    intro: '抱着琵琶、沉默寡言的女子。拨弦即可翻转无限城的房间与梁柱，把猎物送到任何一处；寄生在城中的「眼」替无惨监视着所有人。半天狗与玉壶接连战死后，她被提拔为上弦之肆。',
    traits: ['无限城', '拨弦换位', '寄生之眼', '沉默'],
    field: '无限城 · 全域',
    weak: '愈史郎以血鬼术夺取了「眼」的视野并操控她的感知，无惨察觉后被亲手处决；城随主人一同崩塌。',
    hp: 110,
    difficulty: 3,
    quote: '「……」',
    moves: [
      ['壱', '無限城', '无限城'],
      ['弐', '撥弦転換', '拨弦换位'],
      ['参', '寄生の眼', '寄生之眼']
    ],
    theme: {
      bg: '#05050c', bg2: '#161431',
      c1: '#9a8dff', c2: '#3c2f78', c3: '#e4dcff',
      glow: 'rgba(154,141,255,.5)', deep: 'rgba(60,47,120,.24)',
      line: 'rgba(154,141,255,.24)'
    }
  },
  {
    id: 'gyokko',
    rank: '上弦之伍',
    rankShort: '伍',
    rankNote: '壶之鬼',
    name: '玉壶',
    jp: '玉壺',
    en: 'GYOKKO',
    alias: '自称艺术家',
    art: '壶之血鬼术「水狱钵 / 鬼鱼 / 章鱼壶」',
    intro: '把自己的身体藏进壶里，从壶口生出手脚的异形之鬼。自认是艺术家，痴迷于把活人做成「作品」。壶中能召出成群的鬼鱼与巨腕，还能以水狱钵把对手困在无法呼吸的水球里。',
    traits: ['壶中现身', '水狱钵', '鬼鱼群', '异形美学'],
    field: '刀匠村 · 锻刀房',
    weak: '时透无一郎觉醒斑纹、使出「柒之型·胧」，一刀斩下其首级；至死仍不承认自己的作品被否定。',
    hp: 100,
    difficulty: 2,
    quote: '「庸俗……你们根本不懂真正的艺术。」',
    moves: [
      ['壱', '千匹鬼魚', '一千只鬼鱼'],
      ['弐', '蛸壺・怪腕', '章鱼壶·怪腕'],
      ['参', '水獄鉢', '水狱钵']
    ],
    theme: {
      bg: '#030a0a', bg2: '#0d2b2a',
      c1: '#5fe0c8', c2: '#1f7a72', c3: '#e0fff8',
      glow: 'rgba(95,224,200,.5)', deep: 'rgba(31,122,114,.22)',
      line: 'rgba(95,224,200,.24)'
    }
  },
  {
    id: 'daki',
    rank: '上弦之陆',
    rankShort: '陆',
    rankNote: '兄妹共位',
    name: '堕姬 · 妓夫太郎',
    jp: '堕姫・妓夫太郎',
    en: 'DAKI & GYUTARO',
    alias: '吉原花街 · 梅与兄长',
    art: '带刃 / 血镰「飞血镰」',
    intro: '共占一席的兄妹。妹妹堕姬以发带化作刀刃，性情骄烈；兄长妓夫太郎藏于妹妹背后，用两柄血镰与飞散的血刃收割敌人。只要两人中还有一人活着，另一人便不会真正倒下。',
    traits: ['兄妹共位', '带刃', '飞血镰', '同生共死'],
    field: '吉原 · 游郭之夜',
    weak: '宇髓天元与炭治郎、善逸、伊之助合力同时斩下两人首级；临终时兄妹终于放下怨怼。',
    hp: 90,
    difficulty: 2,
    quote: '「我们两个人，才算是完整的上弦之陆。」',
    moves: [
      ['壱', '帯刃', '带刃'],
      ['弐', '血鎌', '血镰'],
      ['参', '飛血鎌', '飞血镰']
    ],
    theme: {
      bg: '#0a0409', bg2: '#2a1130',
      c1: '#ff7fb6', c2: '#8bbd3f', c3: '#ffe3f1',
      glow: 'rgba(255,127,182,.5)', deep: 'rgba(139,189,63,.18)',
      line: 'rgba(255,127,182,.24)'
    }
  }
].map(withPortrait)

/** 图鉴展示顺序：鬼王置顶，其后按席位排列 */
export const ALL_DEMONS = [DEMON_KING, ...UPPER_MOONS]

export function findDemon(id) {
  return ALL_DEMONS.find((d) => d.id === id) || null
}

/**
 * 记录当前挑战对象，供独立战斗页读取。
 * 只落盘一份纯数据，图鉴与战斗页因此始终同步。
 */
export function setChallenge(demon) {
  if (!demon || !demon.id) return null
  try {
    localStorage.setItem(CHALLENGE_KEY, JSON.stringify(demon))
  } catch { /* 隐私模式下忽略，仍允许跳转 */ }
  return demon
}

export function clearChallenge() {
  try { localStorage.removeItem(CHALLENGE_KEY) } catch { /* ignore */ }
}
