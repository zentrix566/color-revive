# Color Revive

Color Revive 是一个用于黑白历史照片 AI 上色的网页项目。当前版本实现了单张照片上传、预览、调用 OpenAI 图片编辑模型上色、结果预览和下载；批量上色 tab 已预留为待完成状态。

## 功能

- 单张黑白照片上传
- 原图与彩色结果并排预览
- 通过后端代理安全调用 OpenAI Images Edits API
- 彩色结果下载
- 批量上色入口占位

## 开始使用

安装依赖：

```bash
npm install
```

创建环境变量文件：

```bash
cp .env.example .env
```

然后在 `.env` 中填入你的 OpenAI API Key：

```bash
OPENAI_API_KEY=sk-your-api-key
```

启动开发服务：

```bash
npm run dev
```

默认前端地址是 `http://127.0.0.1:5173`，后端 API 地址是 `http://127.0.0.1:8787`。

构建并用 Express 托管生产版本：

```bash
npm run build
npm start
```

## 配置

- `OPENAI_API_KEY`：必填，用于调用 OpenAI API。
- `OPENAI_IMAGE_MODEL`：可选，默认 `gpt-image-1.5`。
- `PORT`：可选，后端端口，默认 `8787`。

## 许可

MIT License. Copyright (c) 2026 zentrix566.
