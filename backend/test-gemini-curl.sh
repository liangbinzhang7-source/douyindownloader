#!/bin/bash

# 使用 curl 测试 Gemini API（支持代理）
# 代理端口：7897

GEMINI_API_KEY="AIzaSyCX8t-yW69tLJmaVg2V59qU1uJ2KQPp6fU"
PROXY="http://127.0.0.1:7897"

echo "========================================"
echo "   Gemini API 连接测试 (使用 curl)"
echo "========================================"
echo ""
echo "🔧 代理设置: $PROXY"
echo "🔑 API Key: ${GEMINI_API_KEY:0:20}..."
echo ""

# 测试 1: 简单文本生成
echo "📝 测试 1: 简单文本生成"
echo "   提问: 用一句话解释什么是人工智能"
echo ""

RESPONSE=$(curl -x "$PROXY" -s \
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent" \
  -H "Content-Type: application/json" \
  -H "x-goog-api-key: $GEMINI_API_KEY" \
  -d '{
    "contents": [{
      "parts": [{
        "text": "用一句话解释什么是人工智能"
      }]
    }]
  }')

# 检查是否成功
if echo "$RESPONSE" | grep -q '"text"'; then
  echo "✅ API 调用成功！"
  echo ""
  echo "📄 回答:"
  echo "$RESPONSE" | grep -o '"text":"[^"]*"' | sed 's/"text":"//; s/"$//' | head -1
  echo ""
else
  echo "❌ API 调用失败！"
  echo ""
  echo "错误信息:"
  echo "$RESPONSE"
  echo ""
  exit 1
fi

# 测试 2: 表格生成
echo ""
echo "📝 测试 2: 表格生成（视频分析格式）"
echo ""

TABLE_PROMPT='请分析以下虚拟的短视频场景：一个美食制作视频

请按以下格式输出：

### 视频概述
[简要描述]

### 原视频脚本分析表格

| 序号 | 时间点 | 画面描述 | 台词内容 | 镜头类型 |
|------|--------|----------|----------|----------|
| 1 | 0:00-0:03 | [描述] | [台词] | [类型] |
| 2 | 0:03-0:06 | [描述] | [台词] | [类型] |

### 模仿方案设计表格

| 序号 | 分镜设计 | 建议台词 | 拍摄要点 | 时长 |
|------|----------|----------|----------|------|
| 1 | [设计] | [台词] | [要点] | [时长] |

请严格按照格式输出。'

RESPONSE2=$(curl -x "$PROXY" -s \
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent" \
  -H "Content-Type: application/json" \
  -H "x-goog-api-key: $GEMINI_API_KEY" \
  -d "{
    \"contents\": [{
      \"parts\": [{
        \"text\": $(echo "$TABLE_PROMPT" | jq -Rs .)
      }]
    }]
  }")

if echo "$RESPONSE2" | grep -q '"text"'; then
  echo "✅ 表格生成成功！"
  echo ""
  echo "📄 生成的分析:"
  echo "$RESPONSE2" | jq -r '.candidates[0].content.parts[0].text' 2>/dev/null || echo "$RESPONSE2"
  echo ""
else
  echo "❌ 表格生成失败！"
  echo ""
  echo "错误信息:"
  echo "$RESPONSE2"
  echo ""
fi

echo ""
echo "🎉 测试完成！"
echo ""
echo "✅ Gemini API 工作正常，可以开始使用视频分析功能了！"
echo ""
echo "📌 下一步："
echo "   1. 确保后端服务器也能通过代理访问 Gemini API"
echo "   2. 在前端输入你的 API Key"
echo "   3. 开始分析抖音视频"
echo ""

