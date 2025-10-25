# 视频分析功能使用指南

## 功能介绍

本项目新增了 AI 视频分析功能，使用 Google Gemini 2.5 Pro API 对抖音视频进行智能分析，提供以下内容：

- **总体概述**：视频的主要内容和风格总结
- **分镜分析**：详细分析每个镜头的时间点、内容、构图和运镜方式
- **技术细节**：分析视频的节奏、光线、色彩和音频配合
- **优化建议**：基于专业角度给出改进建议，帮助提升视频质量

## 使用步骤

### 1. 获取 Gemini API Key

1. 访问 [Google AI Studio](https://aistudio.google.com/apikey)
2. 使用 Google 账号登录
3. 点击 "Create API Key" 创建新的 API Key
4. 复制生成的 API Key

> **注意**：API Key 仅保存在浏览器本地存储中，不会上传到服务器

### 2. 配置 API Key

有两种方式配置 API Key：

#### 方式一：在前端界面配置（推荐）

1. 打开前端应用
2. 切换到 "AI分析" 标签页
3. 在 "Gemini API Key" 输入框中粘贴你的 API Key
4. API Key 会自动保存在浏览器本地

#### 方式二：在后端配置环境变量

1. 在 `backend` 目录下创建 `.env` 文件（如果不存在）
2. 添加以下内容：

```bash
GEMINI_API_KEY=your_gemini_api_key_here
```

3. 重启后端服务

### 3. 分析视频

1. 在前端的 "AI分析" 页面中，输入抖音视频的分享链接
2. 确保已经设置了 Gemini API Key
3. 点击 "开始分析" 按钮
4. 等待 1-2 分钟，系统会自动下载视频并进行分析
5. 查看分析结果

## 分析结果说明

### 总体概述
- 简要总结视频的主要内容
- 分析视频的整体风格和特点

### 分镜分析
- **时间**：镜头出现的大概时间点
- **内容**：镜头展示的具体内容
- **构图**：画面构图特点（如三分法、对称、黄金分割等）
- **运镜**：镜头的运动方式（如推拉摇移、固定镜头、跟随等）

### 技术细节
- **节奏**：视频的整体节奏感和剪辑速度
- **光线**：光线运用和质量评估
- **色彩**：色彩搭配和调色风格分析
- **音频**：音频与画面的配合情况

### 优化建议
- 根据分析结果给出 3-5 条改进建议
- 每条建议标注优先级（高/中/低）
- 按照不同类别分类（构图、运镜、剪辑、光线、色彩等）

## API 说明

### 后端 API

#### 分析视频

```
POST /api/douyin/analyze-video
```

**请求参数：**

```json
{
  "videoUrl": "视频直链地址（可选）",
  "aweme_id": "作品ID（可选，如果提供了会自动获取视频地址）",
  "prompt": "自定义分析提示词（可选）",
  "geminiApiKey": "Gemini API Key（必需）"
}
```

**响应示例：**

```json
{
  "success": true,
  "analysis": {
    "summary": "视频总体概述...",
    "scenes": [
      {
        "timestamp": "0:00-0:05",
        "description": "镜头内容描述",
        "composition": "构图分析",
        "cameraMovement": "运镜方式"
      }
    ],
    "recommendations": [
      {
        "category": "构图",
        "suggestion": "建议内容",
        "priority": "high"
      }
    ],
    "technicalDetails": {
      "overallPacing": "节奏分析",
      "lightingQuality": "光线质量",
      "colorGrading": "色彩调色",
      "audioSync": "音频配合"
    },
    "rawResponse": "完整的分析报告原文"
  }
}
```

### 前端 API

```typescript
import { analyzeVideo } from './services/api';

// 分析视频
const result = await analyzeVideo({
  videoUrl: 'https://...',  // 可选
  aweme_id: '7123456789',   // 可选
  geminiApiKey: 'your_key', // 可选，会自动从 localStorage 读取
  prompt: '自定义提示词',    // 可选
});
```

## 注意事项

1. **API 限制**：Gemini API 有请求频率限制，请合理使用
2. **分析时间**：视频分析通常需要 1-2 分钟，请耐心等待
3. **视频大小**：建议分析 1 分钟以内的短视频，太长的视频可能会超时
4. **网络要求**：需要能够访问 Google API，可能需要科学上网
5. **成本说明**：Gemini API 有免费额度，超出部分需要付费

## 技术架构

### 后端
- **框架**：Fastify + TypeScript
- **AI SDK**：@google/generative-ai
- **视频处理**：axios 下载视频，base64 编码传输

### 前端
- **框架**：React + TypeScript + Vite
- **UI**：Tailwind CSS + lucide-react 图标
- **状态管理**：React Hooks

### 工作流程

1. 前端接收用户输入的视频链接
2. 调用链接解析 API 获取作品 ID
3. 调用作品详情 API 获取视频直链
4. 发送分析请求到后端
5. 后端下载视频到临时目录
6. 将视频编码为 base64 格式
7. 调用 Gemini API 进行分析
8. 解析 AI 返回的分析结果
9. 清理临时文件
10. 返回结构化的分析数据给前端
11. 前端展示分析结果

## 常见问题

### Q: 提示 "请先设置 Gemini API Key"
A: 需要在前端界面的 API Key 输入框中输入你的 Gemini API Key，或在后端环境变量中配置。

### Q: 分析失败，提示网络错误
A: 可能是网络连接问题，确保能够访问 Google API。如果在中国大陆，可能需要使用代理。

### Q: 分析时间很长
A: 这是正常现象，视频分析需要将视频上传到 Gemini API 并进行 AI 分析，通常需要 1-2 分钟。

### Q: 能否批量分析视频？
A: 目前只支持单个视频分析，批量分析功能可以后续扩展。

### Q: 分析结果不准确怎么办？
A: 可以尝试使用自定义提示词来引导 AI 进行更准确的分析。AI 分析结果仅供参考。

## 更新日志

### v1.0.0 (2025-10-23)
- ✨ 新增视频分析功能
- 🤖 集成 Gemini 2.5 Pro API
- 📊 支持分镜分析、技术细节分析、优化建议
- 🎨 优化前端 UI 显示
- 🔐 支持 API Key 本地存储

## 贡献

欢迎提交 Issue 和 Pull Request 来改进这个功能！

## 许可证

GPL-3.0 License

