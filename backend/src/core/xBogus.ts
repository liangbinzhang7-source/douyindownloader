/**
 * xBogus 加密算法 - 移植自 Python
 * 用于抖音/TikTok API 请求签名
 */

import crypto from 'crypto';
import { getConfig } from '../config/index.js';

export class XBogus {
  private static readonly string = 'Dkdpgh4ZKsQB80/Mfvw36XI1R25-WUAlEi7NLboqYTOPuzmFjJnryx9HVGcaStCe=';
  
  private static readonly array: (number | null)[] = [
    ...Array(48).fill(null),
    ...Array.from({ length: 10 }, (_, i) => i),
    ...Array(39).fill(null),
    ...Array.from({ length: 6 }, (_, i) => i + 10)
  ];
  
  private static readonly canvas = 3873194319;

  /**
   * 打乱数组
   */
  private static disturbArray(
    a: number, b: number, e: number, d: number, c: number, f: number,
    t: number, n: number, o: number, i: number, r: number, _: number,
    x: number, u: number, s: number, l: number, v: number, h: number, g: number
  ): number[] {
    const array = new Array(19);
    array[0] = a; array[10] = b;
    array[1] = e; array[11] = d;
    array[2] = c; array[12] = f;
    array[3] = t; array[13] = n;
    array[4] = o; array[14] = i;
    array[5] = r; array[15] = _;
    array[6] = x; array[16] = u;
    array[7] = s; array[17] = l;
    array[8] = v; array[18] = h;
    array[9] = g;
    return array;
  }

  /**
   * 生成乱码字符串 1
   */
  private static generateGarbled1(
    a: number, b: number, e: number, d: number, c: number, f: number,
    t: number, n: number, o: number, i: number, r: number, _: number,
    x: number, u: number, s: number, l: number, v: number, h: number, g: number
  ): string {
    const array = new Array(19);
    array[0] = a; array[1] = r; array[2] = b; array[3] = _;
    array[4] = e; array[5] = x; array[6] = d; array[7] = u;
    array[8] = c; array[9] = s; array[10] = f; array[11] = l;
    array[12] = t; array[13] = v; array[14] = n; array[15] = h;
    array[16] = o; array[17] = g; array[18] = i;
    return array.map(n => String.fromCharCode(n)).join('');
  }

  /**
   * 生成数字数组
   */
  private static generateNum(text: string): number[] {
    const result: number[] = [];
    for (let i = 0; i < 21; i += 3) {
      const num = (text.charCodeAt(i) << 16) | 
                  (text.charCodeAt(i + 1) << 8) | 
                  text.charCodeAt(i + 2);
      result.push(num);
    }
    return result;
  }

  /**
   * 生成乱码字符串 2
   */
  private static generateGarbled2(a: number, b: number, c: string): string {
    return String.fromCharCode(a) + String.fromCharCode(b) + c;
  }

  /**
   * 生成乱码字符串 3 (RC4加密)
   */
  private static generateGarbled3(a: string, b: string): string {
    const d = Array.from({ length: 256 }, (_, i) => i);
    let c = 0;
    let f = '';

    // KSA (Key Scheduling Algorithm)
    for (let bIdx = 0; bIdx < 256; bIdx++) {
      c = (c + d[bIdx] + a.charCodeAt(bIdx % a.length)) % 256;
      [d[bIdx], d[c]] = [d[c], d[bIdx]];
    }

    // PRGA (Pseudo-Random Generation Algorithm)
    let t = 0;
    c = 0;
    for (let bIdx = 0; bIdx < b.length; bIdx++) {
      t = (t + 1) % 256;
      c = (c + d[t]) % 256;
      [d[t], d[c]] = [d[c], d[t]];
      f += String.fromCharCode(b.charCodeAt(bIdx) ^ d[(d[t] + d[c]) % 256]);
    }

    return f;
  }

  /**
   * 计算 MD5
   */
  private calculateMd5(input: string | number[]): string {
    let array: number[];
    
    if (typeof input === 'string') {
      array = this.md5ToArray(input);
    } else {
      array = input;
    }

    const hash = crypto.createHash('md5');
    hash.update(Buffer.from(array));
    return hash.digest('hex');
  }

  /**
   * MD5 字符串转数组
   */
  private md5ToArray(md5Str: string): number[] {
    if (md5Str.length > 32) {
      return Array.from(md5Str, char => char.charCodeAt(0));
    }

    const result: number[] = [];
    for (let i = 0; i < md5Str.length; i += 2) {
      const high = XBogus.array[md5Str.charCodeAt(i)] as number;
      const low = XBogus.array[md5Str.charCodeAt(i + 1)] as number;
      result.push((high << 4) | low);
    }
    return result;
  }

