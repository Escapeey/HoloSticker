# CLAUDE.md — 本工程开发规范（本地治理，优先级最高）

Holosticker 工程：Vite + React 19 + TypeScript + Tailwind CSS v4 + shadcn/ui + three.js。
`LICENSE` 必须保留。

## 可回溯开发规范（每次改动必须遵守）

方案总纲：**版本号 + git commit 信息 + 开发者日志 + 变更文档**。

1. **版本号**：语义化 `主版本.中版本.bugfix`（major.minor.patch）。
   - 大版本：不兼容的重大改动 / 架构调整；中版本：新功能；bugfix：缺陷修复。
   - 每个版本开始时确定版本号，并同步到 `package.json` 的 `version` 字段。
2. **变更文档**：每个版本单独一份，路径 `docs/archive/version/vX-Y-Z.md`（点号换成连字符，如 `v0-0-1.md`）。必须包含以下回溯点：
   - 改动原因
   - 改动方案（初始方案）
   - 最终改动方案（含与初始方案的差异及决策理由）
   - 改动结果（验证方式与结论、涉及文件）
   - 遗留事项
   - 风险点
3. **开发者日志**：`docs/archive/CHANGELOG.md`，按版本号记录每次改动的：
   - 时间点（精确到分，含时区）
   - 回溯点文档的文件路径
   - git commit 信息（hash + message）
4. **git commit**：每更新一个版本至少 commit 一次，并打 tag `vX.Y.Z`；在开发者日志中总结该版本对应的 commit 位置。
   - Commit message 用 Conventional Commits（`feat:` / `fix:` / `chore:` / `docs:` / `style:`），可附中文说明。
   - Commit message 末尾加：`Co-Authored-By: Claude Code <noreply@anthropic.com>`
   - 若文档需要回填 commit hash，允许同版本内追加一个 `docs:` commit，tag 打在版本最后一个 commit 上。
5. **提交前验证**：`npx tsc -b` 与 `npm run build` 必须通过；着色器 / 几何改动还应在浏览器目测（`npm run dev`），包括不同 peel 角度与导出。

## 架构速览

- `src/lib/three-renderer.ts` — 全部 3D 渲染：自定义 GLSL 全息箔着色器（VERT/FRAG）、精确欧氏距离变换（EDT）模切边、peel 几何、PNG/GIF/视频导出（`HoloRenderer` 类）。
- `src/lib/settings.ts` — `StickerSettings` 接口、默认值、peel 角度表。
- `src/components/Sidebar.tsx` — 参数编辑面板。
- `src/components/StickerCanvas.tsx` — 主画布 + 渲染循环。
- `src/App.tsx` — 状态、上传、导出编排、工具栏、对话框。
- `src/lib/load-image.ts` — 图片加载。

## 常用命令

```sh
npm run dev        # 开发服务器
npx tsc -b         # 类型检查
npm run build      # 生产构建
npm run preview    # 预览构建产物
npm run lint       # oxlint
```

## 代码约定

Tailwind 工具类（不引入新样式体系）；新颜色用 oklch；UI 原语取自 `src/components/ui/`。
用户可见文案（含 aria-label / title / alt）用中文；代码注释与导出文件名沿用英文。