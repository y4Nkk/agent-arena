# 千面 Agent 面试馆

**Myriad Agent Interview Hall**

> 由 Agents 驱动的 AI 模拟面试场馆 —— 让求职者零成本、零风险反复练习。

一个纯前端 3D 沉浸式面试模拟器，9 位风格迥异的 AI Agent 在 3D 会场中担任面试官，覆盖从 HR 初筛到终面录用的全链路场景。用户点击 Agent 工位即可开启对话，实时获得结构化评分与反馈，并可自定义专属 Agent、沉淀跨 Agent 记忆链与面试轨迹。

本项目为**智联招聘 AI 大赛**参赛作品。

---

## 功能亮点

- **3D 沉浸式会场** -- 基于 Three.js 构建的圆形会场,9 个工位各含会议桌、显示器、3D 人偶、座椅及桌面摆件,暖色灯光与粒子效果营造真实面试氛围。
- **9 大 Agent 面试场景** -- 涵盖 HR 初筛、技术基础、行为面试(STAR)、系统设计、项目深挖、跨部门协作、压力挑战、管理潜质、终面决策,覆盖求职全流程。
- **Agents 驱动架构** -- 每位 Agent 携带 `agentRole`(角色定位)与 `agentCapabilities`(能力数组)字段,systemPrompt 注入 Agent 定位,为后续 Agent 化协作预留接口。
- **自定义 Agent** -- 通过 Agent 管理面板创建、编辑、删除自定义 Agent,字段与内置 Agent 完全一致,自动派生 title、3D 形象 fallback 到中性默认,环形布局自适应排布。
- **跨 Agent 记忆链** -- 自动汇总前序 Agent 的反馈记忆与共性薄弱项,注入当前 Agent 的 systemPrompt,形成跨场景练习的连续性认知。
- **知识库** -- 用户可沉淀个人简历与领域知识,供所有 Agent 在面试中参考。
- **面试轨迹** -- 记录各 Agent 平均分、对话轮次、面试次数,可视化练习进度。
- **多轮 AI 对话** -- 完整上下文传递,AI 根据回答持续追问,每次回复附带 0-10 分评分。
- **智能离线模式** -- 未配置 API Key 时自动启用关键词评分 + 反馈模板池,无需联网即可体验。
- **多 LLM 供应商** -- 支持 DeepSeek、ModelScope(魔搭)、Hugging Face,通过应用内设置面板一键切换。
- **状态持久化** -- 所有对话记录、自定义 Agent、记忆链、知识库存于 localStorage,刷新页面不丢失。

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
| 测试 | Vitest | -- |

运行时依赖仅 7 个(react、react-dom、three、@react-three/fiber、@react-three/drei、@react-three/postprocessing)。

---

## 快速开始

### 1. 克隆项目

```bash
git clone <repository-url>
cd agent-arena
```

### 2. 安装依赖

```bash
npm install
```

### 3. 配置环境变量(可选)

在项目根目录创建 `.env` 文件,或启动后通过应用内**设置面板**配置:

```env
VITE_API_BASE_URL=https://api.deepseek.com/v1/chat/completions
VITE_API_KEY=sk-your-actual-api-key-here
VITE_MODEL_NAME=deepseek-chat
```

> **提示:** 不配置 API Key 时,应用会自动使用离线模拟模式,无需联网即可体验。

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

构建产物位于 `dist/` 目录,可部署到 Vercel、Netlify、GitHub Pages 等任意静态托管服务。

### 6. 运行测试

```bash
npx vitest run
```

---

## 使用说明

1. 进入 3D 会场后,可以看到 9 个 Agent 工位呈环形排列。
2. **点击任意工位**,摄像机平滑聚焦到该 Agent,右侧弹出聊天面板。
3. Agent 会先发送一段开场白,并提供 4 个**快捷回复**按钮作为参考。
4. 在输入框中回复 Agent 的问题,按 Enter 或点击发送。
5. AI 返回评价与 0-10 分评分,进度条实时更新。
6. 点击**重新开始**按钮可重置当前 Agent 的对话。
7. 主界面底部 5 个按钮分别进入:**我的简历 / 记忆链 / 面试轨迹 / 设置 / Agent 管理**。
8. **Agent 管理**面板可创建自定义 Agent,自定义 Agent 会同步出现在 3D 会场中。

---

## 9 位 Agent 一览

