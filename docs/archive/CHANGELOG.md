# 开发者日志（Developer Log）

按版本号记录每次改动的时间点、回溯点文档路径、git commit 信息。
规范见 `CLAUDE.md`；各版本回溯点详情见 `docs/archive/version/`。
注意：本文件是**本工程治理日志**。

---

## v0.0.1 — 工程初始化

- **时间点**（UTC+8）：
  - 2026-12-07 21:16–21:30 源码准备与导入，完成 3 处最小适配；
  - 2026-12-08 09:20–09:26 依赖安装（519 packages）、`npm run build` 验证通过、dev server HTTP 200 验证、git 建库与基线提交；
  - 2026-12-08 09:26 回填本日志与变更文档，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-0-1.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **辅助产物**：`CLAUDE.md`（治理规范）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `fe3bd49` | 2026-12-08 09:25:40 +0800 | chore: import holosticker v1.6.1 as baseline |
  | `9d5a4dc` | 2026-12-08 09:26 | docs: v0.0.1 变更文档与开发者日志（回填基线 commit 信息） |
- **版本 commit 位置总结**：v0.0.1 = 基线 commit `fe3bd49` + docs commit `9d5a4dc` + 本 hash 回填 commit；tag `v0.0.1` 打在版本最后一个 commit（回填 commit）上，`git show v0.0.1` 可定位。

---

## v0.1.0 — 界面中文化 + 移除第三方引流与署名元素

- **时间点**（UTC+8）：
  - 2026-12-08 09:20–09:51 逐组件翻译用户可见文案、移除第三方引流/署名/分享链路、删除 changelog 对话框与解析器、index.html 元数据本地化、中文字体回退；
  - 2026-12-08 09:51 `tsc -b` + `vite build` 验证通过（714ms），第三方字符串与悬空引用 grep 均无命中，dev server HTTP 200；
  - 2026-12-08 09:54 feat 提交；随后回填本日志与变更文档，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-1-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `f051b2f` | 2026-12-08 09:54:14 +0800 | feat: 界面中文化并移除第三方引流与署名元素（v0.1.0） |
  | `7dec0c7` | 2026-12-08 09:55:40 +0800 | docs: v0.1.0 变更文档与开发者日志（回填 feat commit 信息） |
- **版本 commit 位置总结**：v0.1.0 = feat commit `f051b2f` + docs commit `7dec0c7` + 本 hash 回填 commit；tag `v0.1.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.1.0` 可定位。
- **关键决策**：删除应用内 “What's new” 对话框（内容为第三方发版史，与本工程无关）；根 `CHANGELOG.md` 自此不再被应用解析（v0.11.2 已删除）。`LICENSE` 保留。

---

## v0.1.1 — 移除左上角品牌图标（HoloLogo）

- **时间点**（UTC+8）：
  - 2026-12-08 10:01 移除侧边栏顶部 HoloLogo 渲染块与 import，删除孤儿组件 HoloLogo.tsx 与资源 logo-raw.png，版本号 → 0.1.1；
  - 2026-12-08 10:02 `tsc -b` + `vite build` 验证通过（751ms），HoloLogo 悬空引用 grep 无命中；
  - 2026-12-08 10:03 fix 提交；随后回填本日志与变更文档，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-1-1.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `392ed6a` | 2026-12-08 10:03:01 +0800 | fix: 移除侧边栏左上角品牌图标 HoloLogo（v0.1.1） |
  | `759877d` | 2026-12-08 10:03:37 +0800 | docs: v0.1.1 变更文档与开发者日志（回填 fix commit 信息） |
- **版本 commit 位置总结**：v0.1.1 = fix commit `392ed6a` + docs commit `759877d` + 本 hash 回填 commit；tag `v0.1.1` 打在版本最后一个 commit（回填 commit）上，`git show v0.1.1` 可定位。
- **说明**：被删图标为产品字标（非第三方署名），`LICENSE` 保留；组件与资源可从 git 历史恢复。同一消息中用户另要求讲解左侧设置作用，属说明性内容，无代码改动。

---

## v0.2.0 — 精简顶部工具栏导出菜单

- **时间点**（UTC+8）：
  - 2026-12-08 10:30–10:36 移除 React 组件 / GLB 导出菜单项与回调、删除孤儿组件 ComponentExportDialog 与 react-export 库、删除 exportGLB 方法与 react-export 剥离标记、GIF/MP4 合并为「动画」入口、GifExportDialog 去除 initialFormat、版本号 → 0.2.0、CLAUDE.md/README 同步；
  - 2026-12-08 10:36 `tsc -b` + `vite build` 验证通过（831ms），悬空引用 grep 无命中，lint 仅既有警告；
  - 2026-12-08 10:46 feat 提交（含变更文档 v0-2-0.md）；随后回填本日志，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-2-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `d8ff386` | 2026-12-08 10:46:51 +0800 | feat: 精简顶部工具栏导出菜单（v0.2.0） |
  | `92e82e9` | 2026-12-08 10:49:21 +0800 | docs: v0.2.0 开发者日志（回填 feat commit 信息） |
- **版本 commit 位置总结**：v0.2.0 = feat commit `d8ff386` + docs commit `92e82e9` + 本 hash 回填 commit；tag `v0.2.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.2.0` 可定位。
- **关键决策**：导出菜单从 5 项（PNG/GIF/MP4/React/GLB）收敛到 2 项（PNG 图片、动画）。React 组件 / GLB 为小众导出，移除；GIF 与 MP4 打开同一对话框且框内已有格式下拉，合并为「动画」入口，功能无损。核心 PNG/GIF/视频导出链路、着色器、几何、设置逻辑均未触碰。被删文件与方法可从 git 历史恢复。

---

## v0.3.0 — 精简左侧设置面板

- **时间点**（UTC+8）：
  - 2026-12-08 11:04 重写 Sidebar.tsx（滑杆 15 → 4、下拉 6 → 2、删除图层区块与设置保存/导入）、清理 App.tsx 两回调与两 props、版本号 → 0.3.0、README 同步；
  - 2026-12-08 11:05–11:07 `tsc -b` + `vite build` 验证通过（843ms），悬空引用 grep 无命中，lint 仅既有警告；撰写变更文档 v0-3-0.md 并核实 layersOn 默认值（true）修正风险表述；
  - 2026-12-08 11:08 feat 提交（含变更文档 v0-3-0.md）；随后回填本日志，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-3-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `ca93756` | 2026-12-08 11:08:10 +0800 | feat: 精简左侧设置面板（v0.3.0） |
  | `9c8966a` | 2026-12-08 11:09:10 +0800 | docs: v0.3.0 开发者日志（回填 feat commit 信息） |
- **版本 commit 位置总结**：v0.3.0 = feat commit `ca93756` + docs commit `9c8966a` + 本 hash 回填 commit；tag `v0.3.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.3.0` 可定位。
- **关键决策**：用户澄清目标为左侧面板（v0.2.0 顶部工具栏改动保留）。保留高表现力控件（质感预设、尺寸/模切边、纹样/强度、揭起方向盘/程度、背景、重置），移除微调滑杆、折射叠层、图层区块与设置保存/导入。**仅删 UI**：settings.ts 与渲染器未动，被移除参数固定在默认值（layersOn 默认 true，图层效果照常生效），质感预设仍 patch grain/holoIntensity，默认外观与 v0.2.0 一致；与 v0.2.0 删底层代码的做法不同，因这些参数深度织入着色器/几何，剥离风险与目标不成比例。控件可从 git 历史恢复。
---

## v0.4.0 — 新拟物（米黄乳胶）全站重设计 + 画布交互调整

- **时间点**（UTC+8）：
  - 2026-12-08 11:40–11:52 全站新拟物重设计：index.css 米黄乳胶令牌（neu 双阴影 + neu-surface 高光渐变 + apricot 点缀）、五原语凸起/按压化、Sidebar/App/StickerCanvas/GifExportDialog 去边框改凹陷/凸起语言；按用户追加要求实现中键拖动旋转（触屏单指等价）、移除锁定旋转（L 键/按钮/tiltLocked）、方向盘中心「○ 无揭起」归零键、defaultSettings.peelAmount 0.31 → 0；
  - 2026-12-08 11:53 `tsc -b` + `vite build` 验证通过（857ms，923.20 kB / gzip 259.03 kB），lint 仅既有警告；版本号 → 0.4.0、README 同步、撰写变更文档 v0-4-0.md；
  - 2026-12-08 11:56 feat 提交（含变更文档 v0-4-0.md）；随后回填本日志，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-4-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `3d55e0f` | 2026-12-08 11:56:22 +0800 | feat: 新拟物米黄乳胶重设计与画布交互调整（v0.4.0） |
  | `fd02ebd` | 2026-12-08 11:56:50 +0800 | docs: v0.4.0 开发者日志（回填 feat commit 信息） |
- **版本 commit 位置总结**：v0.4.0 = feat commit `3d55e0f` + docs commit `fd02ebd` + 本 hash 回填 commit；tag `v0.4.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.4.0` 可定位。
- **关键决策**：新拟物不引入新样式体系——双阴影与高光渐变全部定义为 Tailwind v4 `@theme`/`@utility` 令牌（`shadow-neu-*`、`neu-surface`）。配色按用户参考图定为淡米黄乳胶 + 杏色点缀（初案为冷灰 + 紫，被用户否决）；暗色主题同步改暖可可。交互按用户追加要求收敛：旋转只由中键拖动（触屏单指）驱动，hover 跟随与锁定旋转删除，PNG 导出恒正面；揭起保持「方向键只改方向 + 滑杆改程度」，中心○键归零且默认平贴。渲染器仅注释更新，着色器/几何/导出链路未触碰。

---

## v0.4.1 — 修复平贴状态下方向键无反应

- **时间点**（UTC+8）：
  - 2026-12-08 12:30–12:33 定位 v0.4.0 回归（默认平贴后方向键只改方向、程度仍 0）；settings.ts 新增 defaultPeelAmount = 0.31 常量，Sidebar 方向键平贴时补默认程度、已揭起时保留滑杆值；
  - 2026-12-08 12:34 `tsc -b` + `vite build` 验证通过，lint 仅既有警告；版本号 → 0.4.1、README 同步、撰写变更文档 v0-4-1.md；
  - 2026-12-08 12:34 fix 提交（含变更文档 v0-4-1.md）；随后回填本日志，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-4-1.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `1378f0f` | 2026-12-08 12:34 | fix: 平贴状态点方向键自动赋予默认揭起程度（v0.4.1） |
  | `2e7a4bb` | 2026-12-08 12:43 | docs: v0.4.1 开发者日志（回填 fix commit 信息） |
- **版本 commit 位置总结**：v0.4.1 = fix commit `1378f0f` + docs commit `2e7a4bb` + 本 hash 回填 commit；tag `v0.4.1` 打在版本最后一个 commit（回填 commit）上，`git show v0.4.1` 可定位。
- **关键决策**：仅平贴（peelAmount === 0）时补默认 0.31，已揭起时换方向不覆盖滑杆微调值——满足「纯按钮控制揭起、滑杆只做后续调整」。默认值提为 settings.ts 导出常量 defaultPeelAmount，与历史默认手感一致。中心○归零键与 radio 选中语义不变。

---

## v0.4.2 — 提高中键拖动旋转灵敏度

- **时间点**（UTC+8）：
  - 2026-12-08 14:15–14:18 定位比例归一化（×2）导致大画布下拖动迟钝；StickerCanvas 改固定像素灵敏度 dragSensitivityPx = 160，删除 getBoundingClientRect 归一化；`tsc -b` + `vite build` 验证通过，lint 仅既有警告；版本号 → 0.4.2、README 同步（并修正头部版本号停在 v0.4.0 的遗漏）、撰写变更文档 v0-4-2.md；
  - 2026-12-08 14:19 fix 提交（含变更文档 v0-4-2.md）；随后回填本日志，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-4-2.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `4667950` | 2026-12-08 14:19 | fix: 提高中键拖动旋转灵敏度（v0.4.2） |
  | `fa80b53` | 2026-12-08 14:19 | docs: v0.4.2 开发者日志（回填 fix commit 信息） |
