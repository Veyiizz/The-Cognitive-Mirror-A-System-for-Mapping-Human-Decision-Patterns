# The Cognitive Mirror — Liora

AI 认知孪生应用，把对话转化为心智地图、成长任务、动态偏好画像。
后端通过 **Netlify Functions** 代理 Google Gemini API，API Key 不暴露在前端。

---

## 架构

```
┌─────────────┐   POST /api/gemini    ┌────────────────────┐    Gemini SDK
│  React SPA  │ ─────────────────────▶│ Netlify Function   │ ─────────────▶ Google Gemini
│ (Vite + TS) │                       │ netlify/functions/ │
└─────────────┘   POST /api/tts       │  gemini.ts / tts.ts│
                  ─────────────────────▶                    │
                                       └────────────────────┘
   API Key 永远只在 server-side env 中
```

- 前端：`React 19 + Vite 6 + TailwindCSS + motion`
- 后端：`Netlify Functions (Node 20, esbuild bundler)`
- 模型：`@google/genai` (Gemini 2.5 Flash + TTS)

---

## 本地开发

### 前置
- Node.js ≥ 20
- 一个 Gemini API key：https://aistudio.google.com/apikey

### 步骤

```bash
# 1. 拷一份环境变量模板
cp .env.example .env.local
# 编辑 .env.local，填入 GEMINI_API_KEY=AIza...

# 2. 安装依赖
npm install

# 3. 启动（推荐方式：用 Netlify Dev，它会同时跑前端 + Functions）
npx netlify dev
# 浏览器打开 http://localhost:8888
```

> `netlify dev` 会自动读取 `.env.local`、把 `/api/*` 路由到 Functions、模拟 Netlify 生产环境。

---

## 部署到 Netlify

1. **Fork 或推送本仓库到你的 GitHub**
2. **注册 Netlify**（用 GitHub 登录最快）：https://app.netlify.com/signup
3. **Add new site → Import an existing project → GitHub → 选本仓库**
4. Build 配置会被 `netlify.toml` 自动识别（保持默认即可）。⚠️ **Base directory 必须留空**
5. **重要**：Site configuration → Environment variables 添加：
   - Key: `GEMINI_API_KEY`
   - Value: 你的 Gemini key
   - **Scopes 必须勾选 "Functions"**
6. **Trigger deploy → Clear cache and deploy site**
7. 部署完成后访问 `https://<your-site>.netlify.app`

---

## 项目结构

```
.
├── App.tsx                      # 顶层状态机 + 视图路由
├── components/                  # ChatView / GrowthTreeView / AgendaView / ...
├── services/
│   └── geminiService.ts         # 前端只 fetch /api/*，无 Gemini SDK
├── netlify/
│   └── functions/
│       ├── gemini.ts            # 聊天/多模态代理
│       └── tts.ts               # 语音合成代理
├── netlify.toml                 # Netlify 构建 + 路由重写配置
├── public/                      # 静态资源 (favicon、manifest)
├── vite.config.ts               # 仅 React 插件 + alias
├── .env.example
└── package.json
```

---

## 安全说明

- ✅ `GEMINI_API_KEY` 只在 Netlify Functions 的 Node 运行时被读到，永远不会被打包进前端 bundle
- ⚠️ Functions 默认对所有来源开放 CORS，正式上线后建议改 `corsHeaders["Access-Control-Allow-Origin"]` 为你的域名

---

## 常见问题

**Q: 部署成功，但 AI 没反应**
A: 99% 是 `GEMINI_API_KEY` 没勾 Functions scope。先去 Logs → Functions 看 `gemini` 函数日志。

**Q: 本地 `npm run dev` 一发消息就报错**
A: 因为纯 `vite` 没有 Functions runtime，请用 `npx netlify dev`（端口 8888）。

**Q: 函数超时**
A: Netlify 免费版 Functions 单次最长 10s。Gemini 偶发慢请求可能命中，可升级到 Pro 或拆 Background Function。
