# Echoes of Honor

Echoes of Honor 是一套面向企业前台、展厅、大堂和年度表彰活动的沉浸式荣誉展示系统。它把企业视频、奖项、团队与个人荣誉转化为适合 16:9 触摸大屏展示的互动体验，并提供配套后台用于内容上传、审核和维护。

## 功能特性

- **品牌光影**：展示企业宣传片、年度回顾、纪念视频等内容。
- **荣誉银河**：以银河星图形式呈现主荣誉、子荣誉和个人荣誉。
- **荣誉回响**：展示企业奖项、证书、奖杯图片、名称和说明。
- **后台控制台**：支持上传视频、荣誉、奖项和人员资料。
- **审核机制**：内容提交后进入审核流程，通过后再展示到前端。
- **Excel 导入**：支持奖项内容批量导入，适合历史资料迁移。
- **本地数据层**：使用 Prisma 和 SQLite，便于本地部署和快速演示。

## 技术栈

- Next.js 15
- React 19
- TypeScript
- Prisma + SQLite
- NextAuth
- Three.js / React Three Fiber
- Tailwind CSS

## 本地运行

安装依赖：

```bash
corepack pnpm install
```

创建环境变量文件：

```bash
cp .env.example .env
```

初始化数据库：

```bash
corepack pnpm db:deploy
corepack pnpm db:seed
```

启动开发服务：

```bash
corepack pnpm dev
```

默认访问地址：

```text
http://localhost:3000
```

## 后台入口

后台入口位于：

```text
/admin
```

种子账号仅用于本地开发和演示。部署到公开环境前，请务必修改密码、`AUTH_SECRET` 和其他环境变量。

## 常用脚本

```bash
corepack pnpm dev
corepack pnpm build
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm db:migrate
corepack pnpm db:seed
```

## 项目说明

- 上传文件默认保存在 `public/uploads`，该目录不会提交到 git。
- 本地 SQLite 数据库不会提交到 git。
- `.env` 文件包含私密配置，不应公开；请使用 `.env.example` 作为模板。
- 项目适合用于企业荣誉墙、展厅大屏、年会表彰、文化展示和客户参观场景。

## 开源协议

MIT