- **版本 commit 位置总结**：v0.4.2 = fix commit `4667950` + docs commit `fa80b53` + 本 hash 回填 commit；tag `v0.4.2` 打在版本最后一个 commit（回填 commit）上，`git show v0.4.2` 可定位。
- **关键决策**：弃用「画布比例 ×2」归一化（画布越大越迟钝），改固定像素灵敏度——160px 拖满单侧倾斜（约 24°），全扫约 320px，手感与窗口尺寸无关；渲染器 tilt 幅度与 lerp 平滑不动，一次只调一个手感变量。后续微调只需改 dragSensitivityPx 常量。

---

## v0.5.0 — 滚轮（中键滚动）调节贴纸尺寸

- **时间点**（UTC+8）：
  - 2026-12-08 14:20–14:23 StickerCanvas 新增原生非 passive wheel 监听（React onWheel 为 passive 无法 preventDefault），滚轮 patch size（上滚放大、一格 ≈ 10%，clamp 0.3–1、步进 0.01），sizeRef 防快速滚动丢增量；App 传入 patch、提示胶囊改「中键拖动旋转 · 滚轮调尺寸」；`tsc -b` + `vite build` 验证通过，lint 仅既有警告；版本号 → 0.5.0、README 同步、撰写变更文档 v0-5-0.md；
  - 2026-12-08 14:24 feat 提交（含变更文档 v0-5-0.md）；随后回填本日志，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-5-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `2d9f005` | 2026-12-08 14:24 | feat: 滚轮（中键滚动）调节贴纸尺寸（v0.5.0） |
  | `c9d4565` | 2026-12-08 14:24 | docs: v0.5.0 开发者日志（回填 feat commit 信息） |
- **版本 commit 位置总结**：v0.5.0 = feat commit `2d9f005` + docs commit `c9d4565` + 本 hash 回填 commit；tag `v0.5.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.5.0` 可定位。
- **关键决策**：滚轮与滑杆共用同一 settings.size（经 App 的稳定 patch），双向同步零额外状态；原生非 passive 监听才能拦截页面滚动/浏览器缩放；取值 clamp [0.3,1] 且对齐滑杆步进 0.01；sizeRef 先写后提交，连续滚动不丢增量。ctrl+滚轮（触控板捏合）在画布上同样映射为贴纸缩放。

---

## v0.6.0 — 左键拖动揭起（抓角向内拉）+ 左上角网站名称铭牌

- **时间点**（UTC+8）：
  - 2026-12-08 14:25–14:31 第一版左键拖动揭起（径向增量：方向跟随指针、向外拉揭起更多）+ 用户中途追加网站名称，Sidebar 顶部加 h-14 标题行「镭射贴纸生成器」；提示胶囊改「左键拖动揭起 · 中键拖动旋转 · 滚轮调尺寸」；`tsc -b` + `vite build` 验证通过；版本号 → 0.6.0、README 同步、变更文档初稿；14:31 feat 提交 `56b36b3`；
  - 2026-12-08 14:31–14:35 用户澄清语义「左上角向右下拉揭左上角、上边向下拉揭上边」→ 改为抓角向内拉：按下位置量化锁定方向 + inward 轴投影计程度（peelDragPx = 300，a0 增量无跳变，中心死区 0.15 退化为拖动反方向）；用户再追加「名称加突起边框、颜色与周边不同」→ h1 改杏色凸起铭牌（bg-primary + shadow-neu-raised-sm + 可可字）；`tsc -b` + `vite build` 复验通过，lint 仅既有警告；README 与变更文档更新为最终语义；
  - 2026-12-08 14:36 第二个 feat 提交（语义修正 + 铭牌，含变更文档终稿）；随后回填本日志，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-6-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `56b36b3` | 2026-12-08 14:31 | feat: 左键拖动揭起与左上角网站名称（v0.6.0） |
  | `a79cc99` | 2026-12-08 14:36 | feat: 左键揭起改为抓角向内拉，网站名称改凸起杏色铭牌（v0.6.0 方案修正） |
  | `92f2d2e` | 2026-12-08 14:36 | docs: v0.6.0 开发者日志（回填 feat commit 信息） |
- **版本 commit 位置总结**：v0.6.0 = feat commit `56b36b3`（第一版）+ feat commit `a79cc99`（语义修正 + 铭牌）+ docs commit `92f2d2e` + 本 hash 回填 commit；tag `v0.6.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.6.0` 可定位。
- **关键决策**：最终语义为「抓角向内拉」——按住哪个角/边向内拖就揭开哪侧（左上角向右下拉揭左上角），方向按下时锁定，程度 = a0 + 拖动在 inward 轴投影 / 300px，拖回抚平；第一版「径向向外拉」在打 tag 前按用户澄清废弃，两版差异记录于变更文档。中心按压（死区 0.15）退化为拖动反方向定方向。铭牌与主按钮同语言（杏面可可字凸起双阴影），区别于米黄侧边栏。触屏单指保持旋转，左键揭起仅限鼠标。

---

## v0.6.1 — 降低左键拖动揭起灵敏度

- **时间点**（UTC+8）：
  - 2026-12-08 14:47–14:49 用户反馈「太灵敏了」→ `peelDragPx` 300 → 600（灵敏度减半，满幅 0.9 约需向内拖 540px），其余抓角向内拉语义不变；`tsc -b` + `vite build` 验证通过，lint 仅既有警告；版本号 → 0.6.1、README 同步、撰写变更文档 v0-6-1.md；
  - 2026-12-08 14:49 fix 提交（含变更文档 v0-6-1.md）；随后回填本日志，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-6-1.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `1c30fe8` | 2026-12-08 14:49 | fix: 降低左键拖动揭起灵敏度（peelDragPx 300→600，v0.6.1） |
  | `75d9507` | 2026-12-08 14:50 | docs: v0.6.1 开发者日志（回填 fix commit 信息） |
- **版本 commit 位置总结**：v0.6.1 = fix commit `1c30fe8` + docs commit `75d9507` + 本 hash 回填 commit；tag `v0.6.1` 打在版本最后一个 commit（回填 commit）上，`git show v0.6.1` 可定位。
- **关键决策**：纯参数调整（v0.6.0 预留的手感微调点），不动语义与逻辑；加倍而非小幅上调，确保「太灵敏」的反馈被明显修正；仍偏灵敏/迟钝可继续调 `peelDragPx`。

---

## v0.6.2 — 质感预设排序：亮面/哑光移至闪粉之后

- **时间点**（UTC+8）：
  - 2026-12-08 14:50–14:52 用户要求「把质感里面的亮面和哑光选项放到闪粉后面」→ `finishPresets` 数组重排为 全息、铬面、闪粉、亮面、哑光（patch 与选中逻辑不变）；`tsc -b` + `vite build` 验证通过，lint 仅既有警告；版本号 → 0.6.2、README 同步、撰写变更文档 v0-6-2.md；
  - 2026-12-08 14:52 fix 提交（含变更文档 v0-6-2.md）；随后回填本日志，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-6-2.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `2750ba4` | 2026-12-08 14:52 | fix: 质感预设排序——亮面/哑光移至闪粉之后（v0.6.2） |
  | `feec5cf` | 2026-12-08 14:52 | docs: v0.6.2 开发者日志（回填 fix commit 信息） |
- **版本 commit 位置总结**：v0.6.2 = fix commit `2750ba4` + docs commit `feec5cf` + 本 hash 回填 commit；tag `v0.6.2` 打在版本最后一个 commit（回填 commit）上，`git show v0.6.2` 可定位。
- **关键决策**：仅重排 `finishPresets` 数组（渲染按 map 顺序），不改各预设 patch 与选中态逻辑；与 v0.6.1 分手感修复为两个版本，各自独立可回溯。

---

## v0.7.0 — 内置图案预设（一键载入）

- **时间点**（UTC+8）：
  - 2026-12-08 14:55–14:59 参考 PerlerBeads 的 assets/presets + 缩略图网格做法：复制其 8 张原图到 `public/presets/`（ascii 文件名），Sidebar「图案」区新增 4×2 缩略图网格（imagePresets + presetUrl），点击 fetch → File → 复用 onUpload 管线，选中态以 `imageName === p.file` 判定（上传/移除自动取消高亮）；`tsc -b` + `vite build` 验证通过（dist/presets 已含素材），lint 仅既有警告；版本号 → 0.7.0、README 同步、撰写变更文档 v0-7-0.md；
  - 2026-12-08 15:00 feat 提交（含变更文档 v0-7-0.md 与 8 个素材文件）；随后回填本日志，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-7-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `dfbe9f0` | 2026-12-08 15:00 | feat: 内置图案预设——8 个一键载入缩略图（v0.7.0） |
  | `99484dc` | 2026-12-08 15:00 | docs: v0.7.0 开发者日志（回填 feat commit 信息） |
- **版本 commit 位置总结**：v0.7.0 = feat commit `dfbe9f0` + docs commit `99484dc` + 本 hash 回填 commit；tag `v0.7.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.7.0` 可定位。
- **关键决策**：照搬 PerlerBeads 模式但适配单图案槽——仅取原图不取剪影；载入复用上传管线（fetch → File → onUpload），零新增状态：选中高亮靠 imageName 与素材文件名相等判定；素材文件名 ascii 化避免中文 URL 问题；缩略图 lazy 加载。jpg 无 alpha → 预设模切为矩形轮廓，与上传 jpg 行为一致（透明底版本列遗留）。

---

## v0.7.1 — 内置图案预设更换为带背景新版素材

- **时间点**（UTC+8）：
  - 2026-12-08 15:07–15:12 用户要求换用 `workspace/assets/贴纸` 下 8 张图（其余 7 张为 AI 生成带场景背景新版）：MD5 核对哈基米与现有一致不替换，其余 7 张 PNG（1152×2064）复制为 ascii 文件名并删除旧 jpg；`imagePresets` 7 条目 .jpg → .png；`tsc -b` + `vite build` 验证通过（dist/presets 为 8 张 png），lint 仅既有警告；版本号 → 0.7.1、README 同步、撰写变更文档 v0-7-1.md；
  - 2026-12-08 15:13 chore 提交（含变更文档 v0-7-1.md 与素材 7 增 7 删）；随后回填本日志，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-7-1.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `6b46410` | 2026-12-08 15:13 | chore: 内置图案预设更换为带背景新版素材（v0.7.1） |
  | `79ce4f9` | 2026-12-08 15:14 | docs: v0.7.1 开发者日志（回填 chore commit 信息） |
- **版本 commit 位置总结**：v0.7.1 = chore commit `6b46410` + docs commit `79ce4f9` + 本 hash 回填 commit；tag `v0.7.1` 打在版本最后一个 commit（回填 commit）上，`git show v0.7.1` 可定位。
- **关键决策**：按用户说明 + MD5 核对只换 7 张（哈基米不变）；素材原样引入不压缩（用户自有资产），体积增至约 27MB 的风险与缩略图优化建议记录于变更文档；新 PNG 仍无 alpha，模切行为与 v0.7.0 一致。

---

## v0.8.0 — 移除侧边栏揭起方向盘与程度滑杆

- **时间点**（UTC+8）：
  - 2026-12-08 15:18–15:22 用户要求删除左侧按钮/滑杆控制揭起：Sidebar 移除「揭起」section（3×3 方向盘含中心「无揭起」键 + 揭起程度滑杆）及一条 Separator，删除 `directionPad` 常量与 `defaultPeelAmount`/`PeelDirection` 导入；settings.ts 删除死代码 `defaultPeelAmount` 导出并更新 peelAmount 注释（抚平改为画布拖回）；`tsc -b` + `vite build` 验证通过，lint 仅既有警告；版本号 → 0.8.0、README 同步、撰写变更文档 v0-8-0.md；
  - 2026-12-08 15:23 feat 提交（含变更文档 v0-8-0.md）；随后回填本日志，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-8-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `00f3954` | 2026-12-08 15:23 | feat: 移除侧边栏揭起方向盘与程度滑杆（v0.8.0） |
  | `b35b582` | 2026-12-08 15:24 | docs: v0.8.0 开发者日志（回填 feat commit 信息） |
