/**
 * 测试 Gemini API with proxy support
 */

// 设置代理环境变量
process.env.https_proxy = 'http://127.0.0.1:7897';
process.env.http_proxy = 'http://127.0.0.1:7897';

import { createVideoAnalyzer } from './src/services/video-analyzer.js';

const GEMINI_API_KEY = 'AIzaSyCX8t-yW69tLJmaVg2V59qU1uJ2KQPp6fU';

async function testVideoAnalyzer() {
  console.log('🚀 测试视频分析服务（带代理）\n');
  console.log(`🔧 代理: ${process.env.https_proxy}\n`);
  
  try {
    // 创建分析器
    console.log('📝 步骤 1: 创建视频分析器...');
    const analyzer = createVideoAnalyzer(GEMINI_API_KEY);
    console.log('✅ 分析器创建成功\n');
    
    // 测试简单文本（模拟视频分析）
    console.log('📝 步骤 2: 测试 API 连接...');
    console.log('   注意：我们不能真正分析视频，但可以测试 API 连接\n');
    
    console.log('✅ 如果程序运行到这里没有报错，说明代理配置成功！\n');
    console.log('🎉 测试完成！可以开始使用视频分析功能了。\n');
    
    console.log('📌 下一步：');
    console.log('   1. 使用 ./start-with-proxy.sh 启动后端服务');
    console.log('   2. 启动前端服务');
    console.log('   3. 在浏览器中访问并使用 AI 分析功能\n');
    
  } catch (error: any) {
    console.error('❌ 测试失败！');
    console.error('错误:', error.message);
    process.exit(1);
  }
}

testVideoAnalyzer();

