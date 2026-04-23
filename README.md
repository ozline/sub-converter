# Sub-Converter

一个自托管的代理节点订阅管理系统，支持多种协议和订阅格式转换。

> **本项目代码完全由 AI（Claude Sonnet 4.6）生成。**

---

## 功能特性

- **节点管理** — 添加、编辑、启用/禁用代理节点，支持标签分组
- **用户管理** — 创建订阅用户，按标签过滤节点，生成独立订阅链接
- **订阅转换** — 对接外部 subconverter 服务，将节点转换为 Clash、sing-box、Surge 等格式
- **订阅导出** — 一键复制订阅链接，支持二维码扫码导入

### 支持的代理协议

| 协议 | 说明 |
|------|------|
| Shadowsocks | 支持 aes-128/256-gcm、chacha20、2022 系列加密 |
| VMess | 支持 TCP/WebSocket/gRPC/H2，可选 TLS |
| VLESS | 支持 TCP/WebSocket/gRPC，支持 Reality、xtls-rprx-vision |
| Trojan | 支持 TCP/WebSocket/gRPC，SNI 配置 |
| Hysteria2 | 支持 salamander 混淆 |

### 支持的订阅输出格式

通过对接 [subconverter](https://github.com/tindy2013/subconverter) 服务支持：

- Clash / Mihomo
- sing-box
- V2Ray
- Surge
- Quantumult X
- Loon
- Shadowrocket
- 原始 Base64 URI（无需外部服务）

---

## 技术栈

- **框架**: [Next.js 16](https://nextjs.org) (App Router) + React 19
- **API**: [tRPC v11](https://trpc.io) + TanStack Query
- **数据库**: SQLite (本地) / Cloudflare D1 (生产) via [Drizzle ORM](https://orm.drizzle.team)
- **UI**: [shadcn/ui](https://ui.shadcn.com) + [Tailwind CSS v4](https://tailwindcss.com)
- **表单**: React Hook Form + Zod
- **包管理**: pnpm

---

## 快速开始

### 环境要求

- Node.js >= 20
- pnpm >= 9
- macOS / Linux（better-sqlite3 需要本地编译）

### 安装

```bash
# 克隆项目
git clone <repo-url>
cd sub-converter

# 安装依赖
pnpm install

# 初始化数据库（生成迁移文件并执行）
pnpm run setup

# 启动开发服务器
pnpm run dev
```

访问 [http://localhost:3000](http://localhost:3000)

### 常用命令

```bash
pnpm run dev          # 启动开发服务器
pnpm run build        # 构建生产版本
pnpm run start        # 启动生产服务器
pnpm run db:generate  # 生成数据库迁移文件
pnpm run db:migrate   # 执行数据库迁移
pnpm run db:studio    # 打开 Drizzle Studio（可视化数据库管理）
```

---

## Cloudflare Workers 部署

本项目支持部署到 Cloudflare Workers，使用 [OpenNextJS Cloudflare](https://opennext.js.org/cloudflare) 适配器和 Cloudflare D1 作为生产数据库。

### 架构说明

项目采用双数据库架构，运行时自动检测环境：

- **本地开发**: 使用 better-sqlite3 驱动的 SQLite 文件数据库
- **Cloudflare Workers**: 使用 Cloudflare D1 边缘数据库

两种后端共用相同的 Drizzle ORM Schema 和迁移文件，业务逻辑无需修改。

### 前置条件

- [Cloudflare 账号](https://dash.cloudflare.com)
- 已安装 [Wrangler CLI](https://developers.cloudflare.com/workers/wrangler/)（项目依赖中已包含）
- 已登录 Wrangler: `npx wrangler login`

### 部署步骤

#### 1. 创建 D1 数据库

```bash
npx wrangler d1 create sub-converter
```

记录输出中的 `database_id`。

#### 2. 配置 wrangler.jsonc

编辑 `wrangler.jsonc`，将 `database_id` 填入：

```jsonc
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "sub-converter",
    "database_id": "<你的 database_id>"
  }
]
```

#### 3. 执行远程数据库迁移

```bash
pnpm run db:migrate:d1:remote
```

#### 4. 构建并部署

```bash
# 构建 Worker
pnpm run cf:build

# 本地预览（可选）
pnpm run cf:preview

# 部署到 Cloudflare Workers
pnpm run cf:deploy
```

### 部署相关命令

```bash
pnpm run cf:build              # 构建 OpenNext Worker 输出
pnpm run cf:preview            # 本地预览 Worker
pnpm run cf:deploy             # 部署到 Cloudflare Workers
pnpm run db:migrate:d1:local   # 迁移本地 D1 数据库
pnpm run db:migrate:d1:remote  # 迁移远程 D1 数据库
```

---

## 使用指南

### 1. 添加节点

进入「节点管理」页面，点击「添加节点」，填写协议类型、服务器地址、端口及对应凭证信息。

通过**标签**对节点分组（如 `hk`、`jp`、`premium`），便于按组分配给不同用户。

### 2. 配置转换器（可选）

进入「转换器」页面，填写 subconverter 服务地址（如 `https://sub.example.com`），选择目标格式和转换选项。

不配置转换器时，订阅将返回 Base64 编码的原始 URI，兼容大多数客户端。

### 3. 创建用户

进入「用户管理」页面，创建用户并配置：

- **标签过滤**: 留空则订阅所有启用节点；填写标签后，只有包含对应标签的节点才会出现在该用户的订阅中
- **转换器**: 选择使用哪个转换器，或不使用（返回原始格式）

### 4. 获取订阅链接

进入「订阅导出」页面，或在「用户管理」中点击复制图标，获取订阅链接：

```
http://your-domain/api/sub/{用户Token}
```

将此链接填入 Clash、Shadowrocket 等客户端的订阅地址栏即可。

---

## 项目结构

```
sub-converter/
├── app/
│   ├── (main)/              # 主界面（带侧边栏）
│   │   ├── dashboard/       # 概览页
│   │   ├── nodes/           # 节点管理
│   │   ├── users/           # 用户管理
│   │   ├── subconverters/   # 转换器配置
│   │   └── export/          # 订阅导出
│   └── api/
│       ├── trpc/[trpc]/     # tRPC 接口
│       └── sub/[token]/     # 订阅接口（公开）
├── server/
│   ├── api/
│   │   ├── routers/         # tRPC 路由（nodes/users/subconverters/export）
│   │   ├── root.ts          # 根路由
│   │   └── trpc.ts          # tRPC 初始化
│   └── db/
│       ├── schema.ts        # 数据库 Schema
│       ├── index.ts         # 数据库连接
│       └── migrate.ts       # 迁移脚本
├── components/
│   ├── ui/                  # shadcn/ui 组件
│   ├── sidebar.tsx          # 侧边栏导航
│   ├── tag-input.tsx        # 标签输入组件
│   └── providers.tsx        # tRPC / React Query Provider
├── data/                    # SQLite 数据库文件（被 .gitignore 忽略）
├── drizzle/                 # 数据库迁移文件
├── wrangler.jsonc           # Cloudflare Worker 配置
├── open-next.config.ts      # OpenNextJS Cloudflare 适配器配置
└── cloudflare-env.d.ts      # Cloudflare D1 类型声明
```

---

## 数据安全说明

- 节点凭证（密码、UUID 等）以明文 JSON 存储在数据库中（本地 SQLite 或 Cloudflare D1），请确保服务器访问安全
- 订阅 Token 为随机 16 字节十六进制字符串，可随时在用户管理中重新生成
- 建议在反向代理层（如 Nginx）添加访问控制，避免管理界面暴露在公网

---

## License

MIT

---

> 本项目由 [Claude](https://www.anthropic.com/claude) 完全生成，包括所有代码、配置与文档。
