/**
 * 测试真实的抖音 API
 * 使用 测试.txt 中的数据
 */

import { readFileSync } from 'fs';
import { DouyinClient } from '../src/clients/douyin.js';

async function testRealAPI() {
  console.log('🧪 测试真实抖音 API\n');
  console.log('=' .repeat(80));

  // 读取测试数据
  const testData = readFileSync('/Users/zzz/tools/douyindownloader/测试.txt', 'utf-8');
  const lines = testData.split('\n');
  
  // 提取URL和Cookie
  const urlLine = lines[0];
  const cookieLine = lines[1];
  
  const urlMatch = urlLine.match(/https:\/\/v\.douyin\.com\/[A-Za-z0-9]+\//);
  const shortUrl = urlMatch ? urlMatch[0] : null;
  
  const cookie = cookieLine.replace('cookie:', '').trim();

  if (!shortUrl) {
    console.error('❌ 无法提取短链接');
    return;
  }

  console.log('\n📋 测试数据:');
  console.log(`短链接: ${shortUrl}`);
  console.log(`Cookie 长度: ${cookie.length} 字符\n`);

  const client = new DouyinClient();

  try {
    // 步骤 1: 解析短链接
    console.log('🔍 步骤 1: 解析短链接获取真实 URL');
    const realUrl = await client.resolveShortUrl(shortUrl);
    console.log(`✓ 真实 URL: ${realUrl}\n`);

    // 步骤 2: 提取作品 ID
    console.log('🔍 步骤 2: 提取作品 ID');
    const workId = client.extractWorkId(realUrl);
    
    if (!workId) {
      console.error('❌ 无法提取作品 ID');
      return;
    }
    
    console.log(`✓ 作品 ID: ${workId}\n`);

    // 步骤 3: 获取作品详情
    console.log('🔍 步骤 3: 调用抖音 API 获取作品详情');
    const result = await client.getWorkDetail(workId, cookie);

    if (result.status_code === 0) {
      console.log('\n✅ 成功获取作品数据！\n');
      
      // 格式化数据
      const formatted = client.formatWorkData(result);
      
      if (formatted) {
        console.log('📊 作品信息:');
        console.log(`标题: ${formatted.desc}`);
        console.log(`作者: ${formatted.author.nickname}`);
        console.log(`类型: ${formatted.type}`);
        console.log(`点赞: ${formatted.statistics.digg_count}`);
        console.log(`评论: ${formatted.statistics.comment_count}`);
        console.log(`收藏: ${formatted.statistics.collect_count}`);
        console.log(`分享: ${formatted.statistics.share_count}`);
        
        if (formatted.video) {
          console.log(`\n视频信息:`);
          console.log(`分辨率: ${formatted.video.width}x${formatted.video.height}`);
          console.log(`时长: ${formatted.video.duration}ms`);
          console.log(`播放地址: ${formatted.video.play_url?.substring(0, 80)}...`);
        }
        
        if (formatted.music) {
          console.log(`\n音乐信息:`);
          console.log(`标题: ${formatted.music.title}`);
          console.log(`作者: ${formatted.music.author}`);
        }

        // 保存完整数据
        const fs = await import('fs');
        fs.writeFileSync(
          'test-result-typescript.json',
          JSON.stringify(formatted, null, 2)
        );
        console.log(`\n💾 完整数据已保存到 test-result-typescript.json`);
        
        console.log('\n' + '='.repeat(80));
        console.log('\n🎉 TypeScript 版本测试成功！');
        console.log('✅ 加密算法工作正常');
        console.log('✅ API 调用成功');
        console.log('✅ 数据解析正常\n');
      }
    } else {
      console.error(`\n❌ API 返回错误: ${result.status_msg}`);
      console.error(`状态码: ${result.status_code}`);
    }

  } catch (error) {
    console.error('\n❌ 测试失败:');
    console.error(error);
    
    if (error instanceof Error) {
      console.error(`\n错误详情: ${error.message}`);
      console.error(error.stack);
    }
  }
}

// 运行测试
testRealAPI().catch(console.error);

