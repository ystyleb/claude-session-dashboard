# Session Dashboard 设计文档

## 概述

Claude Code 会话历史可视化面板，本地 Web 应用，用于浏览和分析 Claude Code 的使用数据。

## 技术决策

- **架构**：Server Components 直读文件系统
- **框架**：Next.js 15 (App Router) + React
- **样式**：Tailwind CSS + shadcn/ui
- **图表**：Recharts
- **数据**：直接读取 `~/.claude/` 下的 JSONL/JSON 文件，无数据库

## 页面结构

| 路由 | 页面 | 核心功能 |
|------|------|---------|
| `/` | 概览仪表板 | 今日/本周/本月统计卡片、每日活动趋势图、最近会话列表 |
| `/sessions` | 会话列表 | 按时间倒序、显示项目/消息数/时长、支持筛选 |
| `/sessions/[id]` | 会话详情 | 对话流展示、工具调用折叠、元数据侧栏 |
| `/projects` | 项目统计 | 按项目聚合排行、会话数/消息数/最近活跃 |

## 数据源

| 页面 | 数据源 | 解析策略 |
|------|--------|---------|
| 概览趋势图 | `~/.claude/stats-cache.json` | 直接读 JSON |
| 会话列表 | `~/.claude/projects/*/` 目录扫描 | 懒解析：只读首尾行 |
| 会话详情 | 单个 `<sessionId>.jsonl` | 按需完整解析 |
| 项目统计 | `~/.claude/projects/` 目录结构 | 目录扫描 + 聚合 |

## 数据层模块

```
lib/data/
  stats.ts        读取 stats-cache.json
  sessions.ts     扫描/解析会话 JSONL
  projects.ts     扫描项目目录、聚合统计
  parser.ts       JSONL 通用解析工具
```

## UI 结构

- 暗色主题
- 左侧导航栏（Overview / Sessions / Projects）
- 数据密度高的布局

### 组件

```
components/
  layout/
    sidebar.tsx          左侧导航
    header.tsx           顶部标题栏
  dashboard/
    stat-card.tsx        数字统计卡片
    activity-chart.tsx   每日活动趋势图
    recent-sessions.tsx  最近会话列表
  sessions/
    session-list.tsx     会话表格（含筛选）
    session-detail.tsx   对话流展示
    message-bubble.tsx   消息气泡
    tool-call-block.tsx  工具调用折叠块
  projects/
    project-card.tsx     项目统计卡片
    project-table.tsx    项目列表表格
```

## 未来扩展

- 终端 TUI 版本
- 静态 HTML 报告导出
