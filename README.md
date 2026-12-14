# 技术货架说明 · 全息贴纸生成器（HoloSticker）

> 一句话介绍：一个纯前端的全息箔贴纸工作室——上传图案，浏览器里实时渲染出带衍射彩虹、模切边和可揭起卷曲的 3D 贴纸，并导出透明 PNG / GIF / MP4。

## 1. 这是什么

### 功能

- **图案**：上传 SVG / PNG / JPG / WebP，或点 8 个内置预设一键载入。
- **质感**：全息、铬面、闪粉、亮面、哑光、金属（拉丝钢）、液体金属七种预设。
- **参数**：贴纸尺寸、模切边、全息纹样（线性条带 / 放射爆发 / 箔面碎块）与强度、预览背景。
- **画布手势**：移动指针让贴纸倾斜，彩虹随视角流动；左键拖动揭起；中键拖动旋转；滚轮调尺寸。
- **全屏预览**：顶栏按钮一键把贴纸预览铺满屏幕（手机可用），右上角退出。
- **自动展示**：侧边栏「展示」切换手动 / 自动；自动模式循环播放「全息扫光」或 8 个方向的「揭起再贴合」（与导出动画同一套时间线）。
- **整体镭射 / 整体闪粉**：两个滑杆把整张贴纸的表面换成彩虹色或闪粉色（按原图亮度加权，黑色描边保留），可与五种质感自由叠加。
- **导出**：透明 PNG（1024 / 2048 / 4096）；动画 GIF / MP4，两种动作「全息扫光」「揭起再贴合」，可选背景与速度。
- **其他**：深色模式（工具栏按钮或 `D` 键）、左上角返回主页按钮。

### 目的

把实物全息箔贴纸的三个关键观感——衍射彩虹、模切白边、可撕开的卷曲——在浏览器里做成可交互、可导出的素材生成器。零后端、纯静态部署，所有计算都在客户端完成。

### 架构

Vite 8 + React 19 + TypeScript 6 + Tailwind CSS v4 + shadcn/ui（radix-ui）+ three.js 0.185。

| 文件 | 行数 | 职责 |
| --- | --- | --- |
| `src/lib/three-renderer.ts` | 1181 | `HoloRenderer` 类：GLSL 着色器、EDT 模切、揭起几何、PNG / GIF / 视频导出 |
| `src/lib/settings.ts` | 105 | `StickerSettings` 接口、默认值、揭起角度表 |
| `src/lib/load-image.ts` | 60 | 图片加载与预处理（SVG 栅格化、小图放大） |
| `src/components/Sidebar.tsx` | 384 | 参数面板（① 质感 ② 图案 ③ 全息箔 ④ 场景 ⑤ 设置） |
| `src/components/StickerCanvas.tsx` | 282 | 画布、渲染循环、手势 |
| `src/components/GifExportDialog.tsx` | 295 | 动画导出对话框 |
| `src/App.tsx` | 389 | 状态、上传、导出编排、顶栏与页脚 |

数据流：文件 → `loadImageFile` → `ImageBitmap` → `HoloRenderer.setImage` → 每帧 `render(settings)` → WebGL；导出时由 `HoloRenderer` 临时接管画布尺寸。

部署：push `main` → GitHub Actions 构建 → GitHub Pages（子路径 `/HoloSticker/`）。

开发规范：版本号 + git commit + 开发者日志 + 变更文档，规则见 [CLAUDE.md](CLAUDE.md)，开发者日志见 [docs/archive/CHANGELOG.md](docs/archive/CHANGELOG.md)，各版本变更文档见 `docs/archive/version/`。

## 2. 在线体验

- 地址：https://escapeey.cn/HoloSticker/ （工具导航页：https://escapeey.cn/ ）
- 建议依次试：
  1. 点一个内置预设，把鼠标在画布上慢慢移动，看彩虹带怎么流动。
  2. 按住左键拖动，把贴纸揭开再拖回去。
  3. 滚轮放大缩小，中键拖动旋转。
  4. 换质感、换纹样、调强度，看同一张图的不同"箔面语言"。
  5. 导出 PNG 和一段「揭起再贴合」的 GIF。

## 3. 三步上手

1. **打开**：访问在线地址；或本地运行（Node 22）：

   ```sh
   npm install
   npm run dev        # 开发服务器
   npx tsc -b         # 类型检查
   npm run build      # 生产构建
   npm run preview    # 预览构建产物
   npm run lint       # oxlint
   ```
