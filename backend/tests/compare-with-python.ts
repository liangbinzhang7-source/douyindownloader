/**
 * 对比 TypeScript 和 Python 的加密算法输出
 * 验证移植的准确性
 */

import { execSync } from 'child_process';
import { XBogus } from '../src/core/xBogus.js';
import { ABogus } from '../src/core/aBogus.js';
import { MsToken } from '../src/core/msToken.js';

// 测试用例
const testCases = {
  xBogus: [
    {
      name: '基础参数',
      params: {
        device_platform: 'webapp',
        aid: '6383',
        channel: 'channel_pc_web',
      },
      timestamp: 1700000000,
    },
    {
      name: '复杂参数',
      params: {
        device_platform: 'webapp',
        aid: '6383',
        channel: 'channel_pc_web',
        sec_user_id: 'MS4wLjABAAAA1234567890',
        max_cursor: '0',
        count: '18',
      },
      timestamp: 1700000000,
    },
  ],
  aBogus: [
    {
      name: '基础参数',
      params: {
        device_platform: 'webapp',
        aid: '6383',
      },
      startTime: 1700000000000,
      endTime: 1700000005000,
      randomNum1: 1234.5678,
      randomNum2: 2345.6789,
      randomNum3: 3456.7890,
    },
    {
      name: '复杂参数',
      params: {
        device_platform: 'webapp',
        aid: '6383',
        channel: 'channel_pc_web',
        aweme_id: '7123456789012345678',
      },
      startTime: 1700000000000,
      endTime: 1700000005000,
      randomNum1: 1234.5678,
      randomNum2: 2345.6789,
      randomNum3: 3456.7890,
    },
  ],
};

console.log('🔬 开始对比 TypeScript 和 Python 的加密算法输出\n');
console.log('='.repeat(80));

// 测试 xBogus
console.log('\n📝 测试 xBogus 算法\n');
console.log('-'.repeat(80));

for (const testCase of testCases.xBogus) {
  console.log(`\n测试用例: ${testCase.name}`);
  console.log(`参数: ${JSON.stringify(testCase.params)}`);
  console.log(`时间戳: ${testCase.timestamp}\n`);

  try {
    // TypeScript 实现
    const xbogus = new XBogus();
    const tsResult = xbogus.getXBogus(
      testCase.params,
      8,
      undefined,
      testCase.timestamp
    );
    console.log(`✓ TypeScript 结果: ${tsResult}`);
    console.log(`  长度: ${tsResult.length}`);

    // Python 实现
    try {
      const pythonScript = `
import sys
sys.path.insert(0, '../DouyinDownloader')
from src.encrypt.xBogus import XBogus

params = ${JSON.stringify(testCase.params)}
timestamp = ${testCase.timestamp}

xbogus = XBogus()
result = xbogus.get_x_bogus(params, params=8, test_time=timestamp)
print(result)
`;

      const pyResult = execSync('python3', {
        input: pythonScript,
        encoding: 'utf-8',
        cwd: process.cwd(),
      }).trim();

      console.log(`✓ Python 结果:     ${pyResult}`);
      console.log(`  长度: ${pyResult.length}`);

      // 对比结果
      if (tsResult === pyResult) {
        console.log(`✅ 结果一致！`);
      } else {
        console.log(`❌ 结果不一致！`);
        console.log(`   差异分析:`);
        console.log(`   - 长度: TS=${tsResult.length}, PY=${pyResult.length}`);
        if (tsResult.length === pyResult.length) {
          for (let i = 0; i < tsResult.length; i++) {
            if (tsResult[i] !== pyResult[i]) {
              console.log(
                `   - 位置 ${i}: TS='${tsResult[i]}' PY='${pyResult[i]}'`
              );
            }
          }
        }
      }
    } catch (pyError) {
      console.log(
        `⚠️  无法运行 Python 版本: ${(pyError as Error).message}`
      );
      console.log(
        `   提示: 请确保 Python 环境已配置，且 DouyinDownloader 在父目录`
      );
    }
  } catch (error) {
    console.error(`❌ 测试失败: ${(error as Error).message}`);
  }
}

// 测试 aBogus
console.log('\n\n📝 测试 aBogus 算法\n');
console.log('-'.repeat(80));

for (const testCase of testCases.aBogus) {
  console.log(`\n测试用例: ${testCase.name}`);
  console.log(`参数: ${JSON.stringify(testCase.params)}`);
  console.log(`时间: ${testCase.startTime} - ${testCase.endTime}\n`);

  try {
    // TypeScript 实现
    const abogus = new ABogus();
    const tsResult = abogus.getValue(
      testCase.params,
      'GET',
      testCase.startTime,
      testCase.endTime,
      testCase.randomNum1,
      testCase.randomNum2,
      testCase.randomNum3
    );
    console.log(`✓ TypeScript 结果: ${tsResult}`);
    console.log(`  长度: ${tsResult.length}`);

    // Python 实现
    try {
      const pythonScript = `
import sys
sys.path.insert(0, '../DouyinDownloader')
from src.encrypt.aBogus import ABogus

params = ${JSON.stringify(testCase.params)}
start_time = ${testCase.startTime}
end_time = ${testCase.endTime}
random_num_1 = ${testCase.randomNum1}
random_num_2 = ${testCase.randomNum2}
random_num_3 = ${testCase.randomNum3}

abogus = ABogus()
result = abogus.get_value(params, method='GET', start_time=start_time, end_time=end_time, 
                         random_num_1=random_num_1, random_num_2=random_num_2, random_num_3=random_num_3)
print(result)
`;

      const pyResult = execSync('python3', {
        input: pythonScript,
        encoding: 'utf-8',
        cwd: process.cwd(),
      }).trim();

      console.log(`✓ Python 结果:     ${pyResult}`);
      console.log(`  长度: ${pyResult.length}`);

      // 对比结果
      if (tsResult === pyResult) {
        console.log(`✅ 结果一致！`);
      } else {
        console.log(`❌ 结果不一致！`);
        console.log(`   差异分析:`);
        console.log(`   - 长度: TS=${tsResult.length}, PY=${pyResult.length}`);
      }
    } catch (pyError) {
      console.log(
        `⚠️  无法运行 Python 版本: ${(pyError as Error).message}`
      );
      console.log(
        `   提示: 请确保 Python 环境已配置，且 DouyinDownloader 在父目录`
      );
    }
  } catch (error) {
    console.error(`❌ 测试失败: ${(error as Error).message}`);
  }
}

// 测试 msToken
console.log('\n\n📝 测试 msToken 生成\n');
console.log('-'.repeat(80));

console.log('\nmsToken (随机生成)');
const tsToken = MsToken.generate(107);
console.log(`✓ TypeScript 结果: ${tsToken}`);
console.log(`  长度: ${tsToken.length}`);
console.log(`  格式检查: ${/^[A-Za-z0-9]+$/.test(tsToken) ? '✅ 正确' : '❌ 错误'}`);

console.log('\n' + '='.repeat(80));
console.log('\n✨ 测试完成！\n');
console.log('📌 说明:');
console.log('   - ✅ 表示结果一致，算法移植正确');
console.log('   - ❌ 表示结果不一致，需要检查实现');
console.log('   - ⚠️  表示无法运行 Python 对比（可能是环境问题）\n');