  /**
   * 处理 URL 路径
   */
  private processUrlPath(urlPath: string): number[] {
    const md5_1 = this.calculateMd5(urlPath);
    const array_1 = this.md5ToArray(md5_1);
    const md5_2 = this.calculateMd5(array_1);
    return this.md5ToArray(md5_2);
  }

  /**
   * 生成字符串
   */
  private generateStr(num: number): string {
    const stringArray = [
      (num & 16515072) >> 18,
      (num & 258048) >> 12,
      (num & 4032) >> 6,
      (num & 63) >> 0
    ];
    return stringArray.map(i => XBogus.string[i]).join('');
  }

  /**
   * 处理 User-Agent
   */
  private static handleUa(a: string, b: Buffer): Buffer {
    const d = Array.from({ length: 256 }, (_, i) => i);
    let c = 0;
    const result = Buffer.alloc(b.length);

    // KSA
    for (let i = 0; i < 256; i++) {
      c = (c + d[i] + a.charCodeAt(i % a.length)) % 256;
      [d[i], d[c]] = [d[c], d[i]];
    }

    // PRGA
    let t = 0;
    c = 0;
    for (let i = 0; i < b.length; i++) {
      t = (t + 1) % 256;
      c = (c + d[t]) % 256;
      [d[t], d[c]] = [d[c], d[t]];
      result[i] = b[i] ^ d[(d[t] + d[c]) % 256];
    }

    return result;
  }

  /**
   * 生成 UA 数组
   */
  private generateUaArray(userAgent: string, params: number): number[] {
    const uaKey = ['\u0000', '\u0001', String.fromCharCode(params)].join('');
    const value = XBogus.handleUa(uaKey, Buffer.from(userAgent, 'utf-8'));
    const encoded = value.toString('base64');
    const hash = crypto.createHash('md5').update(encoded).digest();
    return Array.from(hash);
  }

  /**
   * 生成 X-Bogus
   */
  private generateXBogus(
    query: number[],
    params: number,
    userAgent: string,
    timestamp: number
  ): string {
    const uaArray = this.generateUaArray(userAgent, params);
    
    const array: (number | null)[] = [
      64,
      0.00390625,
      1,
      params,
      query[query.length - 2],
      query[query.length - 1],
      69,
      63,
      uaArray[uaArray.length - 2],
      uaArray[uaArray.length - 1],
      (timestamp >> 24) & 255,
      (timestamp >> 16) & 255,
      (timestamp >> 8) & 255,
      (timestamp >> 0) & 255,
      (XBogus.canvas >> 24) & 255,
      (XBogus.canvas >> 16) & 255,
      (XBogus.canvas >> 8) & 255,
      (XBogus.canvas >> 0) & 255,
      null,
    ];

    let zero = 0;
    for (let i = 0; i < array.length - 1; i++) {
      let val = array[i];
      if (typeof val === 'number' && val !== Math.floor(val)) {
        val = Math.floor(val);
      }
      zero ^= val as number;
    }
    array[array.length - 1] = zero;

    const disturbedArray = XBogus.disturbArray(...(array as [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number]));
    const garbled = XBogus.generateGarbled1(...(disturbedArray as [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number]));
    
    const garbled2 = XBogus.generateGarbled2(
      2,
      255,
      XBogus.generateGarbled3('ÿ', garbled)
    );

    return XBogus.generateNum(garbled2)
      .map(n => this.generateStr(n))
      .join('');
  }

  /**
   * 获取 X-Bogus 签名
   * @param query URL 查询参数对象
   * @param params 参数（默认 8）
   * @param userAgent User-Agent 字符串
   * @param testTime 测试用时间戳（可选）
   */
  getXBogus(
    query: Record<string, string | number>,
    params: number = 8,
    userAgent: string = getConfig().douyin.userAgent,
    testTime?: number
  ): string {
    const timestamp = testTime || Math.floor(Date.now() / 1000);
    
    // 构建查询字符串
    const queryString = Object.entries(query)
      .map(([key, value]) => {
        const encodedKey = encodeURIComponent(key);
        const encodedValue = encodeURIComponent(String(value));
        return `${encodedKey}=${encodedValue}`;
      })
      .join('&');

    const processedQuery = this.processUrlPath(queryString);
    return this.generateXBogus(processedQuery, params, userAgent, timestamp);
  }
}

/**
 * TikTok 版本的 XBogus（当前实现相同）
 */
export class XBogusTikTok extends XBogus {}

// 导出工厂函数
export function createXBogus(): XBogus {
  return new XBogus();
}

export function createXBogusTikTok(): XBogusTikTok {
  return new XBogusTikTok();
}

