<script setup>
import { onMounted } from 'vue'
import SceneBackground from './components/SceneBackground.vue'
import LoginParticles from './components/LoginParticles.vue'
import { verifySession } from './utils/accounts.js'

// 应用启动时校验会话：token 无效/过期则清除本地登录态
onMounted(() => {
  verifySession()
})
</script>

<template>
  <!-- 全局背景固定不动，页面切换只影响上层卡片；图鉴页内容密集，人物需退为淡背景 -->
  <SceneBackground :class="{ 'scene-codex': ['/demons', '/arcade'].includes($route.path), 'scene-login': $route.path === '/login' }" />
  <!-- 粒子层只在登录页挂载，位于背景之上、内容之下 -->
  <LoginParticles v-if="$route.path === '/login'" />
  <!-- 图鉴页内容较长，切换为顶部对齐 + 独立滚动，避免 flex 居中裁掉页头 -->
  <div class="wrap" :class="{ 'wrap-codex': ['/demons', '/arcade'].includes($route.path), 'wrap-login': $route.path === '/login' }">
    <router-view v-slot="{ Component }">
      <transition name="page" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
  </div>
</template>