2. **给一张图**：点内置预设，或拖入自己的 SVG / PNG / JPG / WebP。
3. **玩起来再导出**：移动鼠标看彩虹，左键拖动揭起；满意后点「导出」。

## 4. 动手任务（建议按顺序）

### a. 任务 A：质感对比——弄清"全息"到底在变什么

- 步骤：载入任一预设，固定鼠标位置，依次切换五种质感；再换三种纹样、调强度。
- 观察点：
  - 全息：彩虹带随视角流动；
  - 铬面：镜面反射为主，彩虹很弱；
  - 闪粉：密集颗粒闪烁；
  - 亮面 / 哑光：几乎无彩虹，差别在反射的清晰度；
  - 纹样决定彩虹的走向：线性条带沿一个方向，放射爆发从光源向外，箔面碎块是随机斑块。
- 产出：一张五种质感的对比图 + 一句话结论。

### b. 任务 B：揭起手势——理解"拖动方向 + 距离"

- 步骤：平贴状态下朝某个方向拖 → 一直拖过一条图片对角线 → 拖回 → 松手换个方向再试。
- 观察点：
  - 拖动反方向的角被揭开（向左上拖，揭的是右下角）；
  - 距离决定程度，拖过一条图片对角线 = 满幅 0.9；
  - 一次拖动最多做到"完全抚平"或"完全揭开"之一，到端点后保持到松手；
  - 换方向必须松手重新按下。
- 产出：导出「揭起再贴合」GIF。

### c. 任务 C：素材适配——用自己的图做一张成品

- 步骤：准备一张透明底图案 → 上传 → 调模切边 → 导出 2048 PNG 和一段 MP4。
- 观察点：
  - 模切边如何沿图案轮廓向外扩；
  - 图案里的镂空（字母孔、细缝）是否被填成箔面——这由切割容差决定；
  - 导出 PNG 的边缘是否干净、背景是否透明。
- 产出：透明 PNG 与 MP4 各一份。

## 5. 实现原理

### 贴纸 = 一张网格 + 一个着色器

- 几何：`PlaneGeometry(1, 1, 160, 160)`，161×161 个顶点；揭起时由顶点着色器按参数弯曲，法线用有限差分求。
- 材质：three.js `ShaderMaterial`（GLSL3），双面、透明；相机 `PerspectiveCamera(fov 24, z 3.2)`。

### 模切边 = 距离变换

1. 把图案缩放到长边 ≤ 1024，alpha > 127 视为"有墨"。
2. 精确欧氏距离变换（Felzenszwalb 两遍扫描）得到每个像素到最近有墨像素的距离。
3. 切割容差：先膨胀再腐蚀（形态学闭运算，两步都用距离变换实现），把字腔、小缝隙填上——真实刀模也不会切进去。
4. 模切轮廓的 alpha = `clamp(borderPx − 距离 + 0.5)`，天然抗锯齿；轮廓内底色是银箔，再按油墨参数混入图案。
5. 同一距离场再生成一张高度图（贴纸主体为 1，在模切线内侧以圆肩过渡到 0），供浮雕使用。

### 全息箔 = 金属底 + 透明覆膜

- **金属底**：环境贴图反射 × 菲涅尔，反射按油墨颜色着色，所以深色油墨上彩虹依然鲜明。
- **覆膜**：薄膜衍射彩虹。相位 = 视角项 + 纹样相位 + 反射方向扫光 + 刻面偏移 + 卷曲高度 + 色相偏移；颜色取 `0.5 + 0.5·sin(相位 + {0, 2.094, 4.188})`。
- 彩虹不是均匀铺满：用域扭曲的 fbm 生成"流动场"，取出宽幅彩虹带，其余区域只有淡淡的珠光。
- **闪粉**：逐格哈希的微刻面，各自偏转法线取环境反射；另有随视角变化的闪烁项。
- **环境**：程序化影棚——1024×512 等距柱状投影（渐变墙面 + 三个柔光箱），按粗糙度取 mip。
- **浮雕**：油墨覆盖率高度图的梯度扰动法线（cotangent frame），油墨像凸起的印刷。

### 金属 = 拉丝反射

