/**
 * msToken 生成器 - 移植自 Python
 */

import { randomString } from '../utils/index.js';

const DIGITS = '0123456789';
const UPPERCASE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWERCASE = 'abcdefghijklmnopqrstuvwxyz';

export class MsToken {
  static readonly NAME = 'msToken';

  /**
   * 生成假的 msToken（随机字符串）
   * @param key token 键名
   * @param size token 长度
   */
  static getFakeMsToken(key = 'msToken', size = 156): Record<string, string> {
    const baseStr = DIGITS + UPPERCASE + LOWERCASE;
    const token = randomString(size, baseStr);
    return { [key]: token };
  }

  /**
   * 生成 msToken
   * 注意：这是简化版本，使用随机字符串
   * 真实的 msToken 需要调用字节跳动的 API
   */
  static generate(size = 156): string {
    const baseStr = DIGITS + UPPERCASE + LOWERCASE;
    return randomString(size, baseStr);
  }
}

export class MsTokenTikTok extends MsToken {
  // TikTok 版本的 MsToken，当前实现相同
}

// 导出工厂函数
export function createMsToken(): string {
  return MsToken.generate();
}

export function createMsTokenTikTok(): string {
  return MsTokenTikTok.generate();
}

