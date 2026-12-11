<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'

// 仅登录页使用的粒子层：蓝白水光 + 橙色火星，缓慢上升漂移并闪烁
const canvasEl = ref(null)
let raf = 0
let onResize = null

onMounted(() => {
  const cv = canvasEl.value
  const ctx = cv.getContext('2d')
  const particles = []
  let w, h, dpr

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    w = cv.clientWidth
    h = cv.clientHeight
    cv.width = w * dpr
    cv.height = h * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  function newParticle(initial) {
    return {
      x: Math.random() * w,
      y: initial ? Math.random() * h : h + 12 + Math.random() * 70,
      r: 0.8 + Math.random() * 2.6,
      vy: -(0.16 + Math.random() * 0.78),
      vx: (Math.random() - 0.5) * 0.55,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.006 + Math.random() * 0.016,
      alpha: 0.45 + Math.random() * 0.5,
      warm: Math.random() > 0.74
    }
  }

  resize()
  const count = Math.min(170, Math.round((w * h) / 7000))
  for (let i = 0; i < count; i++) particles.push(newParticle(true))

  function loop() {
    ctx.clearRect(0, 0, w, h)
    particles.forEach((p, i) => {
      p.sway += p.swaySpeed
      p.y += p.vy
      p.x += p.vx + Math.sin(p.sway) * 0.35
      const a = p.alpha * (0.55 + 0.45 * Math.sin(p.sway * 2))
      // 外层柔光晕
      ctx.fillStyle = p.warm
        ? `rgba(255,145,60,${a * 0.2})`
        : `rgba(120,195,255,${a * 0.2})`
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.6, 0, Math.PI * 2); ctx.fill()
      // 内核亮点
      ctx.fillStyle = p.warm
        ? `rgba(255,196,120,${a})`
        : `rgba(205,238,255,${a})`
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill()
      // 少量细光痕，强化流动感
      if (p.r > 2.2 && !p.warm) {
        ctx.strokeStyle = `rgba(150,215,255,${a * 0.28})`
        ctx.lineWidth = 0.7
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 8, p.y - p.vy * 8); ctx.stroke()
      }
      if (p.y < -24 || p.x < -40 || p.x > w + 40) particles[i] = newParticle(false)
    })
    raf = requestAnimationFrame(loop)
  }
  loop()

  onResize = resize
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  if (onResize) window.removeEventListener('resize', onResize)
})
</script>

<template>
  <canvas ref="canvasEl" class="login-particles"></canvas>
</template>
