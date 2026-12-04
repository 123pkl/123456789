import { createRouter, createWebHashHistory } from 'vue-router'
import LoginCard from '../components/LoginCard.vue'
import RegisterCard from '../components/RegisterCard.vue'
import DemonCodex from '../components/DemonCodex.vue'

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'login', component: LoginCard },
  { path: '/register', name: 'register', component: RegisterCard },
  // 恶鬼录：上弦鬼与鬼王资料 + 选择对手进入讨伐（无需登录）
  { path: '/demons', name: 'demons', component: DemonCodex }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior: () => ({ top: 0 })
})

export default router