| # | 公司 | Agent | 面试类型 | 考察重点 |
|---|------|-------|----------|----------|
| 1 | 星准科技 | 林岚 | HR 初筛 | 求职动机、沟通表达、人岗匹配 |
| 2 | 云栈智能 | 周屿 | 技术基础 | 技术栈、调试能力、工程素养 |
| 3 | 衡石数据 | 顾言 | 行为面试(STAR) | 结构化表达、抗压能力、团队协作 |
| 4 | 北辰平台 | 沈拓 | 系统设计 | 架构思维、容量规划、技术权衡 |
| 5 | 曜石产品 | 程睿 | 项目深挖 | 主人翁意识、结果导向、决策能力 |
| 6 | 同舟协作 | 唐宁 | 跨部门协作 | 沟通协调、冲突处理、目标对齐 |
| 7 | 极限交付 | 韩策 | 压力挑战 | 优先级判断、情绪管理、风险评估 |
| 8 | 远见组织 | 许衡 | 管理潜质 | 领导力、授权能力、目标拆解 |
| 9 | 启程未来 | 苏澄 | 终面决策 | 价值主张、长期规划、文化契合 |

---

## 项目结构

```
agent-arena/
├── index.html                        # 入口 HTML
├── package.json                      # 依赖与脚本
├── vite.config.js                    # Vite 配置(React + Tailwind 插件)
├── .env.example                      # 环境变量模板
├── public/
│   └── avatars/                      # 9 位 Agent 头像 SVG
├── docs/
│   └── 项目说明文档.md                # 大赛提交文档
├── src/
│   ├── main.jsx                      # React 入口
│   ├── App.jsx                       # 根组件 -- 全局状态管理中心
│   ├── config.json                   # 9 位 Agent 完整配置(含 agentRole/agentCapabilities)
│   ├── components/
│   │   ├── ChatWindow.jsx            # 2D 聊天浮层面板
│   │   ├── AgentPanel.jsx            # 自定义 Agent 管理面板(列表 + 编辑)
│   │   ├── DossierPanel.jsx          # 档案室面板(简历/记忆链/轨迹/设置 4 Tab)
│   │   └── SettingsTab.jsx           # API 配置 + 音效开关
│   ├── scene/
│   │   ├── VenueScene.jsx            # 3D 场景根组件 + 底部导航
│   │   ├── InterviewerPod.jsx        # 工位:桌椅、人偶、显示器、摆件
│   │   ├── VenueEnvironment.jsx      # 环境:墙壁、灯光、树木、粒子
│   │   └── CameraRig.jsx             # 摄像机平滑切换与呼吸动画
│   ├── hooks/
│   │   └── useInterviewTimer.js      # 面试计时器
│   └── utils/
│       ├── api.js                    # LLM API 客户端(3 个供应商)
│       ├── mock.js                   # 离线模拟回复引擎
│       ├── sounds.js                 # Web Audio 音效
│       ├── memory.js                 # 跨 Agent 记忆链(唯一所有者)
│       ├── knowledge.js              # 知识库持久化
│       └── customAgents.js           # 自定义 Agent CRUD(单一所有者)
└── dist/                             # 构建产物
```

---

## Agents 驱动架构

每位 Agent(内置 + 自定义)在 `config.json` / `customAgents.js` 中拥有统一契约:

| 字段 | 说明 |
|------|------|
| `id` | 唯一标识 |
| `agentName` | Agent 姓名 |
| `agentTitle` | Agent 职位 |
| `agentRole` | Agent 角色定位字符串(注入 systemPrompt) |
| `agentCapabilities` | Agent 能力数组(预留接口) |
| `companyName` | 所属公司 |
| `interviewType` | 面试类型 |
| `accentColor` | 主题色 |
| `quickReplies` | 快捷回复 |
| `avatar` | 头像 URL |

systemPrompt 通过 `buildSystemPrompt` 注入 `【Agent】${agentName}` 与 `【Agent 角色】${agentRole}` 元信息,使 LLM 在对话中保持 Agent 定位。

---

## 离线模拟模式

未配置 API Key 时,应用自动启用离线模式:

- 模拟 800-2000ms 回复延迟
- 根据回答长度评分(短/中/长 -> 5/6/7/8 分)
- 命中关键词(项目、结果、指标、优化、复盘、协作、性能、方案)额外 +1 分
- 根据分数等级从高/中/低反馈池中选取评价与追问

---

## 许可证

MIT
