<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ALL_DEMONS, DEMON_KING, UPPER_MOONS, setChallenge } from '../data/demons.js'
import { clearSession } from '../utils/accounts.js'
import { completeQuest } from '../utils/quests.js'

const router = useRouter()

// 进入恶鬼录即完成当日「查阅恶鬼录」任务
onMounted(() => completeQuest('codex'))

/** 把每个鬼的配色注入卡片，供 scoped 样式里的 var(--c1) 等使用 */
function themeVars(d) {
  const t = d.theme
  return {
    '--c1': t.c1,
    '--c2': t.c2,
    '--c3': t.c3,
    '--bg2': t.bg2,
    '--glow': t.glow,
    '--deep': t.deep,
    '--line': t.line
  }
}

function stars(n) {
  return '◆'.repeat(n) + '◇'.repeat(5 - n)
}

/** 选中对手 → 写入 localStorage → 跳到独立战斗页的讨伐模式 */
function challenge(d) {
  setChallenge(d)
  window.location.href = '/tanjiro-battle.html?demon=' + encodeURIComponent(d.id)
}

function backToLogin() {
  router.push('/login')
}

function logout() {
  clearSession()
  router.push('/login')
}
</script>

<template>
  <div class="codex">
    <header class="codex-head">
      <div class="head-left">
        <div class="crest">滅</div>
        <div class="head-title">
          <div class="eyebrow">十二鬼月 · 悪鬼録</div>
          <h1>恶 鬼 录</h1>
          <div class="sub">DEMONS OF THE TWELVE KIZUKI　／　上弦六席与鬼王</div>
        </div>
      </div>
      <div class="head-actions">
        <button type="button" class="ghost-btn" @click="router.push('/arcade')">✦ 任务 · 小游戏</button>
        <button type="button" class="ghost-btn" @click="backToLogin">← 返回登录</button>
        <button type="button" class="ghost-btn" @click="logout">退出登录</button>
      </div>
    </header>

    <p class="lede">
      恶鬼录记载着鬼舞辻无惨麾下最强的上弦，以及那位统御一切的鬼王。
      查阅卷宗无需队籍，随时可入；选定一人拔刀，即可进入战场与其交手。
    </p>

    <!-- 鬼王 · 独立大卡 -->
    <article class="king" :style="themeVars(DEMON_KING)">
      <!-- 鬼王肖像 · 取自上弦群像绘卷 -->
      <div class="king-photo">
        <img v-if="DEMON_KING.portrait" :src="DEMON_KING.portrait" :alt="DEMON_KING.name" />
        <span class="photo-tag">鬼 王 · 写 真</span>
      </div>
      <div class="king-left">
        <div class="rank-badge king-badge"><span>王</span></div>
        <div class="king-name">
          <div class="rank-line">鬼 王 · 鬼之始祖</div>
          <div class="jp">{{ DEMON_KING.jp }}</div>
          <div class="cn">{{ DEMON_KING.name }}</div>
          <div class="en">{{ DEMON_KING.en }}</div>
        </div>
      </div>
      <div class="king-body">
        <div class="art-line"><span class="label">血鬼术</span>{{ DEMON_KING.art }}</div>
        <p class="intro">{{ DEMON_KING.intro }}</p>
        <div class="traits">
          <span v-for="t in DEMON_KING.traits" :key="t">{{ t }}</span>
        </div>
        <div class="meta-row">
          <div><span class="label">出没</span>{{ DEMON_KING.field }}</div>
          <div><span class="label">讨伐要点</span>{{ DEMON_KING.weak }}</div>
        </div>
        <div class="king-foot">
          <div class="stat"><span class="label">威胁</span><b>{{ stars(DEMON_KING.difficulty) }}</b></div>
          <div class="stat"><span class="label">体力</span><b>{{ DEMON_KING.hp }}</b></div>
          <button type="button" class="fight-btn" @click="challenge(DEMON_KING)">拔 刀 · 讨 伐 鬼 王</button>
        </div>
      </div>
    </article>

    <div class="section-label"><span>上 弦 之 六 席</span><i></i><small>UPPER MOONS · 壹 至 陆</small></div>

    <!-- 卷首群像绘卷：卡片肖像即按此卷中的人物一一对应裁出 -->
    <figure class="group-shot">
      <img src="/portraits/group.jpg" alt="鬼王与上弦群像绘卷" />
      <figcaption>上 弦 群 像 绘 卷　／　下列诸鬼肖像皆取自此卷</figcaption>
    </figure>

    <div class="grid">
      <article v-for="d in UPPER_MOONS" :key="d.id" class="moon" :style="themeVars(d)">
        <!-- 按群像绘卷中该角色所在位置裁出的肖像 -->
        <div class="moon-photo" :class="{ 'is-empty': !d.portrait }">
          <img v-if="d.portrait" :src="d.portrait" :alt="d.name" />
          <template v-else>
            <span>画 像 未 收 録</span>
            <small>群像绘卷中未见此鬼，待补肖像</small>
          </template>
        </div>
        <div class="moon-top">
          <div class="rank-badge"><span>{{ d.rankShort }}</span></div>
          <div class="rank-note">{{ d.rank }}　·　{{ d.rankNote }}</div>
        </div>

        <div class="moon-name">
          <div class="jp">{{ d.jp }}</div>
          <div class="cn">{{ d.name }}</div>
          <div class="en">{{ d.en }}</div>
        </div>

        <div class="art-line"><span class="label">血鬼术</span>{{ d.art }}</div>
        <p class="intro">{{ d.intro }}</p>

        <div class="traits">
          <span v-for="t in d.traits" :key="t">{{ t }}</span>
        </div>

        <dl class="meta">
          <div><dt>出没</dt><dd>{{ d.field }}</dd></div>
          <div><dt>讨伐要点</dt><dd>{{ d.weak }}</dd></div>
        </dl>

        <div class="moon-foot">
          <div class="stat">
            <span class="label">威胁</span><b class="rank-stars">{{ stars(d.difficulty) }}</b>
            <span class="label hp">体力</span><b>{{ d.hp }}</b>
          </div>
          <button type="button" class="fight-btn" @click="challenge(d)">拔 刀 · 讨 伐</button>
        </div>
      </article>
    </div>

    <footer class="codex-foot">
      <span>— 悪鬼滅殺 —</span>
      <span>资料出自《鬼灭之刃》本篇设定；点击任一「讨伐」进入战场，挥刀削减其体力。</span>
    </footer>
  </div>
