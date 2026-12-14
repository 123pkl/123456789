<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import {
  QUESTS,
  completeQuest,
  claimQuest,
  getRank,
  readQuestState,
  syncBattleVictory
} from '../utils/quests.js'

const router = useRouter()
const tab = ref('tasks')
const state = ref(readQuestState())
const toast = ref(null)
let toastTimer = null

function showToast(title, detail) {
  toast.value = { title, detail }
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.value = null), 3800)
}

function rankTitle() {
  return getRank(state.value.points).title
}

function isDone(id) {
  return !!state.value.progress[id]
}

function isClaimed(id) {
  return !!state.value.claimed[id]
}

function claimableCount() {
  return QUESTS.filter(q => isDone(q.id) && !isClaimed(q.id)).length
}

function claim(q) {
  const res = claimQuest(q.id)
  state.value = res.state
  if (res.ok) {
    showToast('奖励已收入行囊', `${q.reward.item} · +${q.reward.points} 勾玉`)
  }
}

function claimAll() {
  let total = 0
  let count = 0
  for (const q of QUESTS) {
    const res = claimQuest(q.id)
    if (res.ok) {
      total += q.reward.points
      count++
    }
  }
  state.value = readQuestState()
  if (count) showToast('已领取全部可领奖励', `${count} 项任务 · +${total} 勾玉`)
  else showToast('暂无可领取奖励', '先完成下方任务吧')
}

function goCodex() {
  router.push('/demons')
}

function goLogin() {
  router.push('/login')
}

// ---------- 小游戏一：日轮刀记忆试炼 ----------
const MEMORY_SYMBOLS = [
  { key: 'water', text: '水', name: '水之呼吸' },
  { key: 'fire', text: '炎', name: '火之神神乐' },
  { key: 'thunder', text: '雷', name: '雷之呼吸' },
  { key: 'wind', text: '風', name: '风之呼吸' },
  { key: 'stone', text: '岩', name: '岩之呼吸' },
  { key: 'flower', text: '花', name: '花之呼吸' }
]

const deck = ref([])
const openIds = ref([])
const matchedIds = ref([])
const memoryLocked = ref(false)
const moves = ref(0)
const memoryMsg = ref('翻开两张相同纹章即可配对，全部配对即完成任务。')
let memoryTimer = null