「金属」质感不走「金属底 + 覆膜」那套：没有漫反射，表面颜色全部来自带条纹的反射。每条拉丝把法线向垂直方向倾斜一点，各自采样影棚不同高度的环境，再叠一条随倾斜滑动的高光带；反射色在冷灰金属色和油墨颜色之间混合，所以印刷图案看起来像金属油墨。

### 液体金属 = 水池

把贴纸的模切轮廓当作水池的池壁：池底从进水角（左下）向另一角（右上）缓缓抬升，离池壁越近越高。上传图片时，从模切距离场烘焙出一张「离轮廓深度」贴图（0 = 切线，1 = 最深处，做一次小半径平滑），再按贴纸自己的范围算出池底的最低点和最高点。

水位在一个周期里走两趟。前半段水位上涨：暗池从进水端靠内的小环开始长大，宽的地方先淹，窄的瓶颈、凹进去的湾和孔洞周围后淹，水线靠近轮廓时贴着轮廓走，直到填满整个形状；最后一块干地留在另一端，越缩越小直到消失。后半段池底向另一端倾斜：水退到另一端缩小消失，亮区从进水端长回来。周期首尾都是全亮，两趟交界处全暗，导出的循环动画首尾相接；预览约 11 秒一个周期。

着色：低于水位是近黑的暗池，高于是亮银，水线是一条细暗线，两侧各有一道去饱和的薄膜干涉彩边；亮银和暗池的明暗随池底坡度与贴纸倾斜变化。同样没有漫反射，图案颜色只留一点暗示。

### 整体镭射 / 整体闪粉 = 整张表面换材质

两个滑杆（`fullHolo`、`fullGlitter`）不改变反光方式，只改变表面的颜色，覆盖范围是模切线以内的整张贴纸：

- 覆盖量按原图亮度加权（`smoothstep(0.06, 0.30, 亮度)`），纯黑描边保持黑色；
- **整体镭射**：表面颜色换成薄膜彩虹色（保留原图的明暗结构），彩虹带从「流动带」铺满到整张表面；
- **整体闪粉**：表面颜色换成密集闪粉（每格随机亮度，色相跟随彩虹渐变），闪粉微刻面铺满；
- 两者可叠加；与五种质感正交——质感管「怎么反光」，这两个管「是什么颜色」。

### 揭起 = 折叠线 + 锥形卷曲

- 揭起方向取 8 向之一；折叠线位置 = 贴纸半对角线 − 揭起程度 × 2 × 半对角线。
- 折叠线外侧的顶点按"饱和铰链"旋转：`θ = θmax·(1 − e^(−u/r))`，曲率集中在折线附近，尾段保持平直。
- 半径 r 随到被揭角的横向距离变化（锥形）：对角方向最明显，边方向退化成圆柱。
- 背面：着色器里 `gl_FrontFacing` 为假时走另一套着色——光泽箔衬纸（镜面 + 彩虹）。
- 整体再叠加一点微拱，避免"激光平"。

### 倾斜与导出

- 指针位置 → 目标倾斜角，每帧插值 → 网格旋转。
- **PNG**：画布临时设为 `exportSize²`，正对相机渲染一次，`toBlob`。
- **GIF**：逐帧离线渲染（扫光 40 帧 / 揭起 48 帧，按速度缩放，最少 12 帧，每帧 60 ms），逐帧量化 256 色；透明底用 rgba4444 加透明索引。
- **视频**：`canvas.captureStream(30)` + `MediaRecorder` 实时录制（10 Mbps），优先 MP4，不支持则 WebM。

## 6. 设计工作流（3 步）

1. **定轮廓（素材）**：透明底、主体清晰；想好模切边宽度——细边精致，宽边更有"贴纸感"。
2. **定箔面（质感）**：先选质感（全息 = 彩虹流动，铬面 = 镜面，闪粉 = 颗粒闪烁，亮面 / 哑光 = 几乎无彩虹），再定纹样与强度——纹样决定彩虹往哪走，强度决定它有多抢眼。
3. **定动态与交付**：揭起的方向和程度决定"可撕"感；静态交付用透明 PNG，动态交付用 GIF（透明只有 1 位，边缘会硬）或 MP4（无透明，选白 / 黑底）。

## 7. 常见问题

