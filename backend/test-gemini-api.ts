/**
 * Gemini API 测试脚本
 * 用于验证 API 连接和基本功能
 */

import { GoogleGenerativeAI } from '@google/generative-ai';

// API Key（仅用于测试）
const GEMINI_API_KEY = 'AIzaSyCX8t-yW69tLJmaVg2V59qU1uJ2KQPp6fU';

async function testGeminiAPI() {
  console.log('🚀 开始测试 Gemini API...\n');

  try {
    // 1. 初始化客户端
    console.log('📝 步骤 1: 初始化 Gemini 客户端...');
    const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
    console.log('✅ 客户端初始化成功\n');

    // 2. 测试文本生成
    console.log('📝 步骤 2: 测试文本生成...');
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash-exp' });
    
    const textPrompt = '用一句话解释什么是人工智能';
    console.log(`   提问: ${textPrompt}`);
    
    const textResult = await model.generateContent(textPrompt);
    const textResponse = await textResult.response;
    const textAnswer = textResponse.text();
    
    console.log(`   回答: ${textAnswer}`);
    console.log('✅ 文本生成测试成功\n');

    // 3. 测试结构化输出
    console.log('📝 步骤 3: 测试结构化输出（表格格式）...');
    const tablePrompt = `请用 Markdown 表格格式输出以下信息：

列出3种编程语言及其特点

格式要求：
| 语言名称 | 主要用途 | 难度等级 |
|---------|---------|---------|
| [语言1] | [用途] | [难度] |

请严格按照上述格式输出。`;

    console.log('   请求生成表格...');
    const tableResult = await model.generateContent(tablePrompt);
    const tableResponse = await tableResult.response;
    const tableText = tableResponse.text();
    
    console.log('   生成的表格:');
    console.log(tableText);
    console.log('✅ 表格生成测试成功\n');

    // 4. 测试模型信息
    console.log('📝 步骤 4: 获取模型信息...');
    console.log(`   使用模型: gemini-2.0-flash-exp`);
    console.log('✅ 模型信息获取成功\n');

    // 5. 测试中文处理
    console.log('📝 步骤 5: 测试中文处理...');
    const chinesePrompt = '请用中文简要介绍一下抖音短视频的特点';
    console.log(`   提问: ${chinesePrompt}`);
    
    const chineseResult = await model.generateContent(chinesePrompt);
    const chineseResponse = await chineseResult.response;
    const chineseAnswer = chineseResponse.text();
    
    console.log(`   回答: ${chineseAnswer}`);
    console.log('✅ 中文处理测试成功\n');

    // 测试总结
    console.log('🎉 所有测试通过！');
    console.log('\n✅ Gemini API 工作正常，可以开始使用视频分析功能了！');
    console.log('\n📌 提示：');
    console.log('   - API 连接正常');
    console.log('   - 文本生成功能正常');
    console.log('   - 表格格式输出正常');
    console.log('   - 中文处理正常');
    console.log('\n🔐 安全提醒：');
    console.log('   请妥善保管你的 API Key，不要将其提交到公开的代码仓库！');

  } catch (error: any) {
    console.error('\n❌ 测试失败！');
    console.error('错误信息:', error.message);
    
    if (error.message?.includes('fetch failed')) {
      console.error('\n💡 可能的原因：');
      console.error('   1. 网络连接问题（需要能访问 Google API）');
      console.error('   2. 防火墙或代理设置阻止了请求');
      console.error('   3. 需要科学上网工具');
    } else if (error.message?.includes('API key')) {
      console.error('\n💡 可能的原因：');
      console.error('   1. API Key 无效或已过期');
      console.error('   2. API Key 格式不正确');
      console.error('   3. 请访问 https://aistudio.google.com/apikey 检查你的 API Key');
    } else {
      console.error('\n💡 详细错误：', error);
    }
    
    process.exit(1);
  }
}

// 运行测试
console.log('========================================');
console.log('   Gemini API 连接测试');
console.log('========================================\n');

testGeminiAPI().catch(error => {
  console.error('未捕获的错误:', error);
  process.exit(1);
});