function shuffled(list) {
  const arr = [...list]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function startMemory() {
  clearTimeout(memoryTimer)
  deck.value = shuffled(
    [...MEMORY_SYMBOLS, ...MEMORY_SYMBOLS].map((symbol, uid) => ({ uid, symbol }))
  )
  openIds.value = []
  matchedIds.value = []
  memoryLocked.value = false
  moves.value = 0
  memoryMsg.value = '翻开两张相同纹章即可配对，全部配对即完成任务。'
}

function isOpen(card) {
  return openIds.value.includes(card.uid) || matchedIds.value.includes(card.uid)
}

function isMatched(card) {
  return matchedIds.value.includes(card.uid)
}

function finishMemory() {
  const res = completeQuest('memory')
  state.value = res.state
  memoryMsg.value = res.newly
    ? `试炼达成！${moves.value} 次翻牌，已解锁「日轮刀记忆试炼」奖励，去任务页领取。`
    : `试炼达成！${moves.value} 次翻牌；今日奖励已达成。`
  if (res.newly) showToast('试炼完成', '「日轮刀记忆试炼」奖励已可领取')
}

function flipCard(card) {
  if (memoryLocked.value || isMatched(card) || openIds.value.includes(card.uid)) return
  openIds.value = [...openIds.value, card.uid]
  if (openIds.value.length < 2) return

  moves.value++
  memoryLocked.value = true
  const [a, b] = deck.value.filter(c => openIds.value.includes(c.uid))
  if (a && b && a.symbol.key === b.symbol.key) {
    matchedIds.value = [...matchedIds.value, a.uid, b.uid]
    openIds.value = []
    memoryLocked.value = false
    if (matchedIds.value.length === deck.value.length) finishMemory()
    return
  }
  memoryTimer = setTimeout(() => {
    openIds.value = []
    memoryLocked.value = false
  }, 650)
}

// ---------- 小游戏二：全集中 · 呼吸节拍 ----------
const breathCells = Array.from({ length: 9 }, (_, i) => i)
const breathTarget = ref(-1)
const breathHits = ref(0)
const breathMisses = ref(0)
const breathTime = ref(20)
const breathRunning = ref(false)
const breathMsg = ref('点击「开始试炼」，20 秒内斩中 8 次红色「斬」目标。')
let breathTimer = null

function nextBreathTarget() {
  let n = breathTarget.value
  while (n === breathTarget.value) n = Math.floor(Math.random() * breathCells.length)
  breathTarget.value = n
}

function stopBreathTimer() {
  clearInterval(breathTimer)
  breathTimer = null
}

function startBreath() {
  stopBreathTimer()
  breathHits.value = 0
  breathMisses.value = 0
  breathTime.value = 20
  breathRunning.value = true
  breathMsg.value = '集中呼吸，斩中红色目标！'
  nextBreathTarget()
  breathTimer = setInterval(() => {
    breathTime.value--
    if (breathTime.value <= 0) finishBreath(false)
  }, 1000)
}

function finishBreath(success) {
  stopBreathTimer()
  breathRunning.value = false
  breathTarget.value = -1
  if (!success) {
    breathMsg.value = `时间耗尽，斩中 ${breathHits.value}/8 次。调整呼吸，再试一次。`
    return
  }
  const res = completeQuest('breath')
  state.value = res.state
  breathMsg.value = res.newly
    ? `全集中成功！剩余 ${breathTime.value} 秒，任务奖励已可领取。`
    : `全集中成功！剩余 ${breathTime.value} 秒；今日奖励已达成。`
  if (res.newly) showToast('全集中达成', '「呼吸节拍」奖励已可领取')
}

function strike(index) {
  if (!breathRunning.value) return
  if (index === breathTarget.value) {
    breathHits.value++
    if (breathHits.value >= 8) {
      finishBreath(true)
      return
    }
    nextBreathTarget()
  } else {
    breathMisses.value++
    breathTime.value = Math.max(0, breathTime.value - 2)
    if (breathTime.value <= 0) finishBreath(false)
  }
}

onMounted(() => {
  startMemory()
  const battle = syncBattleVictory()
  state.value = battle.state || readQuestState()
  if (battle.newly) showToast('讨伐记录已同步', '「初斩恶鬼」任务已完成，可领取奖励')
})

onBeforeUnmount(() => {
  clearTimeout(toastTimer)
  clearTimeout(memoryTimer)
  stopBreathTimer()
})
</script>

<template>
  <div class="arcade">
    <header class="arcade-head">
      <div class="head-main">
        <div class="crest">任</div>
        <div>
          <div class="eyebrow">鬼殺隊 · 隊士課業</div>
          <h1>队士任务 · 小游戏</h1>
          <div class="sub">完成课业，收集勾玉、称号与秘藏奖励</div>
        </div>
      </div>
      <div class="head-actions">
        <button type="button" class="ghost-btn" @click="goLogin">← 返回登录</button>
        <button type="button" class="ghost-btn" @click="goCodex">◈ 前往恶鬼录</button>
      </div>
    </header>

    <section class="wallet">
      <div class="wallet-stat">
        <span>累计勾玉</span>
        <b>{{ state.points }}</b>
      </div>
      <div class="wallet-stat">
        <span>当前阶级</span>
        <b>{{ rankTitle() }}</b>
      </div>
      <div class="wallet-stat">
        <span>可领奖励</span>
        <b>{{ claimableCount() }} 项</b>
      </div>
      <button type="button" class="claim-all" :disabled="claimableCount() === 0" @click="claimAll">
        一键领取奖励
      </button>
    </section>

    <nav class="tabs" aria-label="任务与小游戏切换">
      <button type="button" :class="{ on: tab === 'tasks' }" @click="tab = 'tasks'">队士任务</button>
      <button type="button" :class="{ on: tab === 'memory' }" @click="tab = 'memory'">记忆试炼</button>
      <button type="button" :class="{ on: tab === 'breath' }" @click="tab = 'breath'">呼吸节拍</button>
    </nav>

    <section v-if="tab === 'tasks'" class="panel">
      <div class="panel-intro">
        <h2>今日课业</h2>
        <p>任务每日重置；完成后点击「领取奖励」，勾玉与称号会永久保留。</p>
      </div>

      <div class="quest-grid">
        <article
          v-for="q in QUESTS"
          :key="q.id"
          class="quest"
          :class="{ done: isDone(q.id), claimed: isClaimed(q.id) }"
        >
          <div class="quest-icon">{{ q.icon }}</div>
          <div class="quest-body">
            <div class="quest-top">
              <h3>{{ q.title }}</h3>
              <span class="quest-state">
                {{ isClaimed(q.id) ? '已领取' : isDone(q.id) ? '可领取' : '未完成' }}
              </span>
            </div>
            <p>{{ q.desc }}</p>
            <div class="quest-reward">
              <span>奖励</span>
              <b>{{ q.reward.item }}</b>
              <b>+{{ q.reward.points }} 勾玉</b>
              <b>{{ q.reward.badge }}</b>
            </div>
            <div class="quest-foot">
              <small>{{ q.hint }}</small>
              <button
                type="button"
                :disabled="!isDone(q.id) || isClaimed(q.id)"
                @click="claim(q)"
              >
                {{ isClaimed(q.id) ? '已入行囊' : isDone(q.id) ? '领取奖励' : '待完成' }}
              </button>
            </div>
          </div>
        </article>
      </div>

      <div class="collection">
        <div class="collection-block">
          <h3>已解锁称号</h3>
          <div v-if="state.badges.length" class="badges">
            <span v-for="badge in state.badges" :key="badge">{{ badge }}</span>
          </div>
          <p v-else class="empty">尚无称号，领取任务奖励后即可解锁。</p>
        </div>
        <div class="collection-block">
          <h3>最近奖励记录</h3>
          <div v-if="state.history.length" class="history">
            <div v-for="(h, i) in state.history.slice(0, 5)" :key="i" class="history-row">
              <span>{{ h.title }}</span>
              <b>{{ h.item }} · +{{ h.points }}</b>
            </div>
          </div>
          <p v-else class="empty">尚无奖励记录。</p>
        </div>
      </div>
    </section>

    <section v-else-if="tab === 'memory'" class="panel game-panel">
      <div class="panel-intro">
        <h2>日轮刀记忆试炼</h2>
        <p>翻开两张相同的呼吸纹章即可消除；配对全部 6 组，完成对应任务并解锁奖励。</p>
      </div>
      <div class="game-bar">
        <span>翻牌 {{ moves }} 次</span>
        <span>已配对 {{ matchedIds.length / 2 }} / 6</span>
        <button type="button" @click="startMemory">重新洗牌</button>
      </div>
      <div class="memory-grid">
        <button
          v-for="card in deck"
          :key="card.uid"
          type="button"
          class="memory-card"
          :class="{ open: isOpen(card), matched: isMatched(card) }"
          :aria-label="isOpen(card) ? card.symbol.name : '未翻开的纹章'"
          @click="flipCard(card)"
        >
          <span class="card-face back">滅</span>
          <span class="card-face front">{{ card.symbol.text }}</span>
        </button>
      </div>
      <p class="game-msg">{{ memoryMsg }}</p>
    </section>

    <section v-else class="panel game-panel">
      <div class="panel-intro">
        <h2>全集中 · 呼吸节拍</h2>
        <p>红色「斬」目标会随机出现在九宫格中。20 秒内连续命中 8 次即可完成任务；误斩会扣除 2 秒。</p>
      </div>
      <div class="game-bar">
        <span>命中 {{ breathHits }} / 8</span>
        <span>误斩 {{ breathMisses }}</span>
        <span :class="{ urgent: breathTime <= 5 }">剩余 {{ breathTime }} 秒</span>
        <button type="button" @click="startBreath">{{ breathRunning ? '重新开始' : '开始试炼' }}</button>
      </div>
      <div class="breath-grid">
        <button
          v-for="cell in breathCells"
          :key="cell"
          type="button"
          class="breath-cell"
          :class="{ target: breathTarget === cell, active: breathRunning }"
          :disabled="!breathRunning"
          @click="strike(cell)"
        >
          {{ breathTarget === cell ? '斬' : '·' }}
        </button>
      </div>
      <p class="game-msg">{{ breathMsg }}</p>
    </section>

    <footer class="arcade-foot">— 全集中 · 常中 · 完成课业即得奖励 —</footer>

    <Teleport to="body">
      <div v-if="toast" class="reward-toast">
        <div class="toast-seal">賞</div>
        <div>
          <b>{{ toast.title }}</b>
          <p>{{ toast.detail }}</p>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.arcade {
  width: min(1180px, 100%);
  margin: 0 auto;
  padding-bottom: 44px;
  color: var(--paper);
}

.arcade-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
  padding-bottom: 22px;
  border-bottom: 1px solid rgba(246, 227, 161, .22);
}
.head-main { display: flex; align-items: center; gap: 18px; }
.crest {
  width: 58px;
  height: 58px;
  flex: 0 0 58px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  font-size: 28px;
  color: #fff3d0;
  background: radial-gradient(circle at 40% 35%, #e63946, #7a0b1e);
  box-shadow: 0 0 0 2px rgba(246, 227, 161, .5), 0 0 26px rgba(230, 57, 70, .55);
}
.eyebrow { font-size: 10px; letter-spacing: .36em; color: var(--crimson); }
h1 { margin-top: 4px; font-size: 28px; letter-spacing: .14em; color: var(--gold-light); }
.sub { margin-top: 6px; font-size: 11px; letter-spacing: .14em; color: var(--muted); }
.head-actions { display: flex; gap: 10px; flex-wrap: wrap; }
.ghost-btn, .claim-all, .tabs button, .quest-foot button, .game-bar button {
  font-family: inherit;
  cursor: pointer;
  border: 1px solid rgba(246, 227, 161, .38);
  border-radius: 8px;
  background: rgba(246, 227, 161, .05);
  color: var(--gold-light);
  transition: .25s ease;
}
.ghost-btn { padding: 9px 16px; font-size: 11px; letter-spacing: .12em; }
.ghost-btn:hover, .claim-all:hover:not(:disabled), .tabs button:hover,
.quest-foot button:hover:not(:disabled), .game-bar button:hover {
  background: rgba(230, 57, 70, .16);
  border-color: rgba(230, 57, 70, .65);
  transform: translateY(-1px);
}

.wallet {
  margin-top: 22px;
  display: grid;
  grid-template-columns: repeat(3, 1fr) auto;
  gap: 14px;
  align-items: stretch;
}
.wallet-stat {
  padding: 15px 18px;
  border: 1px solid rgba(246, 227, 161, .2);
  border-radius: 12px;
  background: linear-gradient(160deg, rgba(28, 14, 17, .82), rgba(12, 7, 9, .86));
}
.wallet-stat span { display: block; font-size: 10px; letter-spacing: .2em; color: var(--muted); }
.wallet-stat b { display: block; margin-top: 6px; font-size: 22px; color: var(--gold-light); letter-spacing: .08em; }
.claim-all { padding: 0 24px; font-size: 12px; letter-spacing: .16em; font-weight: 700; }
.claim-all:disabled { opacity: .4; cursor: not-allowed; }

.tabs { display: flex; gap: 10px; margin: 24px 0 18px; flex-wrap: wrap; }
.tabs button { padding: 10px 22px; font-size: 12px; letter-spacing: .16em; }
.tabs button.on {
  background: linear-gradient(135deg, #e63946, #8b0a1c);
  border-color: rgba(246, 227, 161, .75);
  color: #fff6e6;
  box-shadow: 0 6px 22px rgba(200, 16, 46, .35);
}

.panel {
  padding: 24px;
  border: 1px solid rgba(246, 227, 161, .2);
  border-radius: 16px;
  background: linear-gradient(160deg, rgba(24, 12, 15, .88), rgba(8, 5, 7, .92));
  box-shadow: 0 18px 50px rgba(0, 0, 0, .45);
}
.panel-intro h2 { font-size: 18px; letter-spacing: .16em; color: var(--gold-light); }
.panel-intro p { margin-top: 8px; font-size: 12px; line-height: 1.8; color: var(--muted); }

.quest-grid { margin-top: 20px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.quest {
  display: flex;
  gap: 14px;
  padding: 18px;
  border: 1px solid rgba(246, 227, 161, .18);
  border-radius: 12px;
  background: rgba(255, 255, 255, .025);
  transition: .3s ease;
}
.quest:hover { border-color: rgba(246, 227, 161, .42); transform: translateY(-2px); }
.quest.done { border-color: rgba(230, 57, 70, .55); background: rgba(230, 57, 70, .07); }
.quest.claimed { opacity: .72; }
.quest-icon {
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  display: grid;
  place-items: center;
  border-radius: 10px;
  font-size: 22px;
  color: var(--gold-light);
  border: 1px solid rgba(246, 227, 161, .35);
  background: radial-gradient(circle at 40% 30%, rgba(230, 57, 70, .5), rgba(122, 11, 30, .35));
}
.quest-body { flex: 1; min-width: 0; }
.quest-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.quest-top h3 { font-size: 15px; letter-spacing: .1em; color: #fff4da; }
.quest-state {
  flex: 0 0 auto;
  font-size: 10px;
  letter-spacing: .1em;
  padding: 4px 9px;
  border-radius: 20px;
  color: var(--muted);
  border: 1px solid rgba(246, 227, 161, .22);
}
.quest.done .quest-state { color: #ffd0a0; border-color: rgba(230, 57, 70, .55); }
.quest.claimed .quest-state { color: var(--gold-light); }
.quest p { margin-top: 8px; font-size: 11.5px; line-height: 1.7; color: var(--muted); }
.quest-reward {
  margin-top: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  align-items: center;
  font-size: 10.5px;
}
.quest-reward span { color: var(--muted); letter-spacing: .16em; }
.quest-reward b {
  padding: 4px 9px;
  border-radius: 6px;
  color: var(--gold-light);
  background: rgba(246, 227, 161, .08);
  border: 1px solid rgba(246, 227, 161, .15);
  font-weight: 400;
}
.quest-foot { margin-top: 14px; display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.quest-foot small { font-size: 10px; color: #8d7d74; }
.quest-foot button { padding: 8px 16px; font-size: 11px; letter-spacing: .12em; }
.quest-foot button:disabled { opacity: .4; cursor: not-allowed; transform: none; }

.collection { margin-top: 22px; display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.collection-block {
  padding: 18px;
  border: 1px solid rgba(246, 227, 161, .15);
  border-radius: 12px;
  background: rgba(255, 255, 255, .02);
}
.collection-block h3 { font-size: 13px; letter-spacing: .16em; color: var(--gold-light); }
.badges { margin-top: 12px; display: flex; flex-wrap: wrap; gap: 8px; }
.badges span {
  padding: 6px 12px;
  font-size: 11px;
  color: #ffe6b0;
  border: 1px solid rgba(212, 175, 55, .42);
  border-radius: 20px;
  background: rgba(212, 175, 55, .1);
}
.empty { margin-top: 12px; font-size: 11px; color: #8d7d74; }
.history { margin-top: 10px; }
.history-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding: 7px 0;
  font-size: 11px;
  border-bottom: 1px dashed rgba(246, 227, 161, .12);
  color: var(--muted);
}
.history-row b { color: var(--gold-light); font-weight: 400; }

.game-panel { max-width: 760px; margin: 0 auto; }
.game-bar {
  margin: 20px 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
  font-size: 11px;
  color: var(--muted);
}
.game-bar .urgent { color: #ff8080; }
.game-bar button { padding: 8px 16px; font-size: 11px; letter-spacing: .12em; }

.memory-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.memory-card {
  position: relative;
  aspect-ratio: 1 / 1.25;
  perspective: 800px;
  border: 0;
  background: transparent;
  padding: 0;
  cursor: pointer;
}
.card-face {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  border-radius: 10px;
  font-family: inherit;
  font-size: 32px;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  transition: transform .45s ease, box-shadow .3s ease;
}
.card-face.back {
  color: rgba(246, 227, 161, .55);
  border: 1px solid rgba(246, 227, 161, .3);
  background: repeating-linear-gradient(45deg, rgba(122, 11, 30, .55) 0 8px, rgba(40, 12, 18, .8) 8px 16px);
}
.card-face.front {
  transform: rotateY(180deg);
  color: #fff4da;
  border: 1px solid rgba(230, 57, 70, .7);
  background: radial-gradient(circle at 50% 35%, rgba(230, 57, 70, .55), rgba(60, 10, 18, .95));
  box-shadow: 0 0 22px rgba(230, 57, 70, .34);
}
.memory-card.open .card-face.back { transform: rotateY(180deg); }
.memory-card.open .card-face.front { transform: rotateY(360deg); }
.memory-card.matched .card-face.front {
  border-color: rgba(212, 175, 55, .8);
  box-shadow: 0 0 26px rgba(212, 175, 55, .35);
}

.breath-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  max-width: 430px;
  margin: 0 auto;
}
.breath-cell {
  aspect-ratio: 1 / 1;
  font-family: inherit;
  font-size: 28px;
  color: rgba(246, 227, 161, .25);
  border: 1px solid rgba(246, 227, 161, .18);
  border-radius: 12px;
  background: rgba(255, 255, 255, .025);
  cursor: pointer;
  transition: .15s ease;
}
.breath-cell:disabled { cursor: default; }
.breath-cell.target {
  color: #fff6e6;
  border-color: #ff6b6b;
  background: radial-gradient(circle at 50% 40%, #e63946, #7a0b1e);
  box-shadow: 0 0 28px rgba(230, 57, 70, .65);
  transform: scale(1.04);
}
.breath-cell.active:not(.target):hover { border-color: rgba(246, 227, 161, .5); }
.game-msg {
  margin-top: 20px;
  padding: 12px 16px;
  text-align: center;
  font-size: 12px;
  letter-spacing: .08em;
  color: var(--gold-light);
  border: 1px solid rgba(246, 227, 161, .18);
  border-radius: 10px;
  background: rgba(246, 227, 161, .04);
}
.arcade-foot { margin-top: 26px; text-align: center; font-size: 10px; letter-spacing: .18em; color: #6b5c56; }

.reward-toast {
  position: fixed;
  right: 26px;
  bottom: 26px;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 14px;
  max-width: min(360px, calc(100vw - 40px));
  padding: 16px 20px;
  border: 1px solid rgba(246, 227, 161, .6);
  border-radius: 12px;
  background: linear-gradient(135deg, rgba(60, 14, 22, .96), rgba(12, 7, 9, .96));
  box-shadow: 0 16px 46px rgba(0, 0, 0, .65), 0 0 34px rgba(230, 57, 70, .25);
  animation: toastIn .4s ease both;
}
.toast-seal {
  width: 44px;
  height: 44px;
  flex: 0 0 44px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  font-size: 22px;
  color: #fff3d0;
  background: radial-gradient(circle at 40% 35%, #e63946, #7a0b1e);
  box-shadow: 0 0 0 2px rgba(246, 227, 161, .5);
}
.reward-toast b { font-size: 13px; letter-spacing: .12em; color: var(--gold-light); }
.reward-toast p { margin-top: 4px; font-size: 11px; line-height: 1.6; color: var(--muted); }
@keyframes toastIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }

@media (max-width: 760px) {
  .wallet { grid-template-columns: repeat(2, 1fr); }
  .claim-all { grid-column: 1 / -1; padding: 12px; }
  .quest-grid, .collection { grid-template-columns: 1fr; }
  .panel { padding: 18px 14px; }
  .memory-grid { gap: 8px; }
  .card-face { font-size: 26px; }
}
@media (prefers-reduced-motion: reduce) {
  * { animation-duration: .001ms !important; transition-duration: .001ms !important; }
}
</style>
