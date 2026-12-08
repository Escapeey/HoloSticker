# 开发者日志（Developer Log）

按版本号记录每次改动的时间点、回溯点文档路径、git commit 信息。
规范见 `CLAUDE.md`；各版本回溯点详情见 `docs/archive/version/`。
注意：本文件是**本工程治理日志**，与应用内 “What's new” 解析的根目录 `CHANGELOG.md`（上游 changesets 格式）相互独立。

---

## v0.0.1 — 工程初始化（holosticker.dev 复刻基线）

- **时间点**（UTC+8）：
  - 2026-12-07 21:16–21:30 站点逆向分析（HTML/bundle/着色器字符串提取），发现 MIT 上游仓库，导入源码并完成 3 处最小适配；
  - 2026-12-08 09:20–09:26 依赖安装（519 packages）、`npm run build` 验证通过、dev server HTTP 200 验证、git 建库与基线提交；
  - 2026-12-08 09:26 回填本日志与变更文档，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-0-1.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **辅助产物**：`docs/reverse-engineering.md`（逆向分析报告）、`CLAUDE.md`（治理规范）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `fe3bd49` | 2026-12-08 09:25:40 +0800 | chore: import holosticker v1.6.1 (MIT, jal-co/holosticker@34688eb) as baseline |
  | `9d5a4dc` | 2026-12-08 09:26 | docs: v0.0.1 变更文档与开发者日志（回填基线 commit 信息） |
- **版本 commit 位置总结**：v0.0.1 = 基线 commit `fe3bd49` + docs commit `9d5a4dc` + 本 hash 回填 commit；tag `v0.0.1` 打在版本最后一个 commit（回填 commit）上，`git show v0.0.1` 可定位。
- **上游基线**：jal-co/holosticker v1.6.1 @ `34688eb`（MIT，LICENSE 保留）。

---

## v0.1.0 — 界面中文化 + 移除原作者相关元素

- **时间点**（UTC+8）：
  - 2026-12-08 09:20–09:51 逐组件翻译用户可见文案、移除作者引流/署名/分享链路、删除上游 changelog 对话框与解析器、index.html 元数据本地化、中文字体回退；
  - 2026-12-08 09:51 `tsc -b` + `vite build` 验证通过（714ms），作者字符串与悬空引用 grep 均无命中，dev server HTTP 200；
  - 2026-12-08 09:54 feat 提交；随后回填本日志与变更文档，docs 提交并打 tag。
- **回溯点文档**：`docs/archive/version/v0-1-0.md`
  （改动原因 / 改动方案 / 最终改动方案 / 改动结果 / 遗留事项 / 风险点）
- **git commit 信息**：
  | commit | 时间 | message |
  | --- | --- | --- |
  | `f051b2f` | 2026-12-08 09:54:14 +0800 | feat: 界面中文化并移除原作者相关元素（v0.1.0） |
  | `7dec0c7` | 2026-12-08 09:55:40 +0800 | docs: v0.1.0 变更文档与开发者日志（回填 feat commit 信息） |
- **版本 commit 位置总结**：v0.1.0 = feat commit `f051b2f` + docs commit `7dec0c7` + 本 hash 回填 commit；tag `v0.1.0` 打在版本最后一个 commit（回填 commit）上，`git show v0.1.0` 可定位。
- **关键决策**：删除应用内 “What's new” 对话框（内容源自上游作者发版史，属作者相关）；根 `CHANGELOG.md` 自此仅作上游历史存档，不再被应用解析。MIT `LICENSE`/版权声明与 README 出处声明保留。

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
- **说明**：被删图标为产品字标（非上游作者署名），MIT LICENSE/版权声明与 README 出处保留；组件与资源可从 git 历史恢复。同一消息中用户另要求讲解左侧设置作用，属说明性内容，无代码改动。