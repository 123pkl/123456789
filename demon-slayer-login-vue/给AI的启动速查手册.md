# ⚡ 给 AI 的启动速查手册（2026-11-27 按实物重写，2026-12-04 再次校准）

> **重要**：历史版本曾描述一套「MySQL + JWT + 限流 + sql 脚本」的完整后端，
> 经 2026-11-27 实测，该后端在本机磁盘上**并不存在**（无 jdbc/mysql 依赖、
> 无数据源配置、无 sql 脚本）。勿再引用旧描述。
>
> **2026-12-04 校准**：当时手册声称已补齐的 `AuthController.java` 在磁盘上同样缺失，
> 现已按本手册规格重建（见第三节），并留有备份与启动脚本自愈。
> **2026-12-04 新增功能**：恶鬼录图鉴（上弦鬼 + 鬼王无惨）与「选其一讨伐」挑战模式，
> 见「一·补二」；桌面快捷脚本曾丢失，已从项目根目录副本恢复。
> 本版每一行都对应当前真实代码；动手前请以磁盘实物为准再核一次。

---

## 一、项目全景

- **类型**：鬼灭之刃主题的登录 / 注册系统，前后端分离。
- **前端**：Vue 3 + Vite，源码 `demon-slayer-login-vue/`，端口 **5173**。
- **后端**：Spring Boot 3.4.5（Java 17 目标，本机 JDK 21），源码在
  `D:\workSpace\springBootTest`，端口 **8081**，`--server.port=8081` 必须带。
  - ⚠️ 后端源码**不在** `123456789` 项目根目录里；根目录那个 `pom.xml` / `src`
    只是空的 demo 壳（`spring.application.name=demo`，无任何接口），别去启动它。
- **持久化**：账号存 **JSON 文件** `D:\workSpace\springBootTest\data\kimetsu_users.json`，
  重启不丢。**不是 MySQL**。文件不存在时首次启动自动 seed 4 个预置账号。
- MySQL 3306 本机虽有服务在跑，但本后端**未连接任何数据库**。

## 一·补、页面串联（登录应用 ↔ 炭治郎战斗页）

- **战斗页**：项目根目录 `tanjiro-battle.html`，独立单文件 HTML（自带 CSS/JS，全屏呼吸特效），**不复制**。
  由 `vite.config.js` 里的 `battlePage()` 插件挂到 `/tanjiro-battle.html`：dev 用中间件实时读盘，build 用 `generateBundle` 输出进 `dist/`。
  因此它与登录应用**同源**（都是 `192.168.68.69:5173`），能读到同一份 `localStorage` 登录态。
- **登录 → 战场**：登录成功遮罩（含演示账号）新增「拔刀 · 进入战场」按钮 → `window.location.href='/tanjiro-battle.html'`（`LoginCard.vue` 的 `enterBattle()`）。
- **战场 → 登录**：战斗页 topbar 显示当前队员名与呼吸流派（读 `kimetsu_session_v1`），
  「← 返回登录 / 退出」按钮清除 `kimetsu_session_v1` + `kimetsu_token_v1` 并跳 `/#/login`。未登录直接打开则显示「未入队 · 体验模式」，可正常浏览特效。
- 本地双击 `tanjiro-battle.html`（`file:` 协议）时，返回按钮回退到 `http://192.168.68.69:5173/#/login`。

## 一·补二、恶鬼录与讨伐模式（2026-12-04 新增）

- **入口**：`http://192.168.68.69:5173/#/demons`（hash 路由，**无需登录**）。
  登录卡片底部有「◈ 恶鬼录」入口，登录成功遮罩另有「选择对手」按钮。
- **内容**：鬼王「鬼舞辻无惨」独立大卡 + 上弦七张卡（黑死牟 / 童磨 / 猗窝座 /
  半天狗 / 鸣女 / 玉壶 / 堕姬·妓夫太郎）。半天狗标「前任」、鸣女标「继任」，
  同为「上弦之肆」的不同时期；每张含席位、血鬼术、介绍、特性、出没、
  讨伐要点、威胁星级与体力值。
