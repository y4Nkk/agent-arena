# 千面面试官 -- AI 面试宇宙

**Myriad Interviewer: AI Interview Arena**

> 用 AI 复现完整面试流程，让求职者零成本、零风险反复练习。

一个纯前端 3D 沉浸式面试模拟器，内置 9 家虚拟公司、9 位风格迥异的 AI 面试官。用户在 3D 会场中点击面试官工位即可开启对话，实时获得结构化评分与反馈。

本项目为**智联招聘 AI 大赛**参赛作品。

---

## 功能亮点

- **3D 沉浸式会场** -- 基于 Three.js 构建的圆形会场，9 个工位各含会议桌、显示器、3D 人偶、座椅及桌面摆件，暖色灯光与粒子效果营造真实面试氛围。
- **9 种面试场景** -- 涵盖 HR 初筛、技术基础、行为面试（STAR）、系统设计、项目深挖、跨部门协作、压力挑战、管理潜质、终面决策，覆盖求职全流程。
- **多轮 AI 对话** -- 完整上下文传递，AI 根据你的回答持续追问，每次回复附带 0-10 分评分。
- **智能离线模式** -- 未配置 API Key 时自动启用关键词评分 + 反馈模板池，无需联网即可体验。
- **多 LLM 供应商** -- 支持 DeepSeek、ModelScope（魔搭）、Hugging Face，通过应用内设置面板一键切换。
- **面试计时器** -- 实时显示面试用时（MM:SS），点击重新开始即重置。
- **音效反馈** -- Web Audio API 生成的发送/接收提示音，可在设置中关闭。
- **状态持久化** -- 所有对话记录保存在 localStorage，刷新页面不丢失。

---

## 技术栈

| 层级 | 技术 | 版本 |
|------|------|------|
| 前端框架 | React | 19.2.6 |
| 构建工具 | Vite | 8.0.13 |
| 3D 引擎 | Three.js + @react-three/fiber + drei | 0.184.0 / 9.6.1 / 10.7.7 |
| 后处理 | @react-three/postprocessing | 3.0.4 |
| 样式 | Tailwind CSS | 4.3.0 |
| 状态管理 | React Hooks | 内置 |
| 持久化 | localStorage | 浏览器原生 |
| AI 接口 | OpenAI 兼容协议 (原生 fetch) | -- |
| 音效 | Web Audio API | 浏览器原生 |

运行时依赖仅 7 个（react、react-dom、three、@react-three/fiber、@react-three/drei、@react-three/postprocessing）。

---

## 快速开始

### 1. 克隆项目

```bash
git clone <repository-url>
cd ai-interview-arena
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量（可选）

在项目根目录创建 `.env` 文件，或启动后通过应用内**设置面板**配置：

```env
VITE_API_BASE_URL=https://api.deepseek.com/v1/chat/completions
VITE_API_KEY=sk-your-actual-api-key-here
VITE_MODEL_NAME=deepseek-chat
```

> **提示：** 不配置 API Key 时，应用会自动使用离线模拟模式，无需联网即可体验。

### 4. 启动开发服务器

```bash
npm run dev
```

浏览器打开 `http://localhost:3000` 即可体验。

### 5. 构建生产版本

```bash
npm run build
npm run preview    # 本地预览构建产物
```

构建产物位于 `dist/` 目录，可部署到 Vercel、Netlify、GitHub Pages 等任意静态托管服务。

---

## 使用说明

1. 进入 3D 会场后，可以看到 9 个面试官工位呈环形排列。
2. **点击任意工位**，摄像机平滑聚焦到该面试官，右侧弹出聊天面板。
3. 面试官会先发送一段开场白，并提供 4 个**快捷回复**按钮作为参考。
4. 在输入框中回复面试官的问题，按 Enter 或点击发送。
5. AI 返回评价与 0-10 分评分，进度条实时更新。
6. 点击**重新开始**按钮可重置当前面试官的对话。
7. 点击右上角**设置**图标可切换 LLM 供应商、更换模型、测试连接或开关音效。

---

## 9 位面试官一览

| # | 公司 | 面试官 | 面试类型 | 考察重点 |
|---|------|--------|----------|----------|
| 1 | 星准科技 | 林岚 | HR 初筛 | 求职动机、沟通表达、人岗匹配 |
| 2 | 云栈智能 | 周屿 | 技术基础 | 技术栈、调试能力、工程素养 |
| 3 | 衡石数据 | 顾言 | 行为面试（STAR） | 结构化表达、抗压能力、团队协作 |
| 4 | 北辰平台 | 沈拓 | 系统设计 | 架构思维、容量规划、技术权衡 |
| 5 | 曜石产品 | 程睿 | 项目深挖 | 主人翁意识、结果导向、决策能力 |
| 6 | 同舟协作 | 唐宁 | 跨部门协作 | 沟通协调、冲突处理、目标对齐 |
| 7 | 极限交付 | 韩策 | 压力挑战 | 优先级判断、情绪管理、风险评估 |
| 8 | 远见组织 | 许衡 | 管理潜质 | 领导力、授权能力、目标拆解 |
| 9 | 启程未来 | 苏澄 | 终面决策 | 价值主张、长期规划、文化契合 |

---

## 项目结构

```
ai-interview-arena/
├── index.html                        # 入口 HTML
├── package.json                      # 依赖与脚本
├── vite.config.js                    # Vite 配置（React + Tailwind 插件）
├── .env.example                      # 环境变量模板
├── public/
│   └── avatars/                      # 9 个面试官头像 SVG
├── docs/
│   └── 项目说明文档.md                # 大赛提交文档
├── src/
│   ├── main.jsx                      # React 入口
│   ├── App.jsx                       # 根组件 -- 全局状态管理中心
│   ├── config.json                   # 9 位面试官完整配置
│   ├── components/
│   │   ├── ChatWindow.jsx            # 2D 聊天浮层面板
│   │   ├── SettingsPanel.jsx         # API 配置弹窗
│   │   ├── StyleSelector.jsx         # 风格选择侧边栏
│   │   └── ProgressBar.jsx           # 评分进度条
│   ├── scene/
│   │   ├── VenueScene.jsx            # 3D 场景根组件
│   │   ├── InterviewerPod.jsx        # 工位：桌椅、人偶、显示器、摆件
│   │   ├── VenueEnvironment.jsx      # 环境：墙壁、灯光、树木、粒子
│   │   ├── CameraRig.jsx             # 摄像机平滑切换与呼吸动画
│   │   └── InlineChatPanel.jsx       # 3D 嵌入式聊天面板
│   ├── hooks/
│   │   └── useInterviewTimer.js      # 面试计时器
│   └── utils/
│       ├── api.js                    # LLM API 客户端（3 个供应商）
│       ├── mock.js                   # 离线模拟回复引擎
│       └── sounds.js                 # Web Audio 音效
└── dist/                             # 构建产物
```

---

## 离线模拟模式

未配置 API Key 时，应用自动启用离线模式：

- 模拟 800-2000ms 回复延迟
- 根据回答长度评分（短/中/长 -> 5/6/7/8 分）
- 命中关键词（项目、结果、指标、优化、复盘、协作、性能、方案）额外 +1 分
- 根据分数等级从高/中/低反馈池中选取评价与追问

---

## 许可证

MIT
