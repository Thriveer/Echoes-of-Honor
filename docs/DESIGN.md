# DESIGN.md — 荣誉银河（Apple-inspired）

> 灵感来自 [awesome-design-md · apple](https://github.com/VoltAgent/awesome-design-md/tree/main/design-md/apple)。本文件是**本项目落地版**，所有 token 已在 [tailwind.config.ts](../tailwind.config.ts) 与 [app/globals.css](../app/globals.css) 中声明，UI 组件请消费这些变量而非硬编码。

## 1. 设计基调

- **premium / cinematic / quiet**：大量负空间、单一视觉焦点、低饱和度。
- **material**：多层玻璃质感（backdrop-blur + 内描边 + 柔和多层阴影）。
- **monochrome-first**：以近纯黑为底，单一冷蓝发光色作为强调。
- **motion**：幅度小、曲线柔和，**绝不喧宾夺主**。

## 2. 颜色

- **背景**：`#05060b`（深接近纯黑）叠加两个径向渐变点缀。
- **表面/卡片**：`hsl(228 35% 8%)` + `rgba(255,255,255,0.04)` 高光描边。
- **文本**：主体 `hsl(220 20% 97%)`，次级 `hsl(220 10% 65%)`。
- **强调 / 环 / 焦点**：`hsl(224 85% 72%)`（冷蓝）。
- **银河色卡**（HEX）：

  | 名称              | 值        | 用法       |
  | ----------------- | --------- | ---------- |
  | `galaxy.deep`     | `#05060b` | 主背景     |
  | `galaxy.nebula`   | `#7aa2ff` | 星座/高光  |
  | `galaxy.aurora`   | `#9d7dff` | 粒子次色   |
  | `galaxy.plasma`   | `#5ad1ff` | 数据点高亮 |
  | `galaxy.stardust` | `#f5f7ff` | 行星亮面   |

- **语义色**（shadcn 变量）：`--primary`、`--secondary`、`--destructive`、`--muted`、`--accent` 保持中性，避免喧宾夺主。

## 3. 字体

- **主字**：`-apple-system, "SF Pro Display", "SF Pro Text", "PingFang SC", "Helvetica Neue"`。
- **层级**：
  - H1 `text-[56px] font-semibold tracking-tight leading-[1.08]`
  - H2 `text-[32px] font-semibold tracking-tight`
  - Body `text-[15px] leading-[1.65]`
  - Micro `text-[12px] uppercase tracking-[0.14em] text-muted-foreground`
- 正文避免过长；段落宽度 `max-w-[68ch]`。

## 4. 形状 / 圆角 / 间距

- 圆角基准 `--radius: 0.9rem`；卡片默认 `rounded-2xl`。
- 触控基线 1920×1080 下命中区 ≥ 48×48px。
- 内距：页面 `p-8`，卡片 `p-6`，密集区 `p-4`。

## 5. 阴影 / 质感

- `shadow-glass`：内描边 + 深色落地阴影（默认卡片）。
- `shadow-glow`：环境泛光，用于激活态与 CTA hover。
- `.glass` / `.glass-strong`：预封装 backdrop-blur + 描边 + 阴影，见 [app/globals.css](../app/globals.css)。

## 6. 动效

- 主缓动 `cubic-bezier(0.22, 1, 0.36, 1)`（Tailwind 中名为 `ease-apple`）。
- 常用时长：micro `150ms`、state `240ms`、scene `500–800ms`。
- 统一原则：**不弹跳、不过冲**；单步位移 ≤ 8px。
- 3D 场景由 `@react-spring/three` 与 `@react-three/postprocessing` 提供；UI 层使用 Framer Motion。

## 7. 组件约束

- 所有弹窗统一走 [components/gallery/detail-modal.tsx](../components/gallery/detail-modal.tsx)（shadcn `Dialog` 封装）——**图 + 标题 + Markdown 正文**。
- 按钮层级：`default` 明亮主按钮、`secondary` 中性、`ghost` 低调、`outline` 边线；永远不要给 `destructive` 做发光。
- 表格：深色底、偶行 hover `bg-white/5`、头部全大写 + letter-spacing。

## 8. 可访问性

- 允许 `prefers-reduced-motion`：静止态、无 `animate-drift`、3D 场景降级至 CSS 版。
- 颜色对比度目标 AA（正文对背景 ≥ 4.5:1）。
- 焦点环：`ring-2 ring-ring`。

## 9. 图像 / 3D 资源

- 行星/星空贴图来自 [Solar System Scope](https://www.solarsystemscope.com/textures/)（**CC BY 4.0**），统一放置于 `public/textures/`，版权见 `public/textures/CREDITS.md`。
- HDRI 可选 [Poly Haven](https://polyhaven.com/hdris)（CC0）。
- 人物头像若缺省，使用 `<Avatar />` 首字母降级方案。