- **单一数据源**：`src/data/demons.js`（`ALL_DEMONS` / `DEMON_KING` / `UPPER_MOONS` /
  `findDemon` / `setChallenge`）。图鉴 import 它渲染；选中后 `setChallenge()` 把整份资料
  写入 `localStorage['kimetsu_challenge_v1']`，再跳 `/tanjiro-battle.html?demon=<id>`。
  战斗页是独立单文件 HTML、不参与 Vite 构建，因此走同源 localStorage 传数据，
  **不改 vite.config.js、不复制第二份资料**。
- **双重校验**：战斗页只有「URL 里的 `demon` 参数」与「localStorage 里的 `id`」一致
  才进入讨伐模式；不带参数直接打开仍是原来的炭治郎展示页（向后兼容）；
  参数存在但资料读不到时显示「未读取到对手资料」并引导返回图鉴。
- **讨伐玩法**：按对手 `theme` 覆盖 `--c1/--bg/...` CSS 变量（inline style 优先于
  `[data-mode=fire]` 规则），显示席位纹章、名字、血条与连斩数；
  点击画面 / 空格挥刀扣血，点底部剑型卡为「重击」（伤害 ×1.6），18% 概率会心；
  每四刀闪一次对手的血鬼术反击提示；体力归零弹出「悪鬼滅殺」结算
  （挥刀数 + 用时），可「再战」或「返回恶鬼录」。
  返回按钮在讨伐模式下**不清除登录态**（`wantCodex` 分支）。
- **布局**：图鉴内容长，`App.vue` 给 `.wrap` 加 `wrap-codex` class
  （`height:100vh; align-items:flex-start; overflow-y:auto`），
  否则 flex 居中会把页头裁掉、滚不到顶部。

## 一·补三、队士任务与小游戏（2026-12-14 新增）

- **入口**：`http://192.168.68.69:5173/#/arcade`；登录页、恶鬼录页头均有入口，无需登录。
- **单一数据源**：`src/utils/quests.js` 定义 5 项每日任务、奖励、本地存储与领取逻辑；
  `src/components/QuestArcade.vue` 同时承载任务中心、奖励钱包和两个小游戏。
- **小游戏**：记忆试炼（12 张牌 / 6 组呼吸纹章）、呼吸节拍（九宫格 20 秒命中 8 次）；
  通关自动调用 `completeQuest()`，但奖励需在任务页点击领取。
- **奖励**：勾玉、称号、道具与阶级（见习队士→正式队士→柱候补→柱→传说剑士），
  状态存 `localStorage['kimetsu_quests_v1']`，任务按自然日重置，累计奖励永久保留。
- **自动完成任务**：登录成功/演示登录完成 `login`；进入恶鬼录完成 `codex`；
  讨伐胜利在 `tanjiro-battle.html` 的 `victory()` 写入 `kimetsu_battle_victory_v1`，
  任务中心挂载时由 `syncBattleVictory()` 同步完成 `battle` 任务。

## 二、一键启动（用户说「启动项目」就做这个）

**首选：双击桌面 `启动鬼灭项目.bat`**；停止用桌面 `停止鬼灭项目.bat`。
项目目录内的 `一键启动.bat` / `一键停止.bat` 逻辑相同，也可直接双击。

启动脚本（正文纯 ASCII + `chcp 65001`，不会乱码）固定 7 步：

1. 校验 java / npm 与后端源码目录存在；
2. 按 8081 / 5173 端口清理旧进程（必须先清，否则 Windows 下 jar 被占用，`clean` 删不掉）；
3. **接口文件自愈**：若后端 `AuthController.java` 缺失（环境重置常见），
   自动从 `123456789/backend-patch/AuthController.java` 复制补回；
4. `clean package` 重新打包后端；
5. `start` 拉起后端 8081 与前端 5173 两个独立日志窗口
   （标题 `Kimetsu-Backend-8081` / `Kimetsu-Frontend-5173`）；
6. **健康轮询**：每秒检查 `/api/auth/ping` 返回 `pong` 且前端首页 200，最多 90 秒，
   而不是固定等 12 秒；轮询延时用 `ping -n 2 127.0.0.1`
   （`timeout /t` 在 stdin 被重定向时会失效，导致轮询空转、假超时）；
7. 就绪后打印地址并自动打开 `http://192.168.68.69:5173/#/login`，启动窗口 10 秒后自动关闭。

`node_modules` 缺失时会自动 `npm install`。后端源码目录、jar 名、前端目录都写在
bat 开头几行 `set "XXX=..."` 里，项目迁移时只改这几行。

