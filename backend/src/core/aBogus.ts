/**
 * aBogus 加密算法 - 移植自 Python
 * 使用 SM3 哈希算法和 RC4 加密
 */

import smCrypto from 'sm-crypto';

export class ABogus {
  private static readonly filter = /%([0-9A-F]{2})/g;
  private static readonly arguments = [0, 1, 14];
  private static readonly uaKey = '\u0000\u0001\u000e';
  private static readonly endString = 'cus';
  private static readonly version = [1, 0, 1, 5];
  private static readonly browser = '1536|742|1536|864|0|0|0|0|1536|864|1536|864|1536|742|24|24|Win32';
  private static readonly reg = [
    1937774191, 1226093241, 388252375, 3666478592,
    2842636476, 372324522, 3817729613, 2969243214,
  ];
  private static readonly str = {
    s0: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=',
    s1: 'Dkdpgh4ZKsQB80/Mfvw36XI1R25+WUAlEi7NLboqYTOPuzmFjJnryx9HVGcaStCe=',
    s2: 'Dkdpgh4ZKsQB80/Mfvw36XI1R25-WUAlEi7NLboqYTOPuzmFjJnryx9HVGcaStCe=',
    s3: 'ckdp1h4ZKsUB80/Mfvw36XIgR25+WQAlEi7NLboqYTOPuzmFjJnryx9HVGDaStCe',
    s4: 'Dkdpgh2ZmsQB80/MfvV36XI1R45-WUAlEixNLwoqYTOPuzKFjJnry79HbGcaStCe',
  };

  private chunk: number[] = [];
  private size = 0;
  private reg: number[];
  private uaCode: number[];
  private browser: string;
  private browserLen: number;
  private browserCode: number[];

  constructor(platform?: string) {
    this.reg = [...ABogus.reg];
    // 预设的 UA 编码
    this.uaCode = [
      34, 167, 211, 143, 231, 217, 33, 244,
      208, 33, 142, 226, 219, 0, 182, 214,
      50, 32, 197, 93, 75, 3, 223, 172,
      226, 95, 80, 143, 61, 49, 216, 112
    ];
    this.browser = platform ? ABogus.generateBrowserInfo(platform) : ABogus.browser;
    this.browserLen = this.browser.length;
    this.browserCode = ABogus.charCodeAt(this.browser);
  }

  /**
   * 生成随机列表
   */
  private static randomList(
    a: number | null = null,
    b = 170,
    c = 85,
    d = 0,
    e = 0,
    f = 0,
    g = 0
  ): number[] {
    const r = a !== null ? a : Math.random() * 10000;
    const v = [r, Math.floor(r) & 255, Math.floor(r) >> 8];
    
    const result: number[] = [];
    result.push((v[1] & b) | d);
    result.push((v[1] & c) | e);
    result.push((v[2] & b) | f);
    result.push((v[2] & c) | g);
    
    return result;
  }

  static list1(randomNum?: number, a = 170, b = 85, c = 45): number[] {
    return this.randomList(randomNum, a, b, 1, 2, 5, c & a);
  }

  static list2(randomNum?: number, a = 170, b = 85): number[] {
    return this.randomList(randomNum, a, b, 1, 0, 0, 0);
  }

  static list3(randomNum?: number, a = 170, b = 85): number[] {
    return this.randomList(randomNum, a, b, 1, 0, 5, 0);
  }

  /**
   * 从字符编码创建字符串
   */
  private static fromCharCode(...args: number[]): string {
    return String.fromCharCode(...args);
  }

  /**
   * 生成字符串 1
   */
  private static generateString1(
    randomNum1?: number,
    randomNum2?: number,
    randomNum3?: number
  ): string {
    return (
      this.fromCharCode(...this.list1(randomNum1)) +
      this.fromCharCode(...this.list2(randomNum2)) +
      this.fromCharCode(...this.list3(randomNum3))
    );
  }

