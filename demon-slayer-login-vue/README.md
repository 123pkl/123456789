# 鬼滅の刃 · 鬼杀队登录 / 注册（Vue 3 + Vite）

由单文件 HTML 页面迁移而来的 Vue 项目，视觉风格与交互保持不变，并新增了完整的注册功能。

## 功能

- **登录页** `/login`：账号密码校验、错误提示、演示账号一键体验。
- **注册页** `/register`：名号、口令、确认口令、呼吸流派、队规确认；前端校验（必填、口令长度 ≥6、两次一致）。
- **注册 → 登录闭环**：注册与登录均调用 Spring Boot 后端接口 `/api/auth/register`、`/api/auth/login`，账号数据存后端 `data/kimetsu_users.json`（JSON 文件持久化，重启不丢；见后端项目 `D:\workSpace\springBootTest`）。
- **前端风格完全保留**：红日、富士山、樱花粒子、毛玻璃卡片等视觉不变。
- **队士任务与小游戏** `/arcade`：5 项每日任务、两个小游戏和奖励中心；完成任务可领取勾玉、称号与秘藏道具。

## 连接后端（重要）

前端依赖后端服务，请先启动后端（Spring Boot，端口 8081），再启动前端：

```bash
# 1. 启动后端：在 D:\workSpace\springBootTest 打包并运行
#    PowerShell: .\mvnw.cmd -q -DskipTests clean package
#    java -Dfile.encoding=UTF-8 -jar target\springBootTest-0.0.1-SNAPSHOT.jar --server.port=8081
#    账号无需建库：首次启动自动生成 data/kimetsu_users.json 并预置演示账号

# 2. 启动前端
npm install
npm run dev
```

`vite.config.js` 已配置代理：`/api` → `http://192.168.68.69:8081`，无需关心跨域（后端 `@CrossOrigin` 也已兜底）。
后端接口实现见 `D:\workSpace\springBootTest\...\AuthController.java`（ping / register / login / me）。

可用演示账号：
- `炭治郎` / 任意口令（后端特判的演示账号）
- `灶门炭治郎` / `灶门祢豆子` / `水柱义勇` / `炎柱炼狱`，口令均 `123456`（后端预置账号）

### 任务、小游戏与奖励

入口：登录页「✦ 队士任务 · 小游戏与奖励」、恶鬼录页头按钮，或直接访问 `/#/arcade`。

- **每日任务**：登录/体验、查阅恶鬼录、记忆试炼、呼吸节拍、初斩恶鬼；按自然日重置。
- **小游戏**：`日轮刀记忆试炼`（配对 6 组呼吸纹章）、`全集中 · 呼吸节拍`（20 秒内命中 8 次目标）。
- **奖励**：完成后在任务页点击「领取奖励」或「一键领取奖励」，获得勾玉、称号和道具；累计勾玉会提升队士阶级。
- **持久化**：任务状态、奖励、称号和历史记录保存在 `localStorage['kimetsu_quests_v1']`；讨伐胜利由战斗页写入 `kimetsu_battle_victory_v1`，返回任务中心时自动同步。
- 无需后端接口，纯前端即可使用。

> 更完整的启动/自检说明见同目录《给AI的启动速查手册.md》。

## 目录结构

```
demon-slayer-login-vue/
├── index.html                   # 入口 HTML
├── package.json                 # 项目依赖与脚本
├── vite.config.js               # Vite 配置
├── README.md
└── src/
    ├── main.js                  # 应用入口（挂载路由）
    ├── App.vue                  # 根组件：全局背景 + router-view
    ├── style.css                # 全局样式（原页面 CSS + 注册页补充样式）
    ├── router/
    │   └── index.js             # 路由：/login、/register（hash 模式）
    ├── utils/
    │   └── accounts.js          # 账号接口封装：注册/登录/会话 + token
    └── components/
        ├── SceneBackground.vue  # 背景场景：红日/山脉/云纹/星空/樱花与火星粒子
        ├── LoginCard.vue        # 登录卡片
        └── RegisterCard.vue     # 注册卡片
```

## 启动

需要 Node.js 18+。

```bash
npm install
npm run dev
```

浏览器打开终端提示的地址（默认 http://192.168.68.69:5173）。

## 构建

```bash
npm run build
npm run preview
```

构建产物在 `dist/`，路由使用 hash 模式，可直接静态部署。
