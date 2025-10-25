/**
 * 调试参数生成
 */

import { Account } from '../src/api/account-api.js';
import { readFileSync } from 'fs';

async function debugParams() {
  // 读取测试数据
  const testData = readFileSync('/Users/zzz/tools/douyindownloader/作者.txt', 'utf-8');
  const lines = testData.split('\n');
  const urlLine = lines[0];
  const cookieLine = lines[1];
  
  const urlMatch = urlLine.match(/user\/([^?]+)/);
  const secUserId = urlMatch ? urlMatch[1] : null;
  const cookie = cookieLine.replace('cookie:', '').trim();

  console.log('Creating Account instance...');
  const account = new Account({
    secUserId: secUserId!,
    tab: 'post',
    cookie: cookie,
    count: 5,
    pages: 1,
  });

  console.log('\n Testing generateParams directly:');
  // @ts-ignore - 访问 protected 方法进行调试
  const params = account.generateParams();
  console.log('Generated params:', JSON.stringify(params, null, 2));

  console.log('\n API URL:', (account as any).api);
  console.log('\n Cursor:', (account as any).cursor);
  console.log('\n Count:', (account as any).count);
}

debugParams().catch(console.error);

