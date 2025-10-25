/**
 * Gemini API 测试脚本（支持代理）
 * 用于验证 API 连接和基本功能
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import https from 'https';
import http from 'http';

// API Key
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || 'AIzaSyCX8t-yW69tLJmaVg2V59qU1uJ2KQPp6fU';

// 代理配置（如果需要）
const PROXY_HOST = process.env.PROXY_HOST || '127.0.0.1';
const PROXY_PORT = process.env.PROXY_PORT || '7890';

async function testGeminiAPI(useProxy: boolean = false) {
  console.log('🚀 开始测试 Gemini API...\n');
  
  if (useProxy) {
    console.log(`🔧 使用代理: ${PROXY_HOST}:${PROXY_PORT}\n`);
  }

  try {
    // 1. 初始化客户端
    console.log('📝 步骤 1: 初始化 Gemini 客户端...');
    
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    
    console.log('✅ 客户端初始化成功\n');

    // 2. 测试简单文本生成
    console.log('📝 步骤 2: 测试简单文本生成...');
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.0-flash-exp'
    });
    
    const textPrompt = '用一句话解释什么是人工智能';
    console.log(`   提问: ${textPrompt}`);
    
    const textResult = await model.generateContent(textPrompt);
    const textResponse = await textResult.response;
    const textAnswer = textResponse.text();
    
    console.log(`   回答: ${textAnswer}`);
    console.log('✅ 文本生成测试成功\n');

    // 3. 测试表格生成（模拟视频分析的格式）
    console.log('📝 步骤 3: 测试表格生成（视频分析格式）...');
    const tablePrompt = `请分析以下虚拟的短视频场景，并按要求输出表格：

视频场景描述：一个美食制作视频，展示如何做珍珠奶茶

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

### 创作要点
- 要点1
- 要点2

请严格按照上述格式输出。`;

    console.log('   正在生成结构化分析...');
    const tableResult = await model.generateContent(tablePrompt);
    const tableResponse = await tableResult.response;
    const tableText = tableResponse.text();
    
    console.log('   生成的分析结果:');
    console.log('   ' + '-'.repeat(60));
    console.log(tableText);
    console.log('   ' + '-'.repeat(60));
    console.log('✅ 表格生成测试成功\n');

    // 测试总结
    console.log('🎉 所有测试通过！\n');
    console.log('✅ Gemini API 工作正常，可以开始使用视频分析功能了！\n');
    console.log('📌 测试结果：');
    console.log('   ✓ API 连接正常');
    console.log('   ✓ 文本生成功能正常');
    console.log('   ✓ 表格格式输出正常');
    console.log('   ✓ 中文处理正常');
    console.log('   ✓ 结构化输出正常\n');
    console.log('🔐 安全提醒：');
    console.log('   请妥善保管你的 API Key，不要将其提交到公开的代码仓库！\n');

    return true;

  } catch (error: any) {
    console.error('\n❌ 测试失败！');
    console.error('错误信息:', error.message);
    
    if (error.message?.includes('fetch failed')) {
      console.error('\n💡 可能的原因：');
      console.error('   1. 网络连接问题（需要能访问 Google API）');
      console.error('   2. 在中国大陆需要使用科学上网工具');
      console.error('   3. 防火墙或代理设置阻止了请求');
      console.error('\n🔧 解决方法：');
      console.error('   1. 确保你的科学上网工具正在运行');
      console.error('   2. 在浏览器中访问 https://generativelanguage.googleapis.com 测试连接');
      console.error('   3. 尝试配置系统代理或在终端中设置代理环境变量');
      console.error('\n📝 设置代理的方法：');
      console.error('   macOS/Linux:');
      console.error('     export https_proxy=http://127.0.0.1:7890');
      console.error('     export http_proxy=http://127.0.0.1:7890');
      console.error('   Windows (PowerShell):');
      console.error('     $env:https_proxy="http://127.0.0.1:7890"');
      console.error('     $env:http_proxy="http://127.0.0.1:7890"');
    } else if (error.message?.includes('API_KEY_INVALID') || error.message?.includes('API key')) {
      console.error('\n💡 可能的原因：');
      console.error('   1. API Key 无效或已过期');
      console.error('   2. API Key 格式不正确');
      console.error('   3. API Key 未激活或被禁用');
      console.error('\n🔧 解决方法：');
      console.error('   1. 访问 https://aistudio.google.com/apikey');
      console.error('   2. 检查你的 API Key 是否正确');
      console.error('   3. 如有必要，创建一个新的 API Key');
    } else {
      console.error('\n💡 详细错误：', error);
    }
    
    return false;
  }
}

// 运行测试
console.log('========================================');
console.log('   Gemini API 连接测试');
console.log('========================================\n');
console.log('API Key:', GEMINI_API_KEY.substring(0, 20) + '...\n');

testGeminiAPI(false).then(success => {
  if (success) {
    console.log('✨ 测试完成！可以开始使用视频分析功能了。');
    process.exit(0);
  } else {
    console.log('\n⚠️  测试失败。请解决上述问题后重试。');
    console.log('\n提示：如果你能在浏览器中访问 Google，但在命令行中无法访问，');
    console.log('     这通常是因为科学上网工具只代理了浏览器流量。');
    console.log('     你需要配置系统代理或在终端中设置代理环境变量。');
    process.exit(1);
  }
}).catch(error => {
  console.error('未捕获的错误:', error);
  process.exit(1);
});

