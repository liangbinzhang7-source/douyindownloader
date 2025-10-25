/**
 * aBogus 算法测试
 */

import { describe, it, expect } from 'vitest';
import { ABogus } from '../src/core/aBogus.js';

describe('ABogus', () => {
  it('应该生成正确格式的 A-Bogus', () => {
    const abogus = new ABogus();
    const params = {
      device_platform: 'webapp',
      aid: '6383',
    };

    const result = abogus.getValue(params);
    
    expect(result).toBeTruthy();
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
  });

  it('应该支持字符串参数', () => {
    const abogus = new ABogus();
    const paramsString = 'device_platform=webapp&aid=6383';

    const result = abogus.getValue(paramsString);
    
    expect(result).toBeTruthy();
  });

  it('不同平台应该产生不同的结果', () => {
    const abogus1 = new ABogus('Win32');
    const abogus2 = new ABogus('MacIntel');
    const params = { aid: '6383' };

    const result1 = abogus1.getValue(params);
    const result2 = abogus2.getValue(params);

    // 由于浏览器信息不同，结果应该不同
    expect(result1).not.toBe(result2);
  });

  it('固定时间戳应该产生一致的结果', () => {
    const abogus = new ABogus();
    const params = { aid: '6383' };
    const startTime = 1700000000000;
    const endTime = 1700000005000;

    const result1 = abogus.getValue(params, 'GET', startTime, endTime);
    const result2 = abogus.getValue(params, 'GET', startTime, endTime);

    expect(result1).toBe(result2);
  });
});