| 问题 | 原因与处理 |
| --- | --- |
| 上传后边缘有白边或锯齿 | 用透明底的 PNG / SVG；半透明边缘会被模切边盖住。边太细时把模切边调宽一点。 |
| 图案里的镂空被填成箔面 | 这是切割容差在起作用（像真实刀模）。当前界面没有容差滑杆，可在 `settings.ts` 调 `cutTolerance`。 |
| 小图发糊 | 小于 512 px 的图会先做最近邻放大，避免采样把边缘抹糊；想要更细的边缘请给 ≥ 1024 px 的图。 |
| 导出的 PNG 背景不透明 | 预览的透明棋盘格不会进 PNG；确认背景选的是「透明」。 |
| GIF 透明底有杂边 | GIF 只有 1 位透明。要平滑边缘用 PNG，或给 GIF 选白 / 黑底。 |
| MP4 导不出来或格式不对 | 取决于浏览器的 `MediaRecorder`：优先 MP4，不支持时回退 WebM。 |
| 揭起拖不动 / 方向不对 | 拖动反方向的角被揭开；一次拖动只做一个方向；换方向要松手重按。 |
| 触屏不能揭起 | 揭起只绑定了鼠标左键；触屏单指拖动是旋转。 |
| 标签页图标还是旧的 | 浏览器会缓存标签页图标，Ctrl+Shift+R 硬刷新或用无痕窗口。 |
| 本地构建子路径失败 | Git Bash 下 `--base=/HoloSticker/` 会被路径转换改写，前面加 `MSYS_NO_PATHCONV=1`。 |

## 8. 技术附录

### a. 实现形态

- 纯前端 SPA，Vite 静态构建；无后端、无数据库。
- 状态：React `useState`（settings / image / dark 等）；持久化只有主题（`localStorage` 的 `holosticker-theme`）。
- 渲染：WebGL2（three.js `WebGLRenderer`，GLSL3，`alpha` + `antialias` + `preserveDrawingBuffer`，无色调映射）。
- 导出：全部在客户端——`canvas.toBlob`、gifenc（动态 import）、`MediaRecorder`。
- 部署：GitHub Actions → GitHub Pages。

| 依赖 | 版本 | 用途 |
| --- | --- | --- |
| three | ^0.185.1 | WebGL 渲染 |
| react / react-dom | ^19.2.8 | 界面 |
| gifenc | ^1.0.3 | GIF 编码 |
| radix-ui + shadcn | ^1.6.7 / ^4.16.1 | UI 原语 |
| tailwindcss | ^4.3.3 | 样式 |
| lucide-react | ^1.28.0 | 图标 |
| vite / typescript / oxlint | ^8.2.0 / ~6.0.2 / ^1.75.0 | 构建、类型检查、Lint |

### b. 渲染管线

```
文件 / 预设 PNG
 └─ loadImageFile()          SVG → 1536 px 栅格化；位图 → ImageBitmap；< 512 px 最近邻放大到 ≥ 1024
    └─ HoloRenderer.setImage()
       └─ render(settings)   每帧调用；导出时由 exportPNG / exportGIF / exportVideo 驱动
          ├─ updateMaps()    缓存键：border | cutTolerance | ink | layersOn | layerMaterials | 尺寸
          │   ├─ 缩放 ≤ 1024 → alpha > 127 二值化
          │   ├─ EDT →（可选）闭运算 → 距离场
          │   ├─ 模切 alpha + 银箔底 + 油墨混合 → uMap
          │   ├─ 高度图 → uHeight
          │   └─ 三层贴图（底纸 / 空白箔 / 图案）→ 各层自己的 uMap
          ├─ updateGeometry()  缓存键：peelAmount | peelDirection | curl | 宽高比
          │   └─ 折叠线 + 锥形卷曲 + 微拱 → 写入 uniform（顶点着色器里弯曲）
          └─ renderInternal()
              ├─ 写入 uniform（质感 / 彩虹 / 纹样 / 油墨 / 浮雕 / 光源）
              ├─ 层抬升、倾斜插值、投影
              └─ WebGL：VERT（法线抬升、AO）→ FRAG（背面 / 正面两条路径）
```

`updateMaps` 与 `updateGeometry` 都有缓存键，参数没变就不重算——拖动倾斜时只走最后一步。

### c. 参数与 uniform

`StickerSettings`（`src/lib/settings.ts`）：