  /**
   * SM3 哈希转数组
   */
  private static sm3ToArray(data: string | number[]): number[] {
    let bytes: Buffer;
    
    if (typeof data === 'string') {
      bytes = Buffer.from(data, 'utf-8');
    } else {
      bytes = Buffer.from(data);
    }

    // 使用 sm-crypto 的 sm3 函数
    const hash = smCrypto.sm3(Array.from(bytes));
    
    // 将十六进制字符串转换为数组
    const result: number[] = [];
    for (let i = 0; i < hash.length; i += 2) {
      result.push(parseInt(hash.substr(i, 2), 16));
    }
    return result;
  }

  /**
   * 生成方法编码
   */
  private generateMethodCode(method = 'GET'): number[] {
    return ABogus.sm3ToArray(
      ABogus.sm3ToArray(method + ABogus.endString)
    );
  }

  /**
   * 生成参数编码
   */
  private generateParamsCode(params: string): number[] {
    return ABogus.sm3ToArray(
      ABogus.sm3ToArray(params + ABogus.endString)
    );
  }

  /**
   * list_4 函数
   */
  private static list4(
    a: number, b: number, c: number, d: number,
    e: number, f: number, g: number, h: number,
    i: number, j: number, k: number, m: number,
    n: number, o: number, p: number, q: number, r: number
  ): number[] {
    return [
      44, a, 0, 0, 0, 0, 24, b, n, 0, c, d, 0, 0, 0, 1, 0, 239,
      e, o, f, g, 0, 0, 0, 0, h, 0, 0, 14, i, j, 0, k, m, 3, p, 1, q, 1, r, 0, 0, 0
    ];
  }

  /**
   * 生成字符串 2 列表
   */
  private generateString2List(
    urlParams: string,
    method = 'GET',
    startTime = 0,
    endTime = 0
  ): number[] {
    const actualStartTime = startTime || Date.now();
    const actualEndTime = endTime || (actualStartTime + Math.floor(Math.random() * 5) + 4);
    
    const paramsArray = this.generateParamsCode(urlParams);
    const methodArray = this.generateMethodCode(method);

    return ABogus.list4(
      (actualEndTime >> 24) & 255,
      paramsArray[21],
      this.uaCode[23],
      (actualEndTime >> 16) & 255,
      paramsArray[22],
      this.uaCode[24],
      (actualEndTime >> 8) & 255,
      (actualEndTime >> 0) & 255,
      (actualStartTime >> 24) & 255,
      (actualStartTime >> 16) & 255,
      (actualStartTime >> 8) & 255,
      (actualStartTime >> 0) & 255,
      methodArray[21],
      methodArray[22],
      Math.floor(actualEndTime / 256 / 256 / 256 / 256) >> 0,
      Math.floor(actualStartTime / 256 / 256 / 256 / 256) >> 0,
      this.browserLen
    );
  }

  /**
   * 结束校验数
   */
  private static endCheckNum(a: number[]): number {
    let r = 0;
    for (const i of a) {
      r ^= i;
    }
    return r;
  }

  /**
   * RC4 加密
   */
  private static rc4Encrypt(plaintext: string, key: string): string {
    const s = Array.from({ length: 256 }, (_, i) => i);
    let j = 0;

    for (let i = 0; i < 256; i++) {
      j = (j + s[i] + key.charCodeAt(i % key.length)) % 256;
      [s[i], s[j]] = [s[j], s[i]];
    }

    let i = 0;
    j = 0;
    const cipher: string[] = [];

    for (let k = 0; k < plaintext.length; k++) {
      i = (i + 1) % 256;
      j = (j + s[i]) % 256;
      [s[i], s[j]] = [s[j], s[i]];
      const t = (s[i] + s[j]) % 256;
      cipher.push(String.fromCharCode(s[t] ^ plaintext.charCodeAt(k)));
    }

    return cipher.join('');
  }

  /**
   * 生成字符串 2
   */
  private generateString2(
    urlParams: string,
    method = 'GET',
    startTime = 0,
    endTime = 0
  ): string {
    const a = this.generateString2List(urlParams, method, startTime, endTime);
    const e = ABogus.endCheckNum(a);
    a.push(...this.browserCode);
    a.push(e);
    return ABogus.rc4Encrypt(ABogus.fromCharCode(...a), 'y');
  }