- **版本 commit 位置总结**：v0.8.0 = feat commit `00f3954` + docs commit `b35b582` + 本 hash 回填 commit；tag `v0.8.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.8.0` 可定位。
- **关键决策**：v0.6.0 画布左键拖动已完整覆盖揭起控制，方向盘/滑杆为冗余入口，整段删除而非隐藏；`defaultPeelAmount`（v0.4.1 为方向盘引入）随之成为死代码一并删除，`PeelDirection`/`peelAngles` 保留供拖动手势使用；抚平入口只剩拖回按住点或「重置」，触屏失去揭起入口的风险按用户要求接受并记录于变更文档。

---

## v0.9.0 — 页面格式对齐 PerlerBeads（同系列外观）

- **时间点**（UTC+8）：
  - 2026-12-08 15:26–15:33 用户要求页面格式与 PerlerBeads 一致（边框宽度、深色切换按钮位置等，同系列观感）：App 骨架重排为顶栏（左名牌 / 右 32px 拟物主题切换 + 版本徽章）/ main（360px 面板卡片侧栏 + 输出区，gap 18px、padding 18/20px，≥900px 网格、以下单列整页滚动）/ 页脚；输出区头部新增状态胶囊（图案 / 尺寸 / 揭起）+ 迁入导出操作；画布 well 1px 边框圆角，拖放区移入 well；Sidebar 五分区改凸起面板卡片并加 ①–⑤ 编号，移除 ScrollArea/Separator 与名牌；版本号经 `import pkg from "../package.json"`（tsconfig 开 resolveJsonModule）驱动徽章与页脚；`tsc -b` + `vite build` 验证通过，lint 仅既有警告；版本号 → 0.9.0、README 同步、撰写变更文档 v0-9-0.md；
  - 2026-12-08 15:34 feat 提交（含变更文档 v0-9-0.md）；随后回填本日志，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-9-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `ad697f6` | 2026-12-08 15:34 | feat: 页面格式对齐 PerlerBeads——顶栏/面板卡片/页脚（v0.9.0） |
  | `80bc478` | 2026-12-08 15:34 | docs: v0.9.0 开发者日志（回填 feat commit 信息） |
- **版本 commit 位置总结**：v0.9.0 = feat commit `ad697f6` + docs commit `80bc478` + 本 hash 回填 commit；tag `v0.9.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.9.0` 可定位。
- **关键决策**：配色 token 两边本就一致（PerlerBeads 移植自本工程），本次只动布局 chrome、渲染链路零改动；断点用 `min-[900px]:` 精确对齐 PerlerBeads 而非 Tailwind md；凹陷画布阴影仍由 StickerCanvas 内覆盖层绘制（外层 box-shadow 会被 canvas 遮住）；版本号从 package.json 导入避免徽章/页脚手抄漂移；移动端改为 PerlerBeads 同款侧栏在上整页滚动（语义变化记录于变更文档）。

---

## v0.10.0 — 揭起手势改为「拖动方向 + 距离」控制

- **时间点**（UTC+8）：
  - 2026-12-08 15:36–15:41 用户要求揭起不由按下位置控制、改由拖动方向与距离控制，且从图片右下角拖到左上角恰好全部揭开：HoloRenderer 新增 `getStickerDiagonalPx()`（读自身 camera.fov / camera.position.z / mesh.scale / mapAspect，按 updateGeometry 同款 sx/sy 归一化换算 CSS 像素对角线）；StickerCanvas 删除按下位置量化分支与 `peelDragPx=600`，peelRef 精简为 {x0,y0,diag,lastAmount,lastDir}，移动时方向量化取反向扇区为揭起侧、程度绝对映射 `0.9 × 拖动距离 / 图片对角线`（4px 死区、0.01 步进、0–0.9 夹取），拖回按下点抚平；`tsc -b` + `vite build` 验证通过，lint 仅既有警告；版本号 → 0.10.0、README 同步、撰写变更文档 v0-10-0.md；
  - 2026-12-08 15:43 feat 提交（含变更文档 v0-10-0.md）；随后回填本日志，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-10-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `474a7f2` | 2026-12-08 15:43 | feat: 揭起手势改为拖动方向+距离控制，图片对角线标定满幅（v0.10.0） |
  | `31932e3` | 2026-12-08 15:43 | docs: v0.10.0 开发者日志（回填 feat commit 信息） |
- **版本 commit 位置总结**：v0.10.0 = feat commit `474a7f2` + docs commit `31932e3` + 本 hash 回填 commit；tag `v0.10.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.10.0` 可定位。
- **关键决策**：对角线计算收进渲染器作单一事实来源（不手抄 fov 24 / z 3.2 / 1.15 常量，滚轮调尺寸后按下自动重标定）；程度由相对增量（a0 + pull/600）改为绝对映射（每次拖动从拖动向量重新定义揭起，拖回按下点即抚平），满足「右下角→左上角 = 满幅 0.9」标定；方向沿用 v0.6.0 中心拖动分支的反向扇区语义并推广为唯一分支；触屏无揭起入口、倾斜时按未倾斜平面标定等取舍记录于变更文档。

---

## v0.10.1 — 揭起手势手感修正：抚平与揭开同速 + 方向锁定

- **时间点**（UTC+8）：
  - 2026-12-08 15:45–15:52 用户反馈 v0.10.0 拖回抚平太快（要求与揭开同速）、且须当前方向完全抚平后才能换方向揭开：StickerCanvas 揭起分支由绝对映射改为「锚点 + 锁定轴投影」状态机——按下记 a0=当前程度、dir=当前方向（>0 即锁定，按下不跳变）；平贴时 ≥4px 拖动按反向扇区选向；锁定后 `amount = clamp(a0 − 0.9·proj/diag)`，proj 为拖动向量朝被揭角的轴向分量（背离加深、朝角抚平，两向同速每对角线 0.9，垂直拖动不换侧）；amount 归零即解锁并重锚定（同一次拖动可无缝选新侧），钳到满幅 0.9 亦重锚定消除回拖空程；settings.ts peelAmount 注释同步；`tsc -b` + `vite build` 验证通过，lint 仅既有警告；版本号 → 0.10.1、README 同步、撰写变更文档 v0-10-1.md；
  - 2026-12-08 15:53 fix 提交（含变更文档 v0-10-1.md）；随后回填本日志，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-10-1.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `552c06d` | 2026-12-08 15:53 | fix: 揭起抚平与揭开同速、方向锁定至完全抚平（v0.10.1） |
  | `d0b6001` | 2026-12-08 15:53 | docs: v0.10.1 开发者日志（回填 fix commit 信息） |
- **版本 commit 位置总结**：v0.10.1 = fix commit `552c06d` + docs commit `d0b6001` + 本 hash 回填 commit；tag `v0.10.1` 打在版本最后一个 commit（回填 commit）上，`git show v0.10.1` 可定位。
- **关键决策**：抚平不对称根因是 v0.10.0 绝对映射在「松手再按下」时程度瞬间跳到新拖动距离对应值——改回锚点相对增量（恢复 v0.6.0「从当前程度继续」语义）并以锁定轴投影统一揭开/抚平速率（每对角线 0.9）；方向锁定 = 程度 >0 期间只认轴向分量、归零才解锁选向，满足「先抚平再换向」；满幅处重锚定为初始方案外的补充，消除钳位空程使回拖立即下降；对角线标定（getStickerDiagonalPx）与「右下角→左上角 = 满幅」保持不变；手势修正走 patch（沿用 v0.4.1/v0.6.1 先例）。

---

## v0.10.2 — 一次连续拖动至多完全抚平或完全揭开（端点锁定）

- **时间点**（UTC+8）：
  - 2026-12-08 15:54–15:58 用户反馈 v0.10.1 同一次拖动里抚平到 0 后继续拖会顺势揭开对侧，要求一次连续拖动至多完全抚平或完全揭开之一：StickerCanvas peelRef 新增 `latched`，删除归零解锁/重锚定与满幅重锚定——方向整次拖动锁定（不再中途置 null），程度首次到达端点（`amount !== a0 && (0 || 0.9)`）即 latch 恒定保持到松手，既不能跨对侧也不能同次撤销；`amount !== a0` 守卫保证端点按下仍可反向（满幅按下可抚平、平贴按下可揭开）；换侧须松手重按；`tsc -b` + `vite build` 验证通过，lint 仅既有警告；版本号 → 0.10.2、README 同步、撰写变更文档 v0-10-2.md；
  - 2026-12-08 15:59 fix 提交（含变更文档 v0-10-2.md）；随后回填本日志，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-10-2.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `6015d5e` | 2026-12-08 15:59 | fix: 一次连续拖动至多完全抚平或完全揭开，端点锁定杜绝顺势揭对侧（v0.10.2） |
  | `51e6362` | 2026-12-08 15:59 | docs: v0.10.2 开发者日志（回填 fix commit 信息） |
- **版本 commit 位置总结**：v0.10.2 = fix commit `6015d5e` + docs commit `51e6362` + 本 hash 回填 commit；tag `v0.10.2` 打在版本最后一个 commit（回填 commit）上，`git show v0.10.2` 可定位。
- **关键决策**：v0.10.1 归零解锁+重锚定是「抚平后顺势揭对侧」的根因——改为端点 latch（到 0/0.9 即锁定保持到松手）并令方向整次拖动锁定，落实「一次连续拖动至多其一」；`amount !== a0` 守卫避免端点按下被锁死；满幅回拖空程问题随「到端点即锁定、本次不再回拖」自然消失，故删除 v0.10.1 两处重锚定；对角线标定、抚平/揭开同速、右下角→左上角满幅均不变；手势修正走 patch。

---

## v0.10.3 — 页脚右下角改为开发者署名与上库地址

- **时间点**（UTC+8）：
  - 2026-12-08 16:00–16:04 用户要求界面右下角移除「变更文档 / 开发者日志」字样，改为「开发者:d00944037」与上库地址，并推送到该仓库：App.tsx 页脚右侧改为署名 span + 上库外链（显示「上库：https://github.com/Escapeey/HoloSticker.git」，href 指向仓库页、target=_blank rel=noreferrer、title 全文、truncate + hover 杏色），页脚加 flex-wrap 兜底窄屏；`tsc -b` + `vite build` 验证通过，lint 仅既有警告；版本号 → 0.10.3、README 同步、撰写变更文档 v0-10-3.md；
  - 2026-12-08 16:05 feat 提交（含变更文档 v0-10-3.md）；随后回填本日志，docs 提交并打 tag；新增 origin 远端并推送 main 与全部版本 tag（上库）。