| 参数 | 默认 | 范围 | 作用 | 落到哪里 |
| --- | --- | --- | --- | --- |
| `finish` | holo | holo / glitter / gloss / matte / chrome | 质感预设（金属度、粗糙度） | `uMetal`、`uRough` |
| `size` | 0.74 | 0.3–1 | 贴纸在画布中的大小 | 网格缩放 = size × 1.15 |
| `border` | 0.019 | 0–0.08 | 模切边宽度（uv 单位） | 贴图生成 |
| `cutTolerance` | 0.03 | 0–0.12 | 切割容差（闭运算） | 贴图生成 |
| `overlay` | none | none / triangles / squares / stripes | 刻面叠加 | `uOverlay` 0–3 |
| `ink` | 1 | 0–2 | 油墨可见度（< 1 淡入箔面，> 1 加深） | `uInk` + 贴图混合 |
| `relief` | 0.22 | 0–1 | 印刷浮雕 | `uRelief` |
| `layersOn` | true | 布尔 | 三层结构（爆炸图） | 三层网格 |
| `layerDepth` | 0.002 | 0–0.3 | 层间距 | `uLift` |
| `layerMaterials` | gloss / auto / matte | auto / gloss / glitter / chrome / matte / prism / satin | 每层材质 | 各层 uniform 覆盖 |
| `holoIntensity` | 0.6 | 0–1 | 彩虹强度 | `uHolo` |
| `bands` | 9 | 1–20 | 彩虹带频率 | `uBands` |
| `hueShift` | 0 | 0–1 | 色相偏移 | `uHue` |
| `grain` | 0 | 0–1 | 闪粉颗粒 | `uGrain` |
| `fullHolo` | 0 | 0–1 | 整体镭射：表面颜色换成彩虹薄膜色 | `uFullHolo` |
| `fullGlitter` | 0 | 0–1 | 整体闪粉：表面颜色换成密集闪粉 | `uFullGlitter` |
| `pattern` | linear | linear / radial / patches | 纹样 | `uPattern` 0–2 |
| `peelDirection` | top-right | 8 个方向 | 揭起方向 | 几何（`peelAngles`） |
| `peelAmount` | 0 | 0–1 | 揭起程度 | 几何 + `uPeelOn` |
| `curl` | 0.09 | 0.02–0.25 | 卷曲半径 | 几何 |
| `shadow` | 0 | 0–1 | 投影强度 | 投影材质透明度 |
| `light` | (0.65, 0.7) | uv 坐标 | 光源位置 | `uLight` |
| `background` | transparent | transparent / white / black | 预览背景 | 仅预览 |
| `exportSize` | 2048 | 1024 / 2048 / 4096 | 导出尺寸 | 画布尺寸 |

当前界面暴露的是：`finish`、`size`、`border`、`pattern`、`holoIntensity`、`fullHolo`、`fullGlitter`、`background`、`exportSize`（以及手势改的 `peelDirection` / `peelAmount` / `size`）。其余参数仍在 `StickerSettings` 里并被渲染器读取，但没有对应控件。

质感预设的金属度 / 粗糙度：

| 质感 | metal | rough |
| --- | --- | --- |
| holo | 0.6 | 0.18 |
| glitter | 0.65 | 0.3 |
| gloss | 0.3 | 0.06 |
| matte | 0.05 | 0.8 |
| chrome | 1.0 | 0.045 |
| metal | 1.0 | 0.22 |
| liquid | 1.0 | 0.04 |

「金属」另带拉丝条纹、冷灰反射色与油墨着色比例（见 `FINISH_PARAMS`），「液体金属」另带水池表面与镀铬反射；两者都不走其他质感共用的着色路径。

着色器 uniform（40 个）：

