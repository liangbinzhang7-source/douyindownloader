/**
 * 完全按照 Python 流程测试
 */

import { readFileSync } from 'fs';
import { DouyinClient } from '../src/clients/douyin.js';

async function testPythonStyle() {
  console.log('🐍 完全按照 Python 流程测试\n');
  console.log('='.repeat(80));

  // 读取测试数据
  const testData = readFileSync('/Users/zzz/tools/douyindownloader/测试.txt', 'utf-8');
  const lines = testData.split('\n');
  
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
    console.log('📍 步骤 1: 解析短链接');
    const realUrl = await client.resolveShortUrl(shortUrl);
    console.log(`✓ 真实 URL: ${realUrl.substring(0, 100)}...\n`);

    // 步骤 2: 提取作品 ID
    console.log('📍 步骤 2: 提取作品 ID');
    const workId = client.extractWorkId(realUrl);
    
    if (!workId) {
      console.error('❌ 无法提取作品 ID');
      return;
    }
    
    console.log(`✓ 作品 ID: ${workId}\n`);
    console.log('='.repeat(80));

    // 步骤 3: 调用 API (Python 风格)
    console.log('\n📍 步骤 3: 调用抖音 API (Python 风格)');
    const result = await client.getWorkDetail(workId, cookie);

    if (result) {
      console.log('\n' + '='.repeat(80));
      console.log('\n✅ 成功！完整响应数据:');
      console.log(JSON.stringify(result, null, 2).substring(0, 2000));
      
      // 保存结果
      const fs = await import('fs');
      fs.writeFileSync(
        'test-result-python-style.json',
        JSON.stringify(result, null, 2)
      );
      console.log('\n💾 完整数据已保存到 test-result-python-style.json\n');
    } else {
      console.log('\n❌ 未获取到数据\n');
    }

  } catch (error) {
    console.error('\n❌ 测试失败:');
    console.error(error);
  }
}

testPythonStyle().catch(console.error);