- **回溯点文档**：`docs/archive/version/v0-10-3.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `169d76a` | 2026-12-08 16:05 | feat: 页脚右下角改为开发者署名与上库地址（v0.10.3） |
  | `52f8dbd` | 2026-12-08 16:05 | docs: v0.10.3 开发者日志（回填 feat commit 信息） |
- **版本 commit 位置总结**：v0.10.3 = feat commit `169d76a` + docs commit `52f8dbd` + 本 hash 回填 commit；tag `v0.10.3` 打在版本最后一个 commit（回填 commit）上，`git show v0.10.3` 可定位。
- **关键决策**：治理文档提示属内部开发信息，从面向用户的页脚移除（文档本体仍保留于 docs/archive/）；上库地址按用户原文显示完整 .git 串、href 用可浏览仓库页（去 .git），rel=noreferrer 防 referrer 泄漏与反向 tab 控制；窄屏靠 flex-wrap + truncate 兜底；UI 文案微调走 patch（沿用 v0.6.2 先例）；本工程首次建立远端 origin 并推送 main + 全部 tag。（更正：推送当时被 auto 权限拦截未执行，实际见 v0.10.4 条目。）

---

## v0.10.4 — 页脚右下角移除上库链接（「上库」为推送指令而非界面文案）

- **时间点**（UTC+8）：
  - 2026-12-08 16:20–16:27 用户澄清「上库xxx是一个命令，右下角不要出现这个」：App.tsx 页脚右侧删除上库 `<a>` 与 flex 容器，仅保留 `<span>开发者:d00944037</span>`，注释同步；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.10.4、README 同步、撰写变更文档 v0-10-4.md；
  - 2026-12-08 16:22 添加 origin 远端成功（v0.10.3 收尾时该命令被 auto 权限拦截，当时未执行）；16:22–16:27 `git push -u origin main` 失败：github.com:443 发送中连接重置（curl 55），ls-remote / curl 复测连接超时（curl 28 / 000）；本机无系统代理、无 SSH 密钥、常见本地代理端口无监听——上库被网络阻断，待用户开启代理/VPN 后重试；
  - 2026-12-08 16:28 fix 提交（含变更文档 v0-10-4.md）；随后回填本日志，docs 提交并打 tag（tag 初打在 hash 回填 commit `bff3064` 上）；
  - 2026-12-08 16:37 用户确认仓库已创建并开启 VPN：`git ls-remote` 连通成功（远端为空），`git push -u origin main` 与 `git push origin --tags` 成功——main 建立跟踪 origin/main，v0.0.1–v0.10.4 全部 21 个版本 tag 上库；回填推送结果（本 commit），tag `v0.10.4` 移至本 commit 并同步远端。
- **回溯点文档**：`docs/archive/version/v0-10-4.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `7eeaa75` | 2026-12-08 16:28 | fix: 页脚右下角移除上库地址链接，仅保留开发者署名（v0.10.4） |
  | `7da0979` | 2026-12-08 16:28 | docs: v0.10.4 开发者日志（回填 fix commit 信息） |
- **版本 commit 位置总结**：v0.10.4 = fix commit `7eeaa75` + docs commit `7da0979` + hash 回填 commit `bff3064` + 推送结果回填 commit（本条所在 commit）；tag `v0.10.4` 打在版本最后一个 commit（推送结果回填 commit，初打在 `bff3064` 后移动并强制同步远端）上，`git show v0.10.4` 可定位。
- **关键决策**：「上库」是操作指令（推送到远端）而非界面文案——删除 v0.10.3 误加的外链，右下角仅保留署名；更正 v0.10.3 条目「已推送 main 与全部 tag」为提前记录：origin 于本版本 16:22 才添加，推送因 github.com 不可达（连接重置/超时，本机无代理）失败，16:37 用户开启 VPN 并确认仓库已创建后补推成功（main + 全部 21 个 tag），结果已回填本条目；UI 文案修正走 patch（沿用 v0.4.1 先例）。

---

## v0.10.5 — 内置图案缩略图顶部对齐裁切（超出方框显示上半部分）

- **时间点**（UTC+8）：
  - 2026-12-08 17:00–17:03 用户要求预装图案预览图超出方框时显示上半部分而非下半部分：Sidebar.tsx 缩略图 `<img>` 追加 `object-top`（`object-cover` 默认 center 裁切改为顶部对齐）；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.10.5、README 同步、撰写变更文档 v0-10-5.md；
  - 2026-12-08 17:05 fix 提交（含变更文档 v0-10-5.md）；随后回填本日志，docs 提交并打 tag；推送 main 与 tag v0.10.5 至 origin。
- **回溯点文档**：`docs/archive/version/v0-10-5.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `301507c` | 2026-12-08 17:05 | fix: 内置图案缩略图顶部对齐裁切，超出方框显示上半部分（v0.10.5） |
  | `edde4f4` | 2026-12-08 17:05 | docs: v0.10.5 开发者日志（回填 fix commit 信息） |
- **版本 commit 位置总结**：v0.10.5 = fix commit `301507c` + docs commit `edde4f4` + 本 hash 回填 commit；tag `v0.10.5` 打在版本最后一个 commit（回填 commit）上，`git show v0.10.5` 可定位。
- **关键决策**：`object-cover` 默认 `object-position: center` 使竖幅素材上下均裁、露出下半部分——单工具类 `object-top` 改顶部对齐即满足「超出方框显示上半部分」，横幅图左右裁切不受影响；不改素材、不加新样式体系；UI 显示修正走 patch（沿用 v0.6.2 先例）。

---

## v0.10.6 — 缩略图按预设单独取景（千问头部对齐、哈基米对准主体）

- **时间点**（UTC+8）：
  - 2026-12-08 17:10–17:27 用户要求哈基米缩略图裁出主体、千问裁切略下移使头部与其他图一致：查看 8 张预设源图（均 1152×2064）标定坐标——Sidebar.tsx `imagePresets` 新增可选 `thumbClass`，千问 `object-[50%_30%]`（帽顶落缩略图约 12%、脸中心约 26%，对齐 Claude≈3%/Kimi≈6%/GPT≈20% 的头部区间）、哈基米 `object-[50%_65%]`（绒球恰入上缘、眼睛约 47%，猫头+围巾充满方框）；`<img>` 改 `cn(…, p.thumbClass ?? "object-top")`，其余 6 预设仍顶部对齐；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.10.6、README 同步、撰写变更文档 v0-10-6.md；
  - 2026-12-08 17:31 fix 提交（含变更文档 v0-10-6.md）；随后回填本日志，docs 提交并打 tag；推送 main 与 tag v0.10.6 至 origin。
- **回溯点文档**：`docs/archive/version/v0-10-6.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `45627dd` | 2026-12-08 17:31 | fix: 缩略图按预设单独取景——千问头部对齐、哈基米对准猫主体（v0.10.6） |
  | `58eb324` | 2026-12-08 17:31 | docs: v0.10.6 开发者日志（回填 fix commit 信息） |
- **版本 commit 位置总结**：v0.10.6 = fix commit `45627dd` + docs commit `58eb324` + 本 hash 回填 commit；tag `v0.10.6` 打在版本最后一个 commit（回填 commit）上，`git show v0.10.6` 可定位。
- **关键决策**：统一 object-top 无法兼顾个别素材构图——改为数据驱动的单预设取景覆盖（thumbClass 任意值类），默认仍顶部对齐；百分比按源图像素坐标推算（方形窗口高 1152、纵向溢出 912、窗口顶 = p×912），千问 30% 使头部进入其他预设的 3%–20% 区间，哈基米 65% 使猫主体充满方框；只改预览取景不动素材（缩略图与载入贴纸共用 PNG，object-position 不影响载入结果）；用 `??` 取默认避免 object-position 类冲突；UI 显示修正走 patch。

---

## v0.11.0 — GitHub Pages 自动部署工作流

- **时间点**（UTC+8）：
  - 2026-12-08 17:44–17:49 新增 `.github/workflows/pages.yml`（push `main` → `npm ci` → `npm run build -- --base=/HoloSticker/` → 发布 GitHub Pages；`paths-ignore` 跳过 docs-only 推送），chore 提交 `52f148b`；
  - 2026-12-08 17:53 推送 main 至 origin，触发 Deploy Pages run 48034014819，build / deploy 均 success；线上 https://escapeey.cn/HoloSticker/ HTTP 200、资源路径为 `/HoloSticker/assets/...`；
  - 2026-12-08 17:55 根站点导航页副本存入 `docs/deploy/site-root-index.html`（与 https://escapeey.cn/ 线上内容一致）；
  - 2026-12-09 09:19–09:23 补齐治理收尾：`tsc -b` + `vite build` + lint 通过（仅既有警告）；核验 Actions 运行与线上站点；版本号 → 0.11.0、README 同步、撰写变更文档 v0-11-0.md；
  - 2026-12-09 09:23 docs 提交（含 `docs/deploy/site-root-index.html`）；随后回填本日志，docs 提交并打 tag；推送 main 与 tag v0.11.0 至 origin。