  /**
   * 生成结果
   */
  private static generateResult(s: string, e = 's4'): string {
    const r: string[] = [];
    const strSet = ABogus.str[e as keyof typeof ABogus.str];

    for (let i = 0; i < s.length; i += 3) {
      let n: number;
      
      if (i + 2 < s.length) {
        n = (s.charCodeAt(i) << 16) | (s.charCodeAt(i + 1) << 8) | s.charCodeAt(i + 2);
      } else if (i + 1 < s.length) {
        n = (s.charCodeAt(i) << 16) | (s.charCodeAt(i + 1) << 8);
      } else {
        n = s.charCodeAt(i) << 16;
      }

      const shifts = [18, 12, 6, 0];
      const masks = [0xFC0000, 0x03F000, 0x0FC0, 0x3F];

      for (let j = 0; j < 4; j++) {
        if (shifts[j] === 6 && i + 1 >= s.length) break;
        if (shifts[j] === 0 && i + 2 >= s.length) break;
        r.push(strSet[(n & masks[j]) >> shifts[j]]);
      }
    }

    const padding = (4 - (r.length % 4)) % 4;
    r.push('='.repeat(padding));
    return r.join('');
  }

  /**
   * 解码字符串
   */
  private static decodeString(urlString: string): string {
    return urlString.replace(ABogus.filter, (_, hex) => {
      return String.fromCharCode(parseInt(hex, 16));
    });
  }

  /**
   * 字符串转字符编码数组
   */
  private static charCodeAt(s: string): number[] {
    return Array.from(s, char => char.charCodeAt(0));
  }

  /**
   * 生成浏览器信息
   */
  private static generateBrowserInfo(platform = 'Win32'): string {
    const innerWidth = Math.floor(Math.random() * (1920 - 1280 + 1)) + 1280;
    const innerHeight = Math.floor(Math.random() * (1080 - 720 + 1)) + 720;
    const outerWidth = Math.floor(Math.random() * (1920 - innerWidth + 1)) + innerWidth;
    const outerHeight = Math.floor(Math.random() * (1080 - innerHeight + 1)) + innerHeight;
    const screenX = 0;
    const screenY = Math.random() > 0.5 ? 30 : 0;
    
    const valueList = [
      innerWidth, innerHeight, outerWidth, outerHeight,
      screenX, screenY, 0, 0, outerWidth, outerHeight,
      outerWidth, outerHeight, innerWidth, innerHeight,
      24, 24, platform,
    ];
    
    return valueList.join('|');
  }

  /**
   * 获取 a-bogus 签名值
   * @param urlParams URL 参数（字符串或对象）
   * @param method HTTP 方法（默认 GET）
   * @param startTime 开始时间戳
   * @param endTime 结束时间戳
   * @param randomNum1 随机数 1
   * @param randomNum2 随机数 2
   * @param randomNum3 随机数 3
   */
  getValue(
    urlParams: Record<string, string | number> | string,
    method = 'GET',
    startTime = 0,
    endTime = 0,
    randomNum1?: number,
    randomNum2?: number,
    randomNum3?: number
  ): string {
    const string1 = ABogus.generateString1(randomNum1, randomNum2, randomNum3);
    
    let paramsString: string;
    if (typeof urlParams === 'string') {
      paramsString = urlParams;
    } else {
      paramsString = Object.entries(urlParams)
        .map(([key, value]) => {
          const encodedKey = encodeURIComponent(key);
          const encodedValue = encodeURIComponent(String(value));
          return `${encodedKey}=${encodedValue}`;
        })
        .join('&');
    }

    const string2 = this.generateString2(paramsString, method, startTime, endTime);
    const string = string1 + string2;

    return ABogus.generateResult(string, 's4');
  }
}

// 导出工厂函数
export function createABogus(platform?: string): ABogus {
  return new ABogus(platform);
}

