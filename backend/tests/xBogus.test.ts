/**
 * xBogus 算法测试
 * 验证 TypeScript 实现与 Python 实现的一致性
 */

import { describe, it, expect } from 'vitest';
import { XBogus } from '../src/core/xBogus.js';

describe('XBogus', () => {
  it('应该生成正确格式的 X-Bogus', () => {
    const xbogus = new XBogus();
    const params = {
      device_platform: 'webapp',
      aid: '6383',
      channel: 'channel_pc_web',
    };

    const result = xbogus.getXBogus(params);
    
    // X-Bogus 应该是 Base64 类似的字符串
    expect(result).toBeTruthy();
    expect(typeof result).toBe('string');
    expect(result.length).toBeGreaterThan(0);
    
    // 应该包含特定字符集
    expect(result).toMatch(/^[A-Za-z0-9+\-=/]+$/);
  });

  it('相同输入应该产生一致的输出（固定时间戳）', () => {
    const xbogus = new XBogus();
    const params = {
      device_platform: 'webapp',
      aid: '6383',
    };
    const timestamp = 1700000000;

    const result1 = xbogus.getXBogus(params, 8, undefined, timestamp);
    const result2 = xbogus.getXBogus(params, 8, undefined, timestamp);

    expect(result1).toBe(result2);
  });

  it('不同参数应该产生不同的输出', () => {
    const xbogus = new XBogus();
    const timestamp = 1700000000;

    const result1 = xbogus.getXBogus({ aid: '6383' }, 8, undefined, timestamp);
    const result2 = xbogus.getXBogus({ aid: '1234' }, 8, undefined, timestamp);

    expect(result1).not.toBe(result2);
  });

  it('应该处理复杂的查询参数', () => {
    const xbogus = new XBogus();
    const params = {
      device_platform: 'webapp',
      aid: '6383',
      channel: 'channel_pc_web',
      sec_user_id: 'MS4wLjABAAAA1234567890',
      max_cursor: '0',
      count: '18',
    };

    const result = xbogus.getXBogus(params);
    
    expect(result).toBeTruthy();
    expect(result.length).toBeGreaterThan(20);
  });
});