> 原计划用 `.lnk` 桌面快捷方式，但 PowerShell COM (`WScript.Shell`) 被安全策略拦截，
> 因此改用可直接双击的 `.bat`，效果相同且更好改。

**停止**：双击 `停止鬼灭项目.bat`（按端口 kill + 清理两个残留日志窗口）。

**手动启动（不用脚本时，推荐 PowerShell）**
```powershell
# 后端
Set-Location "D:\workSpace\springBootTest"
$env:MAVEN_OPTS = "-Dfile.encoding=UTF-8"
.\mvnw.cmd -q -DskipTests clean package
java -Dfile.encoding=UTF-8 -jar target\springBootTest-0.0.1-SNAPSHOT.jar --server.port=8081

# 前端
Set-Location "<项目>\demon-slayer-login-vue"
npm install   # 仅 node_modules 缺失时
npm run dev
```
必须用 PowerShell 跑 `mvnw.cmd`；**bash 调 mvnw 会报 classworlds 错误**。
重打包前先停掉正在运行的 java（否则 Windows 下 jar 被占用，`clean` 删不掉）。

## 三、当前已实现的接口（基础路径 `/api/auth`）

代码位置：`D:\workSpace\springBootTest\src\main\java\com\fenglin\springboottest\AuthController.java`
（**2026-12-04 重建**：原文件在磁盘上缺失，按本手册规格实现，单文件自包含，
**零新增 Maven 依赖**）。备份在 `123456789/backend-patch/AuthController.java`，
启动脚本第 3 步会自动检测并补回。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/ping` | 健康检查 → `{"code":200,"msg":"pong"}` |
| POST | `/register` | `{name,password,breath}` → 口令 ≥6 位，名号不可重复 |
| POST | `/login` | `{name,password}` → `data` 含 `token`（JWT，12h） |
| GET | `/me` | Header `Authorization: Bearer <token>` → 当前账号 |

响应统一 `{"code":200,"msg":"...","data":{...}}`，`code=200` 成功、`400` 失败。
另外还有一个教学 demo 控制器 `UserController`（`/user/*`），与登录无关。

## 四、安全特性（均为 JDK 原生实现，未引第三方库）

- **持久化**：`data/kimetsu_users.json`（相对后端工作目录，故必须从该目录启动）。
- **口令**：PBKDF2WithHmacSHA256 + 16 字节随机盐，60000 轮，不明文存储。
- **JWT**：`HmacSHA256` 手写签发 / 校验，12 小时过期；密钥见 `AuthController` 常量。
- **限流**：登录「同 IP + 名号」连续失败 5 次锁 60s；注册同 IP 限流。
- **CORS**：`@CrossOrigin(origins="*")` 兜底；前端走 Vite 代理，正常无需跨域。
- 演示账号 `炭治郎` / `demo` 任意口令可登录（后端特判，返回 `demo:true`）。

## 五、关键文件索引

| 文件 | 作用 |
|---|---|
| 后端 `src/.../AuthController.java` | 4 个接口 + 存储 + JWT + 限流（全部逻辑都在这一个文件） |
| 后端 `data/kimetsu_users.json` | 账号数据（运行时生成，重启不丢） |
| 后端 `src/main/resources/application*.properties` | 仅 `profiles.active=dev` / 端口 / 日志，无数据源 |
| 后端 `pom.xml` | web / thymeleaf / devtools / test，**无 jdbc、无 mysql** |
| 前端 `src/utils/accounts.js` | `/api/auth` 封装、token 存储、`verifySession()` |
| 前端 `src/data/demons.js` | 上弦/鬼王资料单一数据源 + localStorage 传递（`setChallenge`） |
| 前端 `src/utils/quests.js` | 每日任务、奖励、称号、勾玉与 localStorage 状态 |
| 前端 `src/components/QuestArcade.vue` | 任务中心 + 记忆试炼 / 呼吸节拍两个小游戏 |
| 前端 `src/components/DemonCodex.vue` | 恶鬼录图鉴页（路由 `/demons`） |
| 前端 `src/router/index.js` | 路由：`/login`、`/register`、`/demons` |
| 前端 `vite.config.js` | 代理 `/api` → 8081；挂载根目录 `tanjiro-battle.html` |
| 项目 `tanjiro-battle.html` | 炭治郎展示页 + 讨伐挑战模式（`?demon=<id>`） |
| 桌面 `启动鬼灭项目.bat` / `停止鬼灭项目.bat` | 首选一键入口（绝对路径，可双击） |
| 项目 `一键启动.bat` / `一键停止.bat` / `启动鬼灭项目.bat` / `停止鬼灭项目.bat` | `%~dp0` 版本；桌面脚本丢失时从这里复制恢复 |
| 项目 `backend-patch/AuthController.java` | 登录接口备份，供启动脚本自愈 |

## 六、自检命令

```bash
curl --noproxy '*' http://192.168.68.69:8081/api/auth/ping
curl --noproxy '*' http://192.168.68.69:5173/api/auth/ping
curl --noproxy '*' -X POST http://192.168.68.69:5173/api/auth/login \
  -H "Content-Type: application/json" -d '{"name":"灶门炭治郎","password":"123456"}'

# 新增页面（hash 路由由前端处理，直接 curl 只会拿到 index.html）
curl --noproxy '*' -o /dev/null -w '%{http_code}\n' 'http://192.168.68.69:5173/#/demons'
curl --noproxy '*' 'http://192.168.68.69:5173/tanjiro-battle.html?demon=akaza' | grep -c foePanel
npm run build   # 在 demon-slayer-login-vue 下，验证图鉴组件可构建
```
本机有 `HTTP_PROXY`，`curl 192.168.68.69` 会被干扰，**必须加 `--noproxy '*'`**。
新增功能的真实渲染 / 交互可用系统自带 Chrome 无头模式 + CDP 验证，无需额外下载浏览器。

## 七、测试账号

| 账号 | 口令 |
|---|---|
| `炭治郎` / `demo` | 任意（演示账号） |
| `灶门炭治郎` / `灶门祢豆子` / `水柱义勇` / `炎柱炼狱` | `123456` |

前端还有纯前端的「演示账号一键体验」按钮（`loginDemo()`），不发请求、无 token。

## 八、已知的坑

1. **端口随机化**：必须 `--server.port=8081`；脚本已处理。
2. **jar 被占用**：旧后端运行时 `clean` 删不掉 jar，先按端口 kill 旧进程。
3. **bash 调 mvnw**：报 classworlds 错误，用 PowerShell 或 bat。
4. **中文 bat 乱码**：bat 正文保持纯 ASCII + `chcp 65001`，勿写中文提示。
5. **后台进程被清理**：AI 沙箱里工具启动的后台进程可能随会话消失；
   用户自己双击 bat 启动的独立窗口不受限。
6. **文档与实物不符**：旧版手册描述的 MySQL 版后端不存在，以本版为准。
7. **前端路径**：`vite.config.js` 代理到 8081，直连后端时 CORS 已兜底。
8. **接口文件会被重置**：2026-11-27 手册称已补齐 `AuthController.java`，
   2026-12-04 实测磁盘上并不存在；现已重建 + 备份 + 启动脚本自愈，别再假设它一定在。
9. **`timeout` 在重定向环境失效**：健康检查轮询用 `ping -n 2 127.0.0.1` 延时，
   否则 stdin 被重定向时 `timeout /t` 立即返回，90 次轮询空转造成假超时。
10. **COM 建快捷方式被拦**：`WScript.Shell` 创建 .lnk 会被安全策略拒绝，用桌面 .bat 代替。
11. **AI 演练会替换进程**：脚本第 2 步会杀掉会话内旧服务并重启；演练后需重新确认端口，
    必要时手动恢复。用户自己双击 bat 启动的独立窗口不受会话清理影响。
12. **长页面 flex 居中裁头**：`.wrap` 默认 `align-items:center`，内容超高时页头滚不到；
    图鉴页必须加 `wrap-codex`（固定 `100vh` + 顶部对齐 + 内部滚动）。
13. **战斗页不吃 Vite 构建**：`tanjiro-battle.html` 是独立 HTML，不能 `import` 前端模块；
    跨页传数据只能走同源 localStorage / URL query，且要双重校验避免误入讨伐模式。
14. **桌面脚本可能被清**：2026-12-04 发现桌面两个 bat 曾消失，项目根目录仍保有
    同名副本，直接复制回桌面即可恢复；别假设桌面入口永远存在。
