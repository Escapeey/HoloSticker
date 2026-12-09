# Holosticker

全息贴纸工作室：上传图案，调好箔面质感，3D 实时预览并揭起，导出全息箔贴纸。

## 功能

- 左上角「返回主页」图标按钮，回到工具导航页
- three.js 实时渲染，五种质感预设：全息、铬面、闪粉、亮面、哑光
- 可调参数：贴纸尺寸、模切边、纹样与强度、背景
- 画布交互：左键拖动揭起贴纸，中键拖动旋转，滚轮调节尺寸
- 8 个内置图案预设，一键载入；也支持上传 SVG、PNG、JPG、WebP
- 导出透明 PNG（1024 / 2048 / 4096）与动画（GIF / MP4）
- 深色模式（工具栏切换，或按 `D`）

## 本地运行

```sh
npm install
npm run dev        # 开发服务器
npx tsc -b         # 类型检查
npm run build      # 生产构建
npm run preview    # 预览构建产物
npm run lint       # oxlint
```

## 技术栈

Vite、React、TypeScript、Tailwind CSS v4、shadcn/ui、three.js。

## 部署

push 到 `main` → GitHub Actions（`.github/workflows/pages.yml`）自动构建并发布到 GitHub Pages，线上地址 https://escapeey.cn/HoloSticker/ 。仅 `docs/**` 与 `*.md` 改动不触发重新部署。

## 开发规范

遵循「版本号 + git commit + 开发者日志 + 变更文档」可回溯开发规范，规则见 [CLAUDE.md](CLAUDE.md)，开发者日志见 [docs/archive/CHANGELOG.md](docs/archive/CHANGELOG.md)，各版本变更文档见 `docs/archive/version/`。