| uniform | 类型 | 含义 |
| --- | --- | --- |
| `uMap` | sampler2D | 颜色贴图，alpha = 模切形状 |
| `uEnv` | sampler2D | 等距柱状影棚环境 |
| `uCamPos` | vec3 | 相机位置 |
| `uMaxMip` | float | 环境贴图最大 mip（= 8） |
| `uMetal` / `uRough` | float | 金属度 / 粗糙度 |
| `uEnvIntensity` | float | 环境反射强度 |
| `uHolo` | float | 彩虹强度 |
| `uBands` | float | 彩虹带频率 |
| `uHue` | float | 色相偏移 |
| `uGrain` | float | 闪粉颗粒 |
| `uPattern` | float | 纹样（0 / 1 / 2） |
| `uOverlay` | float | 刻面叠加（0–3） |
| `uInk` | float | 油墨可见度 |
| `uSeed` | float | 每层的纹理随机种子 |
| `uHeight` | sampler2D | 油墨覆盖率高度图（带 mip） |
| `uRelief` | float | 浮雕强度 |
| `uBackStyle` | float | 背面样式（0 = 箔衬纸，1 = 该层自己的贴图） |
| `uLift` | float | 沿法线的层抬升 |
| `uPeelOn` | float | 揭起着色开关（随揭起程度渐入） |
| `uLight` | vec2 | 光源位置 |
| `uCurlH` | float | 卷曲高度归一化（AO 用） |
| `uAspect` | vec2 | 贴纸宽高比适配（sx, sy） |
| `uPeelDir` | vec2 | 揭起行进方向 |
| `uFoldC` | float | 折叠线位置 |
| `uPeelR` | float | 卷曲半径 |
| `uPeelCone` | float | 锥形程度（边 0 / 对角 1） |
| `uPeelQc` | float | 被揭角在垂直轴上的偏移 |
| `uPeelMaxTheta` | float | 最大翻折角 |
| `uPeelActive` | float | 是否有揭起（0 / 1） |
| `uFullHolo` | float | 整体镭射覆盖量 |
| `uFullGlitter` | float | 整体闪粉覆盖量 |
| `uBrushed` | float | 拉丝金属条纹强度 |
| `uTint` | vec3 | 金属反射色 |
| `uInkTint` | float | 反射取油墨颜色的比例 |
| `uLiquid` | float | 液体金属强度 |
| `uPhase` | float | 液体流动相位（弧度） |
| `uBasin` | sampler2D | 离模切轮廓的深度（0 = 切线，1 = 最深处） |
| `uBasinAxis` | vec2 | 贴纸沿对角线的中心与半程倒数（液体金属） |
| `uBasinRange` | vec4 | 两个半周期里池底的最低 / 最高点（液体金属） |

导出规格：

| 格式 | 尺寸 | 帧数 / 时长 | 备注 |
| --- | --- | --- | --- |
| PNG | 1024 / 2048 / 4096 | 1 帧 | 透明底 |
| GIF | ≤ 800 | 扫光 40 帧、揭起 48 帧（按速度缩放，最少 12 帧），60 ms / 帧 | 256 色；透明为 1 位 |
| 视频 | ≤ 1024 | 扫光 2.4 s、揭起 2.88 s（除以速度） | 30 fps、10 Mbps；MP4 优先，回退 WebM；无透明 |

### d. 素材规范与适配方法

| 项目 | 规范 |
| --- | --- |
| 格式 | SVG、PNG、JPG、WebP（按 MIME 或 `.svg` 后缀判断） |
| 透明通道 | 模切轮廓来自 alpha > 127 的区域，**请给透明底**；半透明边缘会被模切边盖住 |
| 尺寸 | SVG 按长边 1536 px 栅格化；位图原样读入，贴图阶段缩到长边 ≤ 1024；小于 512 px 的图先最近邻放大到 ≥ 1024 |
| 比例 | 任意；网格按原图宽高比适配 |
| 颜色 | 按 sRGB 读入，着色器内转线性空间计算 |
| 模切边 | `border` 越大轮廓外扩越多；细碎图形建议调小 |
| 镂空 | 字腔、细缝小于切割容差时会被填成箔面 |

新增一个内置预设：

1. 把 PNG 放进 `public/presets/`；
2. 在 `src/components/Sidebar.tsx` 的 `imagePresets` 里加一条 `{ id, name, file }`，缩略图取景不理想时再加 `thumbClass`（如 `object-[50%_30%]`）。

## 9. 后续规划

以下是建议清单，不是承诺：

- **高级面板**：把已在 `StickerSettings` 里但没有控件的参数（油墨、浮雕、切割容差、刻面叠加、层材质、卷曲半径、投影、光源）做成可折叠的「高级」区。
- **导出能力**：透明视频（WebCodecs）、更高分辨率的 GIF、APNG、批量导出。
- **预设保存**：把当前参数存成 JSON，或一键复用。
- **性能**：把距离变换和贴图生成放进 Web Worker；大图分块处理。
- **触屏**：单指揭起的独立手势。
- **分享**：导出后一键复制 / 生成预览卡片。
