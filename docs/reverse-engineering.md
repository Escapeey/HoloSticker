# holosticker.dev 逆向分析报告

- 分析时间：2026-12-07 21:16 – 21:30 (UTC+8)
- 目标：https://www.holosticker.dev/
- 结论：该站点为 MIT 开源项目 [jal-co/holosticker](https://github.com/jal-co/holosticker) 的线上部署（上游 v1.6.1，main 分支 commit `34688eb`）。本工程以该源码为基线合法复刻（保留 LICENSE 与出处声明）。

## 1. 分析过程

1. **首页 HTML**（1,518 B）：典型 Vite 构建的 React SPA 壳 —— `<div id="root">` + `/assets/index-BenSX1HO.js` + `/assets/index-CPLAl9UX.css`；meta 描述为 “Holographic sticker studio. Upload artwork, tune the foil, and export a realistic holofoil sticker as a transparent PNG.”
2. **产物下载**：JS bundle 1,009,127 B，CSS 64,065 B。
3. **bundle 静态分析**（自写字符串提取脚本）：
   - 共提取 7,252 条字符串字面量，其中 86 段 GLSL 着色器源码（含 three.js 内置 chunk 与应用自定义 holofoil 着色器）；
   - 关键词频次：`irides*` 179、`Holo/holo` 131、`glitter` 14、`rainbow` 17 —— 判定为 three.js WebGL 自定义 ShaderMaterial 渲染；
   - UI 字符串还原出完整功能面（见下）；
   - 发现 `https://github.com/jal-co/holosticker`（“View source on GitHub”）与 `holo-sticker.tsx`、`holosticker-settings.json` 等内部文件名。
4. **上游仓库核实**：GitHub API 确认仓库公开、MIT 许可证、描述 “holographic sticker studio”；下载 main 分支 tarball（commit `34688eb`，package.json 版本 1.6.1），源码结构与 bundle 字符串完全对应。

## 2. 功能面（由 UI 字符串 + 源码还原）

- ** artwork 上传**：SVG / PNG / JPG / WebP，拖拽上传，可替换 / 移除。
- **Finish 预设**（五档分段控件）：Holo / Glossy / Matte / Chrome / Glitter。
- **Artwork 区**：Sticker size、Die-cut border、Ink、Relief、Cut tolerance。
- **Holographic foil 区**：Pattern（Linear bands / Radial burst / Foil patches）、Refractor overlay（None / Triangles / Squares / Stripes）、Intensity、Band frequency、Hue shift、Grain / sparkle、Light X / Light Y。
- **Layers 区**：Separate colors into 3D layers（爆炸图）、Thickness、Backing、Kiss-cut、每层材质（Holo foil (auto) / Prism facets / Satin / Glitter / Gloss / Chrome / Matte）。
- **Peel 区**：Direction（8 向）、Peel amount、Curl radius、Shadow。
- **Settings**：导出 / 导入设置 JSON（`holosticker-settings.json`）、Reset。
- **画布交互**：指针 / 触摸倾斜（彩虹带随视角扫过）、旋转锁定（快捷键 L）、暗色模式（快捷键 D）、预览背景 transparent / white / black。
- **导出**：PNG（1024 / 2048 / 4096，透明底）、GIF 动画（Holo sweep / Peel off & restick，可调速度）、MP4 视频、GLB 3D 模型、单文件 React 组件（tsx + artwork）；动画导出对话框含格式 / 背景 / 速度控制与 “Share on X”。
- **其他**：应用内 “What's new” changelog 对话框、主题持久化（`holosticker-theme`）。

## 3. 技术架构

| 模块 | 职责 |
| --- | --- |
| `src/App.tsx` (635 行) | 状态管理、上传、导出编排、工具栏、对话框 |
| `src/components/Sidebar.tsx` (604 行) | 参数编辑面板 |
| `src/components/StickerCanvas.tsx` (99 行) | 主画布 + 渲染循环 |
| `src/lib/three-renderer.ts` (1,194 行) | `HoloRenderer` 类：WebGLRenderer + PerspectiveCamera + 160 段 PlaneGeometry + 自定义 ShaderMaterial（VERT/FRAG GLSL）；`edt()` 精确欧氏距离变换做模切边；`distanceField()`；`studioEnvTexture()` 程序化影棚环境贴图；`updateMaps()/updateGeometry()`；peel 几何与 `gifPeelPose()`；PNG/GIF/GLB 导出 |
| `src/lib/settings.ts` (104 行) | `StickerSettings` 接口 + 默认值 + peel 角度表 |
| `src/lib/react-export.ts` | 单文件 React 组件导出 |
| `src/lib/load-image.ts` | 图片加载（SVG 栅格化等） |
| `src/lib/changelog.ts` | 构建期解析根目录 CHANGELOG.md 供应用内对话框 |

依赖栈：Vite 8、React 19、TypeScript 6、Tailwind CSS 4、radix-ui / shadcn 原语、three 0.185、gifenc（GIF 编码）、lucide-react（图标）、@fontsource-variable/geist（字体）。

渲染要点（README + 着色器佐证）：PBR 全息箔 —— 视角相关衍射带、薄膜虹彩（thin-film iridescence）、金属闪片、影棚环境反射；模切边用精确 EDT + 形态学闭运算（cut tolerance）让字腔与小缝隙保持箔面；peel 为渐变铰链弯曲 + 锥形卷曲，背面是光泽箔衬纸。

## 4. 合法性与差异

- 上游 MIT 许可证允许复制、修改、再分发，条件是保留 LICENSE 与版权声明 —— 本工程已保留。
- 相对线上版本的最小差异（v0.0.1）：
  1. 移除 `@vercel/analytics`（App.tsx 的 import 与 `<Analytics />`、package.json 依赖）—— 本地工程不接入上游统计；
  2. 移除 `index.html` 中上游站长验证 meta `toolfolio-verify`；
  3. `package.json` version 置为本工程治理版本 `0.0.1`（应用内显示的版本来自上游 CHANGELOG.md，不受影响）。
- 其余源码与上游 commit `34688eb` 一致。