# Holosticker（本地工程）

本工程是对 [holosticker.dev](https://holosticker.dev) 的本地复刻工程。

- **基线来源**：[jal-co/holosticker](https://github.com/jal-co/holosticker)（MIT 许可证，上游 v1.6.1，commit `34688eb`）。`LICENSE` 与版权声明按 MIT 要求保留。
- **开发规范**：遵循「版本号 + git commit + 开发者日志 + 变更文档」可回溯开发规范，规则见 [CLAUDE.md](CLAUDE.md)，开发者日志见 [docs/archive/CHANGELOG.md](docs/archive/CHANGELOG.md)，各版本变更文档见 `docs/archive/version/`。
- **当前工程版本**：v0.11.0（记录于 `package.json` 与 git tag）。界面已中文化，原作者相关元素（X 关注、Share on X、GitHub 链接、署名等）已移除；上游 changelog 对话框随之删除，根 `CHANGELOG.md` 仅作上游历史存档。v0.1.1 移除侧边栏左上角品牌图标 HoloLogo；v0.2.0 精简顶部工具栏导出菜单（移除 React 组件 / GLB 导出，GIF 与 MP4 合并为「动画」入口）；v0.3.0 精简左侧设置面板（保留质感预设、尺寸/模切边、纹样/强度、揭起方向/程度、背景与重置，移除其余微调滑杆、图层区块与设置保存/导入）；v0.4.0 全站新拟物（Neumorphism）重设计——淡米黄乳胶质感、凸起/按压双阴影语言、杏色点缀，画布改为中键拖动旋转（触屏单指拖动），移除锁定旋转，揭起方向盘中心新增「无揭起」归零键且默认不揭起；v0.4.1 修复平贴状态下点方向键无反应——方向键在平贴时自动赋予默认揭起程度（0.31），滑杆仅用于后续微调；v0.4.2 提高中键拖动旋转灵敏度——改为固定像素灵敏度（160px 拖满单侧倾斜），不再随画布尺寸变化；v0.5.0 画布上滚动滚轮（中键滚动）直接调节贴纸尺寸（上滚放大、下滚缩小，范围 30%–100%，与侧边栏滑杆同步）；v0.6.0 画布上左键拖动直接揭起贴纸——按住哪个角/边向内拖就揭开哪侧（左上角向右下拉揭左上角、上边向下拉揭上边），拖回抚平，与侧边栏方向盘/滑杆同步；侧边栏左上角新增网站名称「镭射贴纸生成器」（杏色凸起铭牌）；v0.6.1 降低左键拖动揭起灵敏度——每单位揭起程度所需向内拖动距离加倍（300px → 600px，满幅约需拖 540px），手感更稳；v0.6.2 质感预设排序调整——亮面、哑光移至闪粉之后（全息、铬面、闪粉、亮面、哑光）；v0.7.0 内置图案预设——侧边栏「图案」区新增 8 个一键载入的缩略图（Claude、DeepSeek、Gemini、GPT、Grok、Kimi、千问、哈基米，素材取自 PerlerBeads 工程），选中高亮，上传/移除自动取消高亮；v0.7.1 预设素材更换为用户 AI 生成的带场景背景新版 PNG（哈基米不变）；v0.8.0 移除侧边栏「揭起」区块（方向盘与程度滑杆）——揭起仅通过画布左键拖动控制，拖回抚平，「重置」可一键归零；v0.9.0 页面格式对齐 PerlerBeads（同系列外观）——全宽顶栏（左名牌 / 右深色模式切换 + 版本徽章）、360px 面板卡片侧栏（①–⑤ 编号分区）、输出区状态胶囊行（图案 / 尺寸 / 揭起）+ 导出操作、1px 边框凹陷画布、页脚，18px 布局间距，900px 以下单列；v0.10.0 揭起手势改为「拖动方向 + 距离」控制——按下位置不再决定揭起侧，拖动反方向的角/边被揭开，程度按拖动距离绝对映射（拖过一条图片对角线 = 全部揭开 0.9，从右下角拖到左上角刚好满幅），拖回按下点抚平；v0.10.1 修正揭起手势手感——抚平与揭开同速（沿揭起轴每拖一条图片对角线 = 0.9，朝被揭角拖回即渐次抚平，不再瞬间归零），且揭起方向锁定：当前方向完全抚平（程度归零）后才能换方向揭开，满幅处重锚定避免回拖空程；v0.10.2 一次连续拖动至多达成「完全抚平」或「完全揭开」之一——到达端点（0 或 0.9）即锁定保持到松手，杜绝同一次拖动里抚平后顺势揭开对侧；换方向须松手重新按下；v0.10.3 页脚右下角移除「变更文档 / 开发者日志」字样，改为「开发者:d00944037」与上库地址 https://github.com/Escapeey/HoloSticker.git（可点击链接）；v0.10.4 页脚右下角移除上库地址链接——「上库」为推送指令而非界面文案，右下角仅保留「开发者:d00944037」；v0.10.5 内置图案缩略图改为顶部对齐裁切（object-top）——预览图超出方框时显示上半部分而非下半部分；v0.10.6 缩略图按预设单独取景——千问裁切略下移使头部位置与其他图一致，哈基米对准猫主体（其余仍顶部对齐）；v0.11.0 新增 GitHub Pages 自动部署工作流——push 到 `main` 后由 GitHub Actions 构建并发布到站点子路径 `/HoloSticker/`（`vite.config.ts` 默认 base 保持 `/`，仅 Pages 构建传 `--base`），根站点导航页副本存于 `docs/deploy/site-root-index.html`。
- **逆向分析报告**：[docs/reverse-engineering.md](docs/reverse-engineering.md)。
- **本地运行**：`npm install` → `npm run dev`（详见下方上游 README 原文）。
- **部署**：push 到 `main` → GitHub Actions（`.github/workflows/pages.yml`）自动构建并发布到 GitHub Pages，线上地址 https://escapeey.cn/HoloSticker/ ；仅 `docs/**` 与 `*.md` 改动不触发重新部署。

---

以下为上游 README 原文：

# Holosticker

![Holosticker demo](.github/demo.gif)

<p>
  <a href="https://holosticker.dev"><img alt="Website" src="https://shieldcn.dev/badge/holosticker.dev-live-8b5cf6.svg?size=xs&variant=secondary&logo=vercel" /></a>
  <a href="https://github.com/jal-co/holosticker/stargazers"><img alt="GitHub stars" src="https://shieldcn.dev/github/stars/jal-co/holosticker.svg?size=xs&variant=secondary" /></a>
  <a href="https://github.com/jal-co/holosticker/blob/main/LICENSE"><img alt="License" src="https://shieldcn.dev/github/license/jal-co/holosticker.svg?size=xs&variant=secondary" /></a>
  <a href="https://github.com/jal-co/holosticker/commits/main"><img alt="Last commit" src="https://shieldcn.dev/github/last-commit/jal-co/holosticker.svg?size=xs&variant=secondary" /></a>
  <a href="https://github.com/sponsors/jal-co"><img alt="Sponsor" src="https://shieldcn.dev/badge/sponsor-%E2%9D%A4-ec4899.svg?size=xs&variant=secondary&logo=githubsponsors" /></a>
</p>

Holographic sticker studio. Upload an SVG or PNG, tune the foil, tilt it with your cursor, and export a realistic holofoil sticker as a transparent PNG.

**Live at [holosticker.dev](https://holosticker.dev)**

## Features

- Real-time three.js rendering: PBR holofoil with view-dependent diffraction bands, thin-film iridescence, metallic flakes, and studio environment reflections
- Pointer tilt: rainbow bands sweep across the foil like a real holo card
- Die-cut border from an exact euclidean distance transform, with cut tolerance (morphological closing) so letter counters and small gaps stay foil like a real cut path
- Ink control: fade artwork into the foil or densify it into solid print that covers the holo
- Refractor overlays: triangle, square, and stripe facet patterns with per-facet diffraction phase
- 3D peel: graded hinge bend with conical curl and a glossy foil liner backside
- Dark mode (toggle in the toolbar, or press <kbd>D</kbd>)
- Save / import settings as JSON; export PNG at 1024 / 2048 / 4096 with transparency

## Run

```sh
npm install
npm run dev
```

## Stack

Vite, React, TypeScript, Tailwind CSS v4, shadcn/ui, three.js. Deployed on Vercel.

## Deploy

The app is a static Vite build - Vercel auto-detects it:

```sh
vercel --prod
```

## Support

If Holosticker is useful to you, consider [sponsoring jal-co on GitHub](https://github.com/sponsors/jal-co).

<a href="https://github.com/sponsors/jal-co"><img alt="Sponsors" src="https://shieldcn.dev/sponsors/jal-co.svg?bg=transparent" /></a>
