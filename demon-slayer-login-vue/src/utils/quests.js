// 队士任务、小游戏奖励与本地持久化
// 设计：任务按自然日重置，可重复完成并领取当日奖励；累计「勾玉」、称号与奖励记录永久保留。

export const QUEST_STORAGE_KEY = 'kimetsu_quests_v1'
export const BATTLE_VICTORY_KEY = 'kimetsu_battle_victory_v1'

export const QUESTS = [
  {
    id: 'login',
    icon: '焔',
    title: '点燃日轮刀',
    desc: '登录账号或以炭治郎身份体验，完成入队认证。',
    hint: '在登录页完成一次登录/体验',
    reward: { points: 10, item: '队士缄印', badge: '初入鬼杀队' }
  },
  {
    id: 'codex',
    icon: '録',
    title: '查阅恶鬼录',
    desc: '翻阅上弦与鬼王卷宗，知己知彼方能斩鬼。',
    hint: '进入恶鬼录页面',
    reward: { points: 10, item: '卷宗抄本', badge: '卷宗阅览者' }
  },
  {
    id: 'memory',
    icon: '記',
    title: '日轮刀记忆试炼',
    desc: '在「小游戏」中翻开并配对全部六种呼吸纹章。',
    hint: '完成一次记忆翻牌',
    reward: { points: 30, item: '日轮刀碎片', badge: '记忆达人' }
  },
  {
    id: 'breath',
    icon: '呼',
    title: '全集中 · 呼吸节拍',
    desc: '20 秒内连续斩中 8 次「全集中」目标。',
    hint: '通过呼吸节拍小游戏',
    reward: { points: 30, item: '呼吸法秘卷', badge: '全集中' }
  },
  {
    id: 'battle',
    icon: '斬',
    title: '初斩恶鬼',
    desc: '在恶鬼录择一对手并赢得一场讨伐。',
    hint: '完成任意讨伐后回到任务中心',
    reward: { points: 50, item: '恶鬼血晶', badge: '斩鬼剑士' }
  }
]

const RANKS = [
  { points: 200, title: '传说剑士' },
  { points: 120, title: '柱' },
  { points: 70, title: '柱候补' },
  { points: 30, title: '正式队士' },
  { points: 0, title: '见习队士' }
]

function localDay() {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

function emptyState(day = localDay()) {
  return {
    day,
    points: 0,
    badges: [],
    claimed: {},
    progress: {},
    history: []
  }
}

export function readQuestState() {
  try {
    const raw = localStorage.getItem(QUEST_STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : emptyState()
    const state = {
      ...emptyState(),
      ...parsed,
      badges: Array.isArray(parsed.badges) ? parsed.badges : [],
      claimed: parsed.claimed && typeof parsed.claimed === 'object' ? parsed.claimed : {},
      progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
      history: Array.isArray(parsed.history) ? parsed.history : []
    }
    const today = localDay()
    if (state.day !== today) {
      state.day = today
      state.claimed = {}
      state.progress = {}
    }
    return state
  } catch {
    return emptyState()
  }
}

function writeQuestState(state) {
  try {
    localStorage.setItem(QUEST_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // 隐私模式下存储异常不阻断页面使用
  }
  return state
}

export function getRank(points = 0) {
  return RANKS.find(r => points >= r.points) || RANKS[RANKS.length - 1]
}

export function getQuest(id) {
  return QUESTS.find(q => q.id === id)
}

/** 标记任务完成；同一天重复触发不会重复发放奖励 */
export function completeQuest(id) {
  const quest = getQuest(id)
  if (!quest) return { ok: false, newly: false }
  const state = readQuestState()
  if (state.progress[id]) return { ok: true, newly: false, state, quest }

  state.progress[id] = {
    done: true,
    at: new Date().toISOString()
  }
  writeQuestState(state)
  return { ok: true, newly: true, state, quest }
}

/** 领取任务奖励：只有已完成且当日未领取的任务可以领取 */
export function claimQuest(id) {
  const quest = getQuest(id)
  const state = readQuestState()
  if (!quest || !state.progress[id] || state.claimed[id]) return { ok: false, state }

  state.claimed[id] = true
  state.points += quest.reward.points
  if (quest.reward.badge && !state.badges.includes(quest.reward.badge)) {
    state.badges.push(quest.reward.badge)
  }
  state.history.unshift({
    questId: id,
    title: quest.title,
    item: quest.reward.item,
    points: quest.reward.points,
    badge: quest.reward.badge,
    at: new Date().toISOString()
  })
  state.history = state.history.slice(0, 30)
  writeQuestState(state)
  return { ok: true, state, quest }
}

/** 检查独立战斗页记录的讨伐胜利，自动完成当日「初斩恶鬼」任务 */
export function syncBattleVictory() {
  try {
    const raw = localStorage.getItem(BATTLE_VICTORY_KEY)
    const records = raw ? JSON.parse(raw) : []
    if (!Array.isArray(records)) return { ok: false, newly: false }
    const today = localDay()
    if (records.some(r => r && r.day === today)) {
      return completeQuest('battle')
    }
  } catch {
    // 忽略损坏的战斗记录
  }
  return { ok: false, newly: false }
}