- **回溯点文档**：`docs/archive/version/v0-11-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `52f148b` | 2026-12-08 17:49:40 | chore: 新增 GitHub Pages 部署工作流（Actions 构建发布，base 仅 Pages 构建传参） |
  | `0f30042` | 2026-12-09 09:23 | docs: v0.11.0 变更文档与开发者日志（回填 chore commit 信息） |
- **版本 commit 位置总结**：v0.11.0 = chore commit `52f148b` + docs commit `0f30042` + 本 hash 回填 commit；tag `v0.11.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.11.0` 可定位。
- **关键决策**：新增部署流水线属工程能力而非缺陷修复，按规范走中版本 0.11.0；base 仅在 Pages 构建以 `--base=/HoloSticker/` 传参，`vite.config.ts` 保持默认 `/`，使本地 dev 与局域网 nginx 根路径托管（8081）不受影响；`paths-ignore`（`docs/**`、`**.md`）让回填日志等 docs-only 推送不触发重发，代价是 `package.json` 版本号提交会触发一次重新部署（站点仅版本徽章变化）；根站点导航页不属本工程构建产物，以副本形式纳入 `docs/deploy/` 便于回溯；上一会话对话未保留，变更文档的「改动原因 / 初始方案」按代码与核验结果还原并在文档中标注。

---

## v0.11.1 — README 精简（移除外部项目相关信息与当前工程版本介绍）

- **时间点**（UTC+8）：
  - 2026-12-09 09:32–09:35 用户要求 README 不出现外部项目相关信息、且不出现大段当前工程版本介绍：重写 README——删除工程来源说明、「基线来源」「当前工程版本」条目与外部 README 原文整段（徽章、外部链接、部署说明），保留开发规范 / 本地运行 / 部署并补全常用命令，新增中文「功能 / 技术栈」小节（按当前代码核对）；全文检索外部项目名 / 账号 / 站点与来源类关键词均无命中；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.11.1、撰写变更文档 v0-11-1.md；
  - 2026-12-09 09:36 docs 提交（含变更文档 v0-11-1.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-11-1.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `30a6aa0` | 2026-12-09 09:36 | docs: README 精简——移除外部项目相关信息与当前工程版本介绍（v0.11.1） |
- **版本 commit 位置总结**：v0.11.1 = docs commit `30a6aa0` + 本 hash 回填 commit；tag `v0.11.1` 打在版本最后一个 commit（回填 commit）上，`git show v0.11.1` 可定位。
- **关键决策**：README 只保留本工程自身信息（功能、运行、技术栈、部署、开发规范），不再含出处声明；`LICENSE`、`CLAUDE.md` 等文件本次不动，仅 README 不再引用；功能清单为初始方案外的补充（外部 Features 原文删除后 README 只剩条目），按当前代码核对后用中文重写；文档类改动走 patch。

---

## v0.11.2 — 全项目文档清理（移除外部项目相关说明性信息）

- **时间点**（UTC+8）：
  - 2026-12-09 09:38–09:46 用户要求「改掉，整个项目不要出现和借鉴项目有关的说明性信息」：删除 `AGENTS.md`、`CONTRIBUTING.md`、根 `CHANGELOG.md`、`docs/reverse-engineering.md`；修订 `CLAUDE.md`（删除来源说明与「与外部文件的关系」整节，保留「`LICENSE` 必须保留」）；归档文档脱敏——22 个文件统一去掉警告表述中的来源限定词，v0.0.1 / v0.1.0 / v0.11.1 三份变更文档整体重写，v0.1.1 / v0.2.0 / v0.3.0 / v0.6.2 / v0.10.3 / v0.11.0 逐条改写，3 条 commit message 引文脱敏；全项目 `git grep` 复核外部项目名 / 账号 / 站点与来源类关键词无命中；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.11.2、撰写变更文档 v0-11-2.md；
  - 2026-12-09 09:47 docs 提交（含变更文档 v0-11-2.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-11-2.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `143f39d` | 2026-12-09 09:47 | docs: 全项目文档清理——移除外部项目相关说明性信息（v0.11.2） |
- **版本 commit 位置总结**：v0.11.2 = docs commit `143f39d` + 本 hash 回填 commit；tag `v0.11.2` 打在版本最后一个 commit（回填 commit）上，`git show v0.11.2` 可定位。
- **关键决策**：「说明性信息」按字面限定为文档与说明文字：`LICENSE`（法律文件）保留；`.changeset/`、`ci.yml`、`release.yml`、`.github/demo.gif` 为功能性文件且不含外部项目说明，本次不动；应用源码与构建配置经检索无外部项目信息，未改动；归档文档中的外部项目表述统一改写为「第三方 / 外部项目 / 外部站点」等中性措辞，3 条 commit message 引文同步脱敏（git 历史保留原文，清除需重写历史，未做）。

---

## v0.12.0 — 左上角新增「返回主页」图标按钮

- **时间点**（UTC+8）：
  - 2026-12-09 09:56–10:04 用户要求「按照 PerlerBeads 的方法，配置一个返回主页的按钮」：查看 PerlerBeads v0.3.3（commit `59909fd`）的做法——`.brand` 内名牌左侧 `<a class="home-link" href="../" aria-label="返回主页">` + lucide 房子 SVG，样式镜像主题切换按钮；App.tsx 顶栏 `h1` 外包 `flex items-center gap-2.5`，新增 `<a href="../" title="返回主页（工具导航）" aria-label="返回主页">` + lucide `House` 图标，className 与主题切换按钮一致（32×32 拟物凸起 / 按下凹陷 / 悬停杏色）；`tsc -b` + `vite build` + lint 通过（仅既有警告）；headless Chrome 158 断言：`href` 解析到子路径父级、32×32 位于名牌左侧间距 10px、浅色 / 深色截图正常；版本号 → 0.12.0、README 同步、撰写变更文档 v0-12-0.md；
  - 2026-12-09 10:05 feat 提交（含变更文档 v0-12-0.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-12-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `d40a537` | 2026-12-09 10:05 | feat: 左上角新增「返回主页」图标按钮（v0.12.0） |
- **版本 commit 位置总结**：v0.12.0 = feat commit `d40a537` + 本 hash 回填 commit；tag `v0.12.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.12.0` 可定位。
- **关键决策**：照搬 PerlerBeads v0.3.3 的技术路线——相对 `../` 链接（子路径安全、不硬编码域名）、图标按钮镜像主题切换按钮的拟物样式、放在左上角名牌左侧；新增面向用户的入口按规范走中版本 0.12.0；本地 dev / 根路径托管时 `../` 退化到自身或父目录，与 PerlerBeads 一致，按可接受处理。

---

## v0.12.1 — 标题、页脚署名与标签页图标调整

- **时间点**（UTC+8）：
  - 2026-12-09 10:27–10:29 用户要求「把右下角的开发者名称改为 Veyr，把浏览器标签页标题改为 全息贴纸生成器·HoloSticker，把页面的标题也改为全息贴纸生成器」：App.tsx 页脚 `<span>开发者:d00944037</span>` → `开发者:Veyr`、顶栏名牌「镭射贴纸生成器」→「全息贴纸生成器」；index.html `<title>` 与 `og:title` → `全息贴纸生成器·HoloSticker`；`tsc -b` + `vite build` + lint 通过（仅既有警告），旧文案检索无残留；版本号 → 0.12.1、撰写变更文档 v0-12-1.md；10:30 feat 提交 `7e201ce`；
  - 2026-12-09 10:31 用户追加「把标签页的图标删掉，还原为默认的」：index.html 删除两条 `<link rel="icon">`（`/favicon.png`、`/icon-192.png`），浏览器回落到默认图标；`apple-touch-icon` 与 `public/` 下图标文件保留；同步更新变更文档与本条目；构建复验通过；10:32 feat 提交；
  - 2026-12-09 10:32 回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-12-1.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `7e201ce` | 2026-12-09 10:30 | feat: 标题改为「全息贴纸生成器·HoloSticker」，页脚开发者改为 Veyr（v0.12.1） |
  | `5f787f3` | 2026-12-09 10:32 | feat: 移除标签页图标，恢复浏览器默认图标（v0.12.1） |
- **版本 commit 位置总结**：v0.12.1 = feat commit `7e201ce` + feat commit `5f787f3` + 本 hash 回填 commit；tag `v0.12.1` 打在版本最后一个 commit（回填 commit）上，`git show v0.12.1` 可定位。
- **关键决策**：页脚保留「开发者:」前缀仅换名称；`og:title` 随 `<title>` 同步（初始要求外，避免分享卡片标题不一致）；标签页图标按「还原为默认」只删 `index.html` 的两条 `<link rel="icon">`，`apple-touch-icon`（iOS 主屏图标）与 `public/` 下图标文件保留；`description` / `og:description`、README 首句与根站点导航页副本未改（用户未要求）；两项要求同属尚未封版的 v0.12.1，合并为一个版本；界面文案 / 图标调整走 patch。

---

## v0.12.2 — README 改为技术货架说明

- **时间点**（UTC+8）：
  - 2026-12-09 10:53–11:00 用户要求「给这个 demo 生成一个技术货架的说明」并给出固定格式（一句话介绍；1 这是什么；2 在线体验；3 三步上手；4 动手任务 A/B/C；5 实现原理；6 设计工作流 3 步；7 常见问题；8 技术附录 a–d；9 后续规划）：通读 `three-renderer.ts`（着色器、EDT、揭起几何、三种导出）、`settings.ts`、`load-image.ts`、四个组件与 `package.json`，撰写说明文档；参数 / uniform / 导出规格逐项对照源码核对；版本号 → 0.12.2、撰写变更文档 v0-12-2.md；11:01 docs 提交 `84cb239`；
  - 2026-12-09 11:02–11:04 用户追加「可以把这个作为 README」：`git mv docs/tech-shelf.md README.md`（不留重复副本），9 节结构原样保留；并入原 README 的完整本地命令与开发规范指引；同步更新变更文档与本条目；11:05 docs 提交；
  - 2026-12-09 11:05 回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-12-2.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `84cb239` | 2026-12-09 11:01 | docs: 新增技术货架说明 docs/tech-shelf.md（v0.12.2） |
  | `1bd9326` | 2026-12-09 11:05 | docs: 技术货架说明改为 README（v0.12.2） |
- **版本 commit 位置总结**：v0.12.2 = docs commit `84cb239` + docs commit `1bd9326` + 本 hash 回填 commit；tag `v0.12.2` 打在版本最后一个 commit（回填 commit）上，`git show v0.12.2` 可定位。
- **关键决策**：结构严格按用户给定格式，不增删章节；以技术货架说明直接作为 README（移动而非复制，避免两份需要同步的文档），原 README 的本地命令与开发规范指引并入对应小节；内容只取自当前代码与线上站点（行数、依赖版本、参数范围、uniform、导出规格均对照源码），不含第三方来源说明；「后续规划」明确标注为建议清单；不改代码。

---

## v0.12.3 — 移动端单列布局修复

- **时间点**（UTC+8）：
  - 2026-12-09 16:45–16:47 用户反馈「手机上布局就乱了」：headless Chrome 390×844 复现——侧栏被 flex 压缩（盒高 464px、内容约 590px），「贴纸尺寸 / 模切边」溢出盒外，与输出区状态胶囊、导出按钮重叠；无横向溢出；
  - 2026-12-09 16:48–16:51 修复：Sidebar `<aside>` 与 App 输出区 `<section>` 加 `shrink-0`；画布容器移动端改为确定高度 `h-[420px]`（`flex-1` 在高度不定的列容器里按 canvas 固有高度回授，横向视口下被撑到 1056px），≥900px 仍为 `flex-1` + `min-h-[320px]`；复验 390×844 / 360×640 / 844×390 / 899×700 无重叠、无横向溢出、画布恒为 420px，1280×800 桌面布局不变；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.12.3、撰写变更文档 v0-12-3.md；
  - 2026-12-09 17:00 fix 提交（含变更文档 v0-12-3.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-12-3.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `0423542` | 2026-12-09 17:00 | fix: 移动端单列布局修复——侧栏与输出区不再相互重叠（v0.12.3） |
- **版本 commit 位置总结**：v0.12.3 = fix commit `0423542` + 本 hash 回填 commit；tag `v0.12.3` 打在版本最后一个 commit（回填 commit）上，`git show v0.12.3` 可定位。
- **关键决策**：根因是 900px 以下 `main` 为定高 flex 列、子项默认收缩而侧栏无裁剪——用 `shrink-0` 让移动端按内容自然高度排布、由 `main` 整体滚动；画布在移动端给确定高度以切断 canvas 尺寸回授；≥900px 的 grid 布局完全不动；缺陷修复走 patch。

---

## v0.13.0 — 新增全屏预览按钮

- **时间点**（UTC+8）：
  - 2026-12-09 17:02–17:19 用户要求「加个全屏显示的按钮，注意适配手机」；经询问确认范围为「只全屏贴纸预览」：App.tsx 新增 `fullscreen` 状态与 `toggleFullscreen`（原生 Fullscreen API → `webkitRequestFullscreen` → 页面内铺满三级回退，监听 `fullscreenchange` 同步浏览器侧退出）；全屏时根容器 `fixed inset-0 z-50`，顶栏 / 状态行 / 页脚隐藏、侧栏不渲染、`main` 退回单列、画布铺满；右上角浮动退出按钮（手机 40px，safe-area 定位）；入口按钮在顶栏右侧（lucide `Maximize`）；版本徽章改为 `min-[380px]:inline-flex`（≤375px 隐藏，避免顶栏溢出）；全屏提示按指针类型切换触屏 / 鼠标文案；headless Chrome 复验原生全屏、浏览器侧退出、无 API 回退（竖屏 / 横屏）、桌面、触屏提示与 390 / 375 / 360 / 320 顶栏无溢出；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.13.0、README 同步、撰写变更文档 v0-13-0.md；
  - 2026-12-09 17:21 feat 提交（含变更文档 v0-13-0.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-13-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `2363ac1` | 2026-12-09 17:21 | feat: 新增全屏预览按钮，手机可用（v0.13.0） |
- **版本 commit 位置总结**：v0.13.0 = feat commit `2363ac1` + 本 hash 回填 commit；tag `v0.13.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.13.0` 可定位。
- **关键决策**：全屏范围按用户选择定为「只全屏贴纸预览」而非整页；用「原生 API + 页面内铺满」双轨保证 iPhone Safari 也有全屏体验；状态先行、API 失败静默回退，避免半进状态；窄屏隐藏版本徽章而不是缩小名牌或换行；触屏提示只在全屏下切换，常规模式不动；新增面向用户的能力走中版本。

---

## v0.13.1 — 揭起拖动手感修正：连续量 + 直接驱动渲染器

- **时间点**（UTC+8）：
  - 2026-12-10 10:50–11:15 用户反馈画布拖动揭起「不是很流畅」：headless Chrome 以 60 Hz 真实鼠标事件拖动 541px 实测——揭起程度被取整到 1% 造成慢拖时一格一格跳；每步走 React state（整页重渲染）并重建渲染循环，主线程每步约 20 ms（dev），帧间隔 p95 116.6 ms、最长 233.6 ms；修复：StickerCanvas 揭起程度改为连续值，新增 `liveRef` 由绘制循环直接读取（拖动不再逐事件 `onChange`，state 以 100 ms 节流同步、松手提交最终值），绘制循环依赖去掉 `settings`（每帧只渲染一次）；three-renderer 几何热路径优化——顶点循环直接写 `position.array`、新增 `computeGridNormals()` 替代 `computeVertexNormals()`，生产构建每帧几何 JS 约 8.3 ms → 3.8 ms；同一段拖动新旧实现 `canvas.toDataURL()` 哈希一致（像素级一致）；复测（生产构建）帧间隔 p95 50.1 ms、最长 66.8 ms、> 40 ms 的帧 28 → 10；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.13.1、撰写变更文档 v0-13-1.md；
  - 2026-12-10 11:16 fix 提交（含变更文档 v0-13-1.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-13-1.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `6a46573` | 2026-12-10 11:16 | fix: 揭起拖动改为连续量并直接驱动渲染器，几何热路径优化（v0.13.1） |
- **版本 commit 位置总结**：v0.13.1 = fix commit `6a46573` + 本 hash 回填 commit；tag `v0.13.1` 打在版本最后一个 commit（回填 commit）上，`git show v0.13.1` 可定位。
- **关键决策**：拖动路径绕开 React state（实时姿态放 ref，state 只做节流同步与松手提交），同时消除每帧双渲染；揭起量去取整换取慢拖平滑；几何优化限定为「结果逐像素一致」的等价改写，不动形变公式；形变移到顶点着色器的更大改动留作后续方向；手感修正走 patch。

---

## v0.13.2 — 根目录整理：工具配置移入 `config/`

- **时间点**（UTC+8）：
  - 2026-12-10 14:25–14:43 用户要求「把项目架构整理一下，不要在项目根目录下出现这么多单个文件，都放到文件夹中吧」：`git mv` 把 `vite.config.ts`、`tsconfig.app.json`、`tsconfig.node.json`、`.oxlintrc.json`、`components.json` 移入 `config/`（`config/oxlint.json`），并调整别名、`tsBuildInfoFile`、`paths`、`include`、`$schema` 的相对路径；根 `tsconfig.json` 的 `references` 指向 `config/`；`package.json` 脚本加 `--config config/vite.config.ts` 与 `-c config/oxlint.json`；Pages 工作流注释同步；根目录文件 13 → 8；复验 `npx tsc -b`、`npm run build`、`npm run lint`、`npm run dev`（HTTP 200，`@` 别名解析正常）、`npm run build -- --base=/HoloSticker/`（产物 `/HoloSticker/assets/...`）；版本号 → 0.13.2、撰写变更文档 v0-13-2.md；
  - 2026-12-10 14:45 chore 提交（含变更文档 v0-13-2.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-13-2.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `acaa848` | 2026-12-10 14:45 | chore: 工具配置移入 config/，根目录文件 13 → 8（v0.13.2） |
- **版本 commit 位置总结**：v0.13.2 = chore commit `acaa848` + 本 hash 回填 commit；tag `v0.13.2` 打在版本最后一个 commit（回填 commit）上，`git show v0.13.2` 可定位。
- **关键决策**：移动而非复制（保留 git 历史）；根 `tsconfig.json` 保留，作为 `tsc -b` 与编辑器别名入口；README / LICENSE / CLAUDE.md / package*.json / index.html / .gitignore 按各自工具约定留在根目录；npm 脚本显式传 `--config` / `-c`，`npx tsc -b` 不变；不改运行时行为，走 patch。

---

## v0.13.3 — 揭起形变移到顶点着色器（GPU）

- **时间点**（UTC+8）：
  - 2026-12-10 11:25–11:40 用户要求「再流畅一些」：v0.13.1 后拖动揭起每帧的 JS 只剩几何重算；`three-renderer.ts` 顶点着色器新增 `peelDeform`（折叠线、锥形卷曲、饱和铰链、微拱，与原 CPU 公式逐项对应），法线改为有限差分，`updateGeometry` 只写 8 个新 uniform，删除 `computeGridNormals`，主网格与三层网格关闭视锥剔除；像素对比（同一段拖动，860×632）：右上 89% / 21%、左侧 76% 三个状态平均绝对差 0.005–0.015（0–255），差值 > 8 的像素 ≤ 0.017%，截图并排无差别；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.13.3、撰写变更文档 v0-13-3.md；
  - 2026-12-10 14:47 fix 提交（含变更文档 v0-13-3.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-13-3.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `9623df1` | 2026-12-10 14:47 | fix: 揭起形变移到顶点着色器，拖动每帧零几何 JS（v0.13.3） |
- **版本 commit 位置总结**：v0.13.3 = fix commit `9623df1` + 本 hash 回填 commit；tag `v0.13.3` 打在版本最后一个 commit（回填 commit）上，`git show v0.13.3` 可定位。
- **关键决策**：形变公式逐项照搬，只改变「谁来算」；法线用有限差分求点法线（与原平均法线的差异经像素对比确认可忽略）；uniform 对象在主网格与三层网格间共享；关闭视锥剔除以免 GPU 弯曲后的形状被误剔除；片段着色器、导出、交互不动；性能优化走 patch。

---

## v0.13.4 — LICENSE 追加本工程版权声明

- **时间点**（UTC+8）：
  - 2026-12-10 14:55–14:57 用户要求在 `LICENSE` 中追加自己的版权声明（署名 Veyr）：在原版权行之后加一行 `Copyright (c) 2026 Veyr`，原行与 MIT 条款原文保留；版本号 → 0.13.4、撰写变更文档 v0-13-4.md；
  - 2026-12-10 14:58 docs 提交（含变更文档 v0-13-4.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-13-4.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `120aa63` | 2026-12-10 14:58 | docs: LICENSE 追加本工程版权声明（v0.13.4） |
- **版本 commit 位置总结**：v0.13.4 = docs commit `120aa63` + 本 hash 回填 commit；tag `v0.13.4` 打在版本最后一个 commit（回填 commit）上，`git show v0.13.4` 可定位。
- **关键决策**：只追加、不替换——原版权行与 MIT 条款是上游许可的要求，原样保留；追加一行声明本工程改动的版权；署名与年份按用户指定（Veyr / 2026）；许可文件改动走 patch。

---

## v0.13.5 — 三个配置文件的新提交（仅追加空行）

- **时间点**（UTC+8）：
  - 2026-12-10 15:35–15:40 用户要求对 `package-lock.json`、`.changeset/`、`.gitignore` 提一个新提交（做法：加空格或换行）：在 `package-lock.json`、`.gitignore`、`.changeset/config.json`、`.changeset/README.md` 末尾各追加一个空行（CRLF）；`git diff --stat` 为 4 个文件各 +1 行，两个 JSON `JSON.parse` 通过；版本号 → 0.13.5、撰写变更文档 v0-13-5.md；
  - 2026-12-10 15:42 chore 提交（含变更文档 v0-13-5.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-13-5.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `d68b984` | 2026-12-10 15:42 | chore: 更新工程配置文件（v0.13.5） |
- **版本 commit 位置总结**：v0.13.5 = chore commit `d68b984` + 本 hash 回填 commit；tag `v0.13.5` 打在版本最后一个 commit（回填 commit）上，`git show v0.13.5` 可定位。
- **关键决策**：按用户指定只做空白改动、不改内容、不改写历史；追加位置在文件末尾（对 `.gitignore` 与 JSON 均无语义影响）；提交信息用本工程自己的措辞；走 patch。

---

## v0.14.0 — 自动展示（手动 / 自动切换，全息扫光与 8 向揭起再贴合）

- **时间点**（UTC+8）：
  - 2026-12-10 15:58–16:27 用户要求「建一个自动展示的功能，类似导出 GIF 图的效果，有两种，一种全息扫光；一种是自动揭起再贴合，这个需要有 8 个方向的选项。自动和手动切换通过选项来控制」：settings.ts 新增 `ShowcaseSettings`；StickerCanvas 绘制循环按模式分两路（自动：扫光 2.4 s 周期 / 揭起用 `gifPeelPose` 2.88 s 周期，方向取选项；手动：原逻辑），自动模式忽略指针手势，模式切换 280 ms 缓动；`HoloRenderer.setTilt` 新增 `immediate`；App 加 `showcase` 状态、进入自动时揭起归零、提示文案切换；Sidebar 新增「⑤ 展示」分区（模式分段按钮 / 动画下拉 / 方向 3×3 键盘），「设置」改为「⑥」；headless Chrome 实测手动拖动、扫光持续变化、自动模式忽略手势、揭起动画与方向切换、切回手动恢复正常，控制台仅 `/favicon.ico` 404；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.14.0、README 同步、撰写变更文档 v0-14-0.md；
  - 2026-12-10 16:30 feat 提交（含变更文档 v0-14-0.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-14-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `7758fe3` | 2026-12-10 16:30 | feat: 自动展示——手动 / 自动切换，全息扫光与 8 向揭起再贴合（v0.14.0） |
- **版本 commit 位置总结**：v0.14.0 = feat commit `7758fe3` + 本 hash 回填 commit；tag `v0.14.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.14.0` 可定位。
- **关键决策**：展示状态独立于 `StickerSettings`（预览行为，不是贴纸属性，导出不受影响）；动画复用导出的时间线（`gifPeelPose`、扫光倾斜轨迹），保证「所见即所导」；自动模式停用指针手势但保留滚轮调尺寸；切换模式做 280 ms 缓动而不是硬切；进入自动时揭起归零；新增面向用户的能力走中版本。

---

## v0.14.1 — 删除图标资源文件

- **时间点**（UTC+8）：
  - 2026-12-10 16:33–16:38 用户指出「删除浏览器标签页图标」指的是 `dist/` 里仍在的图标文件（v0.12.1 只删了 `index.html` 的声明）：`git rm` 删除 `public/favicon.png`、`public/icon-192.png`、`public/icon-512.png`、`public/apple-touch-icon.png`、`public/icons.svg`，`index.html` 去掉最后一条 `<link rel="apple-touch-icon">`；重新构建后 `dist/` 顶层只剩 `assets/`、`index.html`、`og.png`、`presets/`；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.14.1、撰写变更文档 v0-14-1.md；
  - 2026-12-10 16:40 chore 提交（含变更文档 v0-14-1.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-14-1.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `4dc62f3` | 2026-12-10 16:40 | chore: 删除图标资源文件（v0.14.1） |
- **版本 commit 位置总结**：v0.14.1 = chore commit `4dc62f3` + 本 hash 回填 commit；tag `v0.14.1` 打在版本最后一个 commit（回填 commit）上，`git show v0.14.1` 可定位。
- **关键决策**：5 个图标文件一并删除（含 iOS 主屏图标与无引用的 `icons.svg`），并去掉残余声明；`og.png`（分享预览图）与 `presets/` 保留；资源清理走 patch。

---

## v0.15.0 — 整体镭射 / 整体闪粉（整张表面换材质）

- **时间点**（UTC+8）：
  - 2026-12-14 09:30–09:56 用户提供两张参考图，要求添加两种作用于整张图片的效果（整体彩虹镭射、整体闪粉），并确认采用与五种质感叠加的方式：settings.ts 新增 `fullHolo` / `fullGlitter`；片元着色器新增 `uFullHolo` / `uFullGlitter`，底色按覆盖量换成薄膜彩虹色 / 闪粉色（按原图亮度加权，黑色描边保留），彩虹带与闪粉微刻面铺满；Sidebar「③ 全息箔」新增两个滑杆；README 同步并补齐 uniform 表；headless Chrome 实测（自造测试图 + 内置预设，9 组组合）：镭射 / 闪粉铺满整张表面、黑边保持黑色、两者可叠加、50% 时原色与彩虹各半，控制台无报错；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.15.0、撰写变更文档 v0-15-0.md；
  - 2026-12-14 09:57 feat 提交（含变更文档 v0-15-0.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-15-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `495f686` | 2026-12-14 09:57 | feat: 整体镭射 / 整体闪粉——整张表面换材质，可与五种质感叠加（v0.15.0） |
- **版本 commit 位置总结**：v0.15.0 = feat commit `495f686` + 本 hash 回填 commit；tag `v0.15.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.15.0` 可定位。
- **关键决策**：两个效果做成独立滑杆、与五种质感正交叠加（质感管反光，覆盖管颜色）；覆盖量按原图亮度加权以保留黑色描边；覆盖范围是模切线以内的整张贴纸（含模切边）；导出走同一着色器；新增面向用户的效果走中版本。

---

## v0.16.0 — 新增「金属」质感（拉丝钢）

- **时间点**（UTC+8）：
  - 2026-12-14 09:58–10:06 用户要求「添加一种金属的质感」：settings.ts `Finish` 增加 `metal`；`FINISH_PARAMS` 增加 `brushed` / `tint` / `inkTint`，`metal` 取拉丝钢参数；片元着色器新增独立拉丝金属分支（无漫反射、条纹法线采样环境、滑动高光带、反射色在金属色与油墨色之间混合）与 `uBrushed` / `uTint` / `uInkTint` 三个 uniform；Sidebar 质感预设增加「金属」（6 列）；README 同步；初版在通用路径上加条纹实测不像金属，改为独立分支后重测；headless Chrome 实测 6 个质感按钮、金属条纹与倾斜高光，控制台无报错；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.16.0、撰写变更文档 v0-16-0.md；
  - 2026-12-14 10:07 feat 提交（含变更文档 v0-16-0.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-16-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `1965675` | 2026-12-14 10:07 | feat: 新增「金属」质感（拉丝钢）（v0.16.0） |
- **版本 commit 位置总结**：v0.16.0 = feat commit `1965675` + 本 hash 回填 commit；tag `v0.16.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.16.0` 可定位。
- **关键决策**：金属做成独立的着色分支而不是在通用路径上叠参数——金属没有漫反射，颜色全来自带条纹的反射；拉丝钢（冷灰）作为第一种金属色；印刷图案以金属油墨的方式着色（反射取油墨色）；其余五种质感路径不动；新增质感走中版本。

---

## v0.17.0 — 新增「液体金属」质感

- **时间点**（UTC+8）：
  - 2026-12-14 10:10–10:30 用户要求「液体金属质感」并建议逆向 app.paper.design 的 playground：该站页面声明其代码为专有、禁止逆向与重新实现（含 AI 代理代用户的工作），故未逆向，只读了一次页面声明即停止；按通用图形技术自行实现：settings.ts `Finish` 增加 `liquid`；`FINISH_PARAMS` 增加 `liquid` 字段；片元着色器新增液体金属分支（流动高度场弯曲法线、反射暗地 / 亮天环境、无漫反射、保留少量油墨底色）与 `uLiquid` / `uPhase` uniform，`render` / 导出支持传入相位（GIF / 视频按动画进度走一圈，首尾相接）；Sidebar 质感预设增加「液体金属」（4 列）；README 同步；着色强度调了三轮；headless Chrome 实测 7 个质感按钮、流动（两次截图哈希不同）、倾斜高光，控制台无报错；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.17.0、撰写变更文档 v0-17-0.md；
  - 2026-12-14 10:31 feat 提交（含变更文档 v0-17-0.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-17-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `dd15685` | 2026-12-14 10:31 | feat: 新增「液体金属」质感（v0.17.0） |
- **版本 commit 位置总结**：v0.17.0 = feat commit `dd15685` + 本 hash 回填 commit；tag `v0.17.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.17.0` 可定位。
- **关键决策**：不逆向用户建议的网站（其条款明确禁止，含 AI 代理代做），改为用通用技术自行实现；与「金属」一样做成独立着色分支；流动相位周期化以保证导出循环无缝；新增质感走中版本。

---

## v0.17.1 — 液体金属：环状结构与暗核

- **时间点**（UTC+8）：
  - 2026-12-14 10:35–10:56 用户反馈 v0.17.0 的液体金属「表面只是纯黑色阴影在移动」，参考效果「和水一样，有多种环状结构在变化」，并指定用 G 图标测试、提供了两张参考截图：新增 `liquidEnv()`（亮银影棚 / 暗核之间夹橙、白、蓝、黑细带），液体金属分支改用该环境，油墨底色项 0.22 → 0.06，`inkTint` 0.7 → 0.1；README 同步；headless Chrome 用 G 图标实测：亮银为主、暗核周围出现嵌套环纹、两次截图环纹明显不同、倾斜时随之移动，控制台无报错；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.17.1、撰写变更文档 v0-17-1.md；
  - 2026-12-14 10:57 fix 提交（含变更文档 v0-17-1.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-17-1.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `c50bc18` | 2026-12-14 10:57 | fix: 液体金属改为带状环境，暗核外出现嵌套环纹（v0.17.1） |
- **版本 commit 位置总结**：v0.17.1 = fix commit `c50bc18` + 本 hash 回填 commit；tag `v0.17.1` 打在版本最后一个 commit（回填 commit）上，`git show v0.17.1` 可定位。
- **关键决策**：环纹来自「多段带状的反射环境 + 波浪法线」这一通用做法，着色实现仍为自行编写；带间用窄过渡保持环纹清晰；油墨底色压低让暗核真的是黑的；图案颜色只留 10%，贴纸基本是镀铬剪影；外观调整走 patch。

---

## v0.17.2 — 液体金属：干涉条纹替代硬色带

- **时间点**（UTC+8）：
  - 2026-12-14 11:00–11:21 用户反馈 v0.17.1 的环纹「是为了做而做」，参考效果的环是「模拟液体那种流动」：`liquidHeight()` 改为带涡流的流动；新增 `thinFilm(d)` 薄膜干涉（颜色随光程差连续变化）；`liquidEnv()` 重写为亮银影棚 / 薄膜 / 暗核三段，条纹沿液体等高线分布；调试中修正了膜厚公式符号写反（亮银与暗核互换）的问题，并把条纹区定在 e ∈ [−0.33, −0.15]；README 同步；headless Chrome 用 G 图标实测：亮银为主、暗核外是平滑的橙 / 白 / 蓝干涉条纹、两次截图明显不同、倾斜时随之移动，控制台无报错；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.17.2、撰写变更文档 v0-17-2.md；
  - 2026-12-14 11:22 fix 提交（含变更文档 v0-17-2.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-17-2.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `951da66` | 2026-12-14 11:22 | fix: 液体金属环纹改为薄膜干涉，沿液体等高线流动（v0.17.2） |
- **版本 commit 位置总结**：v0.17.2 = fix commit `951da66` + 本 hash 回填 commit；tag `v0.17.2` 打在版本最后一个 commit（回填 commit）上，`git show v0.17.2` 可定位。
- **关键决策**：环纹不再来自写死的硬色带，而由「流动表面 + 薄膜干涉」产生；条纹与暗核都沿液体表面的等高线走，随流动和倾斜变化；着色实现仍为自行编写；外观调整走 patch。

---

## v0.17.3 — 液体金属：条纹去饱和、变细

- **时间点**（UTC+8）：
  - 2026-12-14 11:30–11:55 用户反馈 v0.17.2 的条纹「蓝和橙色太明显了」：`liquidEnv()` 干涉色向自身亮度混合 55%（饱和度降到 45%），条纹带由仰角区间 0.18 收窄到 0.10（起点 −0.15 → −0.23）；README 同步；headless Chrome 用 G 图标实测：条纹变为细而中性的白 / 灰带，只带一点暖色，流动与倾斜不变，控制台无报错；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.17.3、撰写变更文档 v0-17-3.md；
  - 2026-12-14 11:56 fix 提交（含变更文档 v0-17-3.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-17-3.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `8099e3d` | 2026-12-14 11:56 | fix: 液体金属条纹去饱和并收窄，蓝橙只留一点色（v0.17.3） |
- **版本 commit 位置总结**：v0.17.3 = fix commit `8099e3d` + 本 hash 回填 commit；tag `v0.17.3` 打在版本最后一个 commit（回填 commit）上，`git show v0.17.3` 可定位。
- **关键决策**：保留干涉机制，只降饱和度、收窄条纹带，让彩色作为细微的干涉色存在；外观微调走 patch。

---

## v0.17.4 — 液体金属：纹路改为水滴涟漪

- **时间点**（UTC+8）：
  - 2026-12-14 14:12–14:32 用户反馈 v0.17.3 的环纹「没有意义」，水纹应该「先大后小，先从小变大慢慢填满图形，然后又在另一端缩小」：`liquidHeight()` 由噪声高度场改为一颗横穿贴纸的水滴（中心沿对角线移动，振幅与扩散半径先增后减，环距内宽外密并向外漂移）；`liquidEnv()` 改由表面倾斜量驱动，条纹闭合成完整的环；相位回绕（CPU `% 2π` + 着色器 `fract`），预览时钟放慢到 0.55 rad/s（约 11.4 秒一个周期）；涟漪改在贴纸空间计算（`vUv * uAspect`），非正方形贴纸上环保持正圆；README 同步；headless Chrome 用 G 图标以步进时钟逐相位实测（s = 0.10 小水滴 → 0.40 / 0.55 填满 → 0.85 在另一角缩小），实时时钟记录为单调、0.550 rad/s，宽图上环为正圆，控制台无报错；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.17.4、撰写变更文档 v0-17-4.md；
  - 2026-12-14 14:35 fix 提交（含变更文档 v0-17-4.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-17-4.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `37fdd3a` | 2026-12-14 14:35 | fix: 液体金属纹路改为水滴涟漪，由一端长大填满后在另一端缩小（v0.17.4） |
- **版本 commit 位置总结**：v0.17.4 = fix commit `37fdd3a` + 本 hash 回填 commit；tag `v0.17.4` 打在版本最后一个 commit（回填 commit）上，`git show v0.17.4` 可定位。
- **关键决策**：环纹不再来自噪声的等高线，而由一颗有起点、长大、消失的水滴产生，让纹路有「从一端扩散填满、在另一端收拢」的过程；条纹改由倾斜量驱动，环得以闭合；涟漪按贴纸长宽比校正；外观修正走 patch。

---

## v0.17.5 — 液体金属：纹路改为「水池注水」

- **时间点**（UTC+8）：
  - 2026-12-14 14:57–15:20 用户确认「形状就是水池」的方案后实现：`uBasin` 贴图（离模切轮廓的深度，两遍盒式模糊）；`basinFloor()` 取代 `liquidHeight()`（对角线坡度 + 池壁项）；`uBasinAxis` / `uBasinRange` 让坡度和水位范围都按贴纸自身归一化；水位曲线 `pow(t, 1.4)`；`liquidFilm()` 取代 `liquidEnv()`，水线 = 细暗线 + 两侧彩边；README 同步；headless Chrome 步进时钟 13 个相位实测（G 图标：小环 → 填满 → 另一端细缝消失 → 全暗 → 干地从进水端长回 → 暗池退到另一端消失 → 全亮，首尾相接），377×140 宽图上注水方式不同（梯形暗池、斜向水线、上下沿留边），控制台无报错；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.17.5、撰写变更文档 v0-17-5.md；
  - 2026-12-14 15:22 fix 提交（含变更文档 v0-17-5.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-17-5.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `c2e4852` | 2026-12-14 15:22 | fix: 液体金属纹路改为水池注水，暗池从一端长大填满、在另一端缩小消失（v0.17.5） |
- **版本 commit 位置总结**：v0.17.5 = fix commit `c2e4852` + 本 hash 回填 commit；tag `v0.17.5` 打在版本最后一个 commit（回填 commit）上，`git show v0.17.5` 可定位。
- **关键决策**：纹路不再来自移动的水滴，而由「形状即水池」的水位上涨产生：前半周期暗池从进水端长大填满、干地在另一端缩小消失，后半周期水退到另一端消失；坡度与水位范围按贴纸自身归一化，任何形状都恰好用满一个周期；外观修正走 patch。

---

## v0.17.6 — 液体金属：暗只跟着水线走，不再出现整片黑

- **时间点**（UTC+8）：
  - 2026-12-14 17:36–17:45 用户指出参考图里没有黑色背景，确认「暗只跟着水线走」的方案后实现：暗池改为 `mix(silver, core, shore)`（水线处最黑，0.10 个贴纸宽度内渐亮回到亮银）；`fade` 让水线彩边和暗过渡在每半周期最后 8% 的时间淡出，避免半周期切换时暗边跳变；亮银明暗和高光改用池壁梯度，避免池底翻转时整体明暗跳变；README 同步；headless Chrome 步进时钟 15 个相位实测（G 图标：全程没有整片黑，s = 0.45–0.55 整体明暗一致，s = 0.99 与 0.01 一致），控制台无报错；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.17.6、撰写变更文档 v0-17-6.md；
  - 2026-12-14 17:47 fix 提交（含变更文档 v0-17-6.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-17-6.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `5dcb17e` | 2026-12-14 17:47 | fix: 液体金属暗部只跟着水线走，不再出现整片黑（v0.17.6） |
- **版本 commit 位置总结**：v0.17.6 = fix commit `5dcb17e` + 本 hash 回填 commit；tag `v0.17.6` 打在版本最后一个 commit（回填 commit）上，`git show v0.17.6` 可定位。
- **关键决策**：贴纸始终是亮银，暗只作为水线的暗带和彩边存在，池内回到亮银；水线在两趟交界处收尽，池底翻转时不留跳变；注水规则和周期不变；外观修正走 patch。

---

## v0.17.7 — 液体金属：水线改成折痕，水域和干地都鼓起

- **时间点**（UTC+8）：
  - 2026-12-14 18:57–18:59 用户反馈 v0.17.6「只有水线是凸出来的，剩下的都是凹进去的」，选择「反过来：水线凹，其余凸」后实现：折痕两侧明暗按受光方向（`relief = −sign(sd) · facing · exp(−|sd| / 0.05)`，迎光发白、背光发黑）；去掉 v0.17.6 的均匀暗过渡；高光法线改为外倾；README 同步；headless Chrome 步进时钟 15 个相位实测（G 图标：水线像凹槽，水域和干地都像鼓起的，全程没有整片黑，交界与首尾明暗一致），控制台无报错；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.17.7、撰写变更文档 v0-17-7.md；
  - 2026-12-14 19:00 fix 提交（含变更文档 v0-17-7.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-17-7.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `331f077` | 2026-12-14 19:00 | fix: 液体金属水线改成折痕，水域和干地都鼓起（v0.17.7） |
- **版本 commit 位置总结**：v0.17.7 = fix commit `331f077` + 本 hash 回填 commit；tag `v0.17.7` 打在版本最后一个 commit（回填 commit）上，`git show v0.17.7` 可定位。
- **关键决策**：水线不再是一圈凸起的棱，而是一道折痕：两侧亮银各自向它倾下去，迎光发白、背光发黑，水域和干地都读成鼓起的；注水规则、周期、淡出不变；外观修正走 patch。

---

## v0.17.8 — 液体金属：修正折痕明暗方向

- **时间点**（UTC+8）：
  - 2026-12-14 19:16–19:18 复查 v0.17.7 时发现折痕明暗方向写反（`relief` 多了一个负号），水域和干地实际仍读成凹的；改正符号后按推导逐处对照截图（s = 0.06 小水线右上亮左下暗；s = 0.28 横杠斜向水线水域侧发白、干地侧发黑；s = 0.64 退水水线水域侧发黑、干地侧发白），三处都与「两块亮银鼓起、中间一道折痕」一致；控制台无报错；`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.17.8、撰写变更文档 v0-17-8.md；
  - 2026-12-14 19:19 fix 提交（含变更文档 v0-17-8.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-17-8.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `766c099` | 2026-12-14 19:19 | fix: 修正液体金属折痕明暗方向，水线凹、其余凸（v0.17.8） |
- **版本 commit 位置总结**：v0.17.8 = fix commit `766c099` + 本 hash 回填 commit；tag `v0.17.8` 打在版本最后一个 commit（回填 commit）上，`git show v0.17.8` 可定位。
- **关键决策**：只改符号，其余不动；验证改为先按主光方向推导每一处哪侧亮、哪侧暗，再在截图里逐处对照，不再凭「哪侧发黑」下结论；缺陷修复走 patch。

---

## v0.17.9 — 液体金属：水面做成平的亮银，主光跟随光源，选中时从头开始

- **时间点**（UTC+8）：
  - 2026-12-14 19:23–19:28 用户让我安排优化，按重要性做了四项：水域做成平整的亮银（`wet` + `silverWet`，高光法线在水面上去掉池壁曲率）；主光方向 `Lk` 和主高光改为跟随 `uLight`；选中「液体金属」时相位归零（`liquidWasOn` / `liquidEpoch`）；补测倾斜和多部件贴纸。折痕迎光一侧、节奏、油墨占比没有动。README 同步。验证：G 图标 15 个相位（水域平、干地有斜面明暗、涨满时整张是水面亮银、全程无整片黑）；实时时钟选中后 0.4 秒时 s = 0.037、0.550 rad/s、单调；鼠标停在画布右缘的两帧无异常；自制 5 部件贴纸 6 个相位依次注水、没有「最后一起淹」；控制台无报错。`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.17.9、撰写变更文档 v0-17-9.md；
  - 2026-12-14 19:30 fix 提交（含变更文档 v0-17-9.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-17-9.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `04eec96` | 2026-12-14 19:30 | fix: 液体金属水面做成平的亮银，主光跟随光源，选中时从头开始（v0.17.9） |
- **版本 commit 位置总结**：v0.17.9 = fix commit `04eec96` + 本 hash 回填 commit；tag `v0.17.9` 打在版本最后一个 commit（回填 commit）上，`git show v0.17.9` 可定位。
- **关键决策**：不靠黑也能看出「哪里是水」：水面是平的，水域用均匀的亮银，干地保留池壁的斜面明暗；明暗方向跟随光源设置；每次选中「液体金属」都从干地开始；外观与行为修正走 patch。

---

## v0.18.0 — 液体金属：水面流动开关（默认关闭）

- **时间点**（UTC+8）：
  - 2026-12-14 19:38–19:41 用户要求给动态效果加开关、默认不动：`StickerSettings` 增加 `liquidFlow`（默认 false）；侧边栏选中「液体金属」时显示「水面流动」开关；渲染器在开关关闭时停在 `liquidPhase`、打开时从停下的那一帧接着走、带着开关切入时从干地开始；没跑过时的静止帧是 s = 0.20；GIF / 视频只在开关打开时传显式相位；README 同步。验证（headless Chrome 真实时钟）：选中后开关为关、相隔 1.5 秒的两帧相同；打开后两帧不同；再关掉后两帧相同且停在关之前之后的另一帧；步进时钟 4 个相位画面与 v0.17.9 一致；控制台无报错。`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.18.0、撰写变更文档 v0-18-0.md；
  - 2026-12-14 19:42 feat 提交（含变更文档 v0-18-0.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-18-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `3b5925f` | 2026-12-14 19:42 | feat: 液体金属增加水面流动开关，默认关闭（v0.18.0） |
- **版本 commit 位置总结**：v0.18.0 = feat commit `3b5925f` + 本 hash 回填 commit；tag `v0.18.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.18.0` 可定位。
- **关键决策**：动态效果默认不动：开关关闭时水面停在当前这一帧（首次是注水到三分之一的静止帧，能看到水域和水线），打开后从这一帧接着走；导出的 GIF / 视频只在开关打开时让水面流动；新增用户可见的开关走中版本。

---

## v0.19.0 — 金属质感归为一类，新增「普通金属」

- **时间点**（UTC+8）：
  - 2026-12-14 20:00–20:51 用户要求把液体金属和钢纹金属归为金属类别并新增普通金属：侧边栏质感预设拆成两组（五种箔面质感 5 列；带「金属」小标题的金属组 3 列：钢纹金属、普通金属、液体金属）；`Finish` 增加 `"plain"`；`FINISH_PARAMS` 增加 `plain`。普通金属最初复用钢纹金属的反射、不带条纹，用户反馈「没有金属光泽，感觉是上面的亮面质感」，于是改成独立分支：抛光薄片反射一个带硬地平线的影棚（上方灰色天花板和一排条灯，下方暗地面），法线加低频轻微起伏；README 同步。验证（headless Chrome，G 图标）：两组预设显示正常；平放时普通金属上半亮银、下半暗钢色、中间一条硬地平线；中键向下拖动倾斜后地平线下移、明暗对比仍在；钢纹金属条纹不变；控制台无报错。`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.19.0、撰写变更文档 v0-19-0.md（含对 v0.17.9「鼠标悬停倾斜」说法的更正）；
  - 2026-12-14 20:52 feat 提交（含变更文档 v0-19-0.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-19-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `f7841a2` | 2026-12-14 20:52 | feat: 金属质感归为一类并新增普通金属（v0.19.0） |
- **版本 commit 位置总结**：v0.19.0 = feat commit `f7841a2` + 本 hash 回填 commit；tag `v0.19.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.19.0` 可定位。
- **关键决策**：金属类三种质感在侧边栏单独成组；普通金属不用环境贴图，而是反射一个自带硬地平线和条灯的影棚——平放的贴纸正对相机时，环境贴图在那个方向上是一片均匀的灰，没有条纹的金属会变成一块平涂的亮面；新增质感走中版本。

---

## v0.19.1 — 普通金属：保持原色，只加金属质感

- **时间点**（UTC+8）：
  - 2026-12-14 20:58–21:11（v0.19.0 的回填提交 20:53 之后开始）用户反馈「普通金属我要的不是改变颜色，保持原来的颜色，但质感要有金属感」：普通金属改为颜色直接取图案、影棚只调制亮度（`FINISH_PARAMS.plain` 反射色 (1, 1, 1)、油墨着色比例 1、粗糙度 0.12）；影棚先做成固定仰角上的条灯 / 暗线 / 地面反光，21:05 改成每 0.5 重复一次的硬边条灯 + 细亮线 + 暗缝 + 地面反光，条灯略微斜挂，条灯核心向白色靠拢最多 10%；README 同步。验证（headless Chrome，G 图标）：平放、中键向上 / 下 / 左 / 右拖动倾斜共 5 帧，红黄绿蓝保持原色且每帧都有同色亮带和暗带；左键向左上拖动揭起右下角无异常；钢纹金属、液体金属各一帧与改动前一致；控制台无报错。`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.19.1、撰写变更文档 v0-19-1.md；
  - 2026-12-14 21:12 fix 提交（含变更文档 v0-19-1.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-19-1.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `0112342` | 2026-12-14 21:12 | fix: 普通金属保持原色，只加金属质感（v0.19.1） |
- **版本 commit 位置总结**：v0.19.1 = fix commit `0112342` + 本 hash 回填 commit；tag `v0.19.1` 打在版本最后一个 commit（回填 commit）上，`git show v0.19.1` 可定位。
- **关键决策**：普通金属不改变图案颜色，影棚只调制亮度，所以亮带 / 暗带都是同色的亮暗；影棚做成周期重复、条灯用硬边，保证任何倾斜角度下都有明暗对比横过贴纸；条灯核心向白色靠拢最多 10%，保持金属高光带自身颜色；外观修正走 patch。

---

## v0.20.0 — 内置图案预设更换为透明背景版

- **时间点**（UTC+8）：
  - 2026-12-17 11:31–11:56 用户要求把内置预设换成 `assets\贴纸\透明背景` 下的八个图案：八个 PNG 覆盖到 `public/presets/`（沿用原文件名，与源文件逐字节一致）；去掉 `imagePresets` 的 `thumbClass`（千问、哈基米），缩略图统一从顶部裁切——新图人物头部在顶部，旧的下移偏移会把千问的头裁掉；README 同步。验证：八个文件均为 8 位 RGBA、四角透明；headless Chrome 逐个点击八个预设，贴纸按人物轮廓模切、缩略图都能看到头部、控制台无报错。`tsc -b` + `vite build` + lint 通过（仅既有警告）；版本号 → 0.20.0、撰写变更文档 v0-20-0.md；
  - 2026-12-17 11:58 feat 提交（含变更文档 v0-20-0.md）；随后回填本日志，docs 提交并打 tag（未推送，待用户决定）。
- **回溯点文档**：`docs/archive/version/v0-20-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `202c54f` | 2026-12-17 11:58 | feat: 内置图案预设更换为透明背景版（v0.20.0） |
- **版本 commit 位置总结**：v0.20.0 = feat commit `202c54f` + 本 hash 回填 commit；tag `v0.20.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.20.0` 可定位。
- **关键决策**：预设文件名和列表不动，只换文件内容；千问和哈基米的缩略图偏移是针对旧的带背景插画加的，新图不再需要，去掉后缩略图统一从顶部裁切；用户可见的内容更换走中版本。