</template>

<style scoped>
.codex{
  width:100%;max-width:1180px;margin:0 auto;
  padding:0 4px 60px;
  font-family:"Noto Serif SC","Songti SC","STSong","Yu Mincho",serif;
  color:#f6efe4;
}

/* ---------- 页头 ---------- */
.codex-head{
  display:flex;align-items:flex-end;justify-content:space-between;gap:24px;flex-wrap:wrap;
  padding-bottom:22px;border-bottom:1px solid rgba(246,227,161,.28);
}
.head-left{display:flex;align-items:center;gap:22px}
.crest{
  width:64px;height:64px;flex:none;display:grid;place-items:center;font-size:30px;
  border-radius:50%;color:#fff2d8;
  background:radial-gradient(circle at 38% 34%,#e63946,#7a0b1e 72%);
  box-shadow:0 0 0 2px rgba(246,227,161,.5),0 0 26px rgba(230,57,70,.55);
}
.eyebrow{font-size:11px;letter-spacing:.42em;color:#d4af37;margin-bottom:8px}
.head-title h1{
  font-size:clamp(30px,4vw,46px);font-weight:700;letter-spacing:.22em;line-height:1.1;
  background:linear-gradient(180deg,#fff6e6,#e8c979 70%,#b8862f);
  -webkit-background-clip:text;background-clip:text;color:transparent;
}
.head-title .sub{margin-top:10px;font-size:11px;letter-spacing:.2em;color:#b9a99b}
.head-actions{display:flex;gap:10px;flex-wrap:wrap}
.ghost-btn{
  font-family:inherit;font-size:11px;letter-spacing:.16em;color:#f6e3a1;
  background:rgba(255,255,255,.03);border:1px solid rgba(246,227,161,.3);
  padding:9px 15px;border-radius:6px;cursor:pointer;transition:.25s ease;
}
.ghost-btn:hover{border-color:#d4af37;background:rgba(212,175,55,.12);color:#fff6e6}

.lede{
  margin:20px 0 30px;max-width:860px;font-size:13px;line-height:2;letter-spacing:.06em;color:#c9b8a9;
}

/* ---------- 通用元素 ---------- */
.label{
  display:inline-block;margin-right:10px;padding:2px 8px;font-size:10px;letter-spacing:.16em;
  color:var(--c1,#d4af37);border:1px solid var(--line,rgba(246,227,161,.3));border-radius:3px;
  white-space:nowrap;vertical-align:baseline;
}
.art-line{font-size:13px;letter-spacing:.08em;color:var(--c3,#fff);line-height:1.9}
.intro{font-size:12.5px;line-height:2.05;letter-spacing:.04em;color:#cdbeb0;margin-top:12px}
.traits{display:flex;flex-wrap:wrap;gap:7px;margin-top:14px}
.traits span{
  font-size:10.5px;letter-spacing:.1em;color:var(--c3,#f6efe4);
  padding:4px 10px;border-radius:20px;
  background:var(--deep,rgba(255,255,255,.06));
  border:1px solid var(--line,rgba(246,227,161,.2));
}
.stat{font-size:11px;letter-spacing:.1em;color:#b9a99b;display:flex;align-items:center;gap:8px}
.stat b{font-weight:400;color:var(--c1,#d4af37);letter-spacing:.16em}
.rank-stars{font-size:12px}
.stat .hp{margin-left:10px}
.fight-btn{
  font-family:inherit;font-size:11.5px;letter-spacing:.2em;cursor:pointer;
  padding:11px 20px;border-radius:6px;white-space:nowrap;
  color:#08060a;font-weight:700;
  background:linear-gradient(135deg,var(--c3,#f6e3a1),var(--c1,#d4af37));
  border:1px solid var(--c1,#d4af37);
  box-shadow:0 6px 22px var(--glow,rgba(212,175,55,.3));
  transition:.25s ease;
}
.fight-btn:hover{transform:translateY(-2px);filter:brightness(1.12);box-shadow:0 10px 30px var(--glow,rgba(212,175,55,.45))}
.fight-btn:active{transform:translateY(0)}

/* ---------- 鬼王大卡 ---------- */
.king{
  position:relative;display:grid;grid-template-columns:minmax(190px,.8fr) minmax(230px,.85fr) 2fr;gap:0;
  border:1px solid var(--line);border-left:3px solid var(--c1);
  border-radius:14px;overflow:hidden;
  background:
    radial-gradient(120% 140% at 0% 0%,var(--deep),transparent 60%),
    linear-gradient(150deg,var(--bg2),rgba(8,5,7,.92) 70%);
  box-shadow:0 20px 60px rgba(0,0,0,.6),0 0 40px var(--glow);
}
.king::after{
  content:"";position:absolute;inset:0;pointer-events:none;opacity:.05;
  background-image:repeating-linear-gradient(45deg,transparent 0 20px,var(--c1) 20px 21px);
}
/* 鬼王肖像：独立成列铺满整卡，取景略偏上以突出面部 */
.king-photo{
  position:relative;overflow:hidden;min-height:320px;
  border-right:1px solid var(--line);
  background:linear-gradient(180deg,var(--deep),rgba(8,5,7,.9));
}
.king-photo img{
  width:100%;height:100%;display:block;object-fit:cover;object-position:center 24%;
  filter:saturate(.96) contrast(1.03);
}
.king-photo::after{
  content:"";position:absolute;inset:0;pointer-events:none;
  background:linear-gradient(180deg,transparent 42%,rgba(8,5,7,.35) 70%,rgba(8,5,7,.82));
}
.photo-tag{
  position:absolute;z-index:2;left:18px;bottom:16px;
  font-size:10px;letter-spacing:.28em;color:#f6e3a1;
  padding:5px 10px;border:1px solid var(--line);border-radius:3px;
  background:rgba(8,5,7,.55);backdrop-filter:blur(3px);
}
.king-left{
  padding:34px 30px;display:flex;flex-direction:column;align-items:flex-start;gap:26px;
  border-right:1px solid var(--line);
  background:linear-gradient(180deg,var(--deep),transparent);
}
.rank-badge{
  width:70px;height:70px;flex:none;display:grid;place-items:center;position:relative;
  border:1px solid var(--line);border-radius:50%;
  background:radial-gradient(circle at 40% 35%,var(--deep),transparent 72%);
  box-shadow:inset 0 0 22px var(--deep),0 0 20px var(--glow);
}
.rank-badge::after{content:"";position:absolute;inset:5px;border:1px dashed var(--line);border-radius:50%}
.rank-badge span{font-size:32px;color:var(--c1);text-shadow:0 0 16px var(--glow)}
.king-badge{width:84px;height:84px}
.king-badge span{font-size:38px}
.rank-line{font-size:11px;letter-spacing:.3em;color:var(--c1);margin-bottom:14px}
.king-name .jp{
  font-size:clamp(28px,3.2vw,42px);letter-spacing:.1em;line-height:1.2;
  color:#fff; text-shadow:0 0 24px var(--glow);
}
.king-name .cn{margin-top:10px;font-size:16px;letter-spacing:.32em;color:var(--c3)}
.king-name .en{margin-top:12px;font-family:Georgia,serif;font-size:10px;letter-spacing:.28em;color:#8c7f78}
.king-body{padding:30px 34px}
.king-body .intro{max-width:none}
.king-body .meta-row{
  display:grid;grid-template-columns:1fr 1.4fr;gap:18px;
  margin-top:18px;font-size:11.5px;line-height:1.9;letter-spacing:.04em;color:#c9b8a9;
}
.king-foot{
  display:flex;align-items:center;gap:26px;flex-wrap:wrap;
  margin-top:24px;padding-top:20px;border-top:1px solid var(--line);
}

/* ---------- 区段标题 ---------- */
.section-label{
  display:flex;align-items:center;gap:18px;margin:42px 0 22px;
  font-size:15px;letter-spacing:.34em;color:#f6e3a1;
}
.section-label i{flex:1;height:1px;background:linear-gradient(90deg,rgba(212,175,55,.5),transparent)}
.section-label small{font-family:Georgia,serif;font-size:10px;letter-spacing:.24em;color:#8c7f78}

/* ---------- 卷首群像绘卷 ---------- */
.group-shot{
  position:relative;height:320px;margin:0 0 22px;overflow:hidden;
  border:1px solid rgba(246,227,161,.28);border-radius:12px;
  box-shadow:0 18px 50px rgba(0,0,0,.55);
}
.group-shot img{
  width:100%;height:100%;display:block;object-fit:cover;object-position:center 15%;
  filter:saturate(.94) contrast(1.02);
}
.group-shot::after{
  content:"";position:absolute;inset:0;pointer-events:none;
  background:
    linear-gradient(90deg,rgba(8,5,7,.5),transparent 42%,rgba(8,5,7,.25)),
    linear-gradient(0deg,rgba(8,5,7,.88),transparent 52%);
}
.group-shot figcaption{
  position:absolute;z-index:2;left:24px;bottom:18px;
  font-size:11px;letter-spacing:.24em;color:#f6e3a1;
  text-shadow:0 2px 12px rgba(0,0,0,.9);
}

/* ---------- 上弦卡片 ---------- */
.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
/* 卡片肖像：按群像绘卷中对应人物裁切，底部渐隐融入卡面 */
.moon-photo{
  position:relative;height:172px;margin-bottom:18px;overflow:hidden;
  border:1px solid var(--line);border-radius:8px;
  background:#08050a;box-shadow:inset 0 0 30px rgba(0,0,0,.6);
}
.moon-photo img{
  width:100%;height:100%;display:block;object-fit:cover;object-position:center 28%;
  transition:transform .5s ease;
}
.moon:hover .moon-photo img{transform:scale(1.06)}
.moon-photo::after{
  content:"";position:absolute;left:0;right:0;bottom:0;height:62px;pointer-events:none;
  background:linear-gradient(transparent,rgba(8,5,7,.82));
}
.moon-photo.is-empty{
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;text-align:center;
  background:repeating-linear-gradient(45deg,rgba(246,227,161,.025) 0 12px,transparent 12px 24px);
}
.moon-photo.is-empty span{font-size:13px;letter-spacing:.3em;color:var(--c1);opacity:.9}
.moon-photo.is-empty small{font-size:10px;letter-spacing:.14em;color:#7d6f68}
.moon-photo.is-empty::after{display:none}
.moon{
  position:relative;display:flex;flex-direction:column;
  padding:24px 22px 20px;border-radius:12px;
  border:1px solid var(--line);border-top:2px solid var(--c1);
  background:
    radial-gradient(130% 90% at 100% 0%,var(--deep),transparent 62%),
    linear-gradient(165deg,var(--bg2),rgba(8,5,7,.9) 72%);
  box-shadow:0 14px 40px rgba(0,0,0,.5);
  transition:transform .3s ease,box-shadow .3s ease;
}
.moon:hover{transform:translateY(-5px);box-shadow:0 20px 50px rgba(0,0,0,.6),0 0 28px var(--glow)}
.moon-top{display:flex;align-items:center;gap:14px}
.moon-top .rank-badge{width:52px;height:52px}
.moon-top .rank-badge span{font-size:23px}
.rank-note{font-size:11px;letter-spacing:.14em;color:var(--c1);line-height:1.7}
.moon-name{margin-top:18px}
.moon-name .jp{font-size:24px;letter-spacing:.08em;color:#fff;text-shadow:0 0 18px var(--glow);line-height:1.3}
.moon-name .cn{margin-top:6px;font-size:13px;letter-spacing:.24em;color:var(--c3)}
.moon-name .en{margin-top:6px;font-family:Georgia,serif;font-size:9.5px;letter-spacing:.22em;color:#8c7f78}
.moon .art-line{margin-top:18px;padding-top:16px;border-top:1px solid var(--line)}
.moon .intro{flex:1}
.meta{margin-top:16px;display:flex;flex-direction:column;gap:9px}
.meta>div{display:flex;gap:10px;font-size:11px;line-height:1.8;color:#b9a99b}
.meta dt{flex:none;width:58px;letter-spacing:.1em;color:var(--c1);opacity:.9}
.meta dd{margin:0;flex:1;letter-spacing:.02em}
.moon-foot{
  display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;
  margin-top:20px;padding-top:16px;border-top:1px solid var(--line);
}
.moon-foot .fight-btn{padding:10px 15px;font-size:10.5px}

.codex-foot{
  margin-top:40px;padding-top:20px;border-top:1px solid rgba(246,227,161,.16);
  display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;
  font-size:10.5px;letter-spacing:.14em;color:#7d6f68;
}
.codex-foot span:first-child{color:#d4af37;letter-spacing:.32em}

@media(max-width:1000px){
  .grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .king{grid-template-columns:1fr}
  .king-photo{height:240px;min-height:0;border-right:0;border-bottom:1px solid var(--line)}
  .king-left{flex-direction:row;align-items:center;border-right:0;border-bottom:1px solid var(--line);padding:24px}
  .king-body .meta-row{grid-template-columns:1fr}
}
@media(max-width:680px){
  .grid{grid-template-columns:1fr}
  .codex-head{align-items:flex-start}
  .head-left{gap:14px}
  .crest{width:50px;height:50px;font-size:24px}
  .king-body{padding:22px 20px}
  .king-foot{gap:14px}
  .moon{padding:20px 18px}
  .group-shot{height:220px}
  .group-shot figcaption{left:16px;bottom:14px;font-size:10px;letter-spacing:.14em}
  .moon-photo{height:150px}
}
@media(prefers-reduced-motion:reduce){
  .moon,.fight-btn{transition:none}
}
</style>
