/**
 * API 基础模板类 - 完全对照 Python template.py 实现
 */

import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { ABogus, XBogus } from '../core/index.js';
import { getConfig } from '../config/index.js';

/**
 * 抖音默认请求头
 */
export const DOUYIN_HEADERS: Record<string, string> = {
  'Accept': '*/*',
  'Accept-Encoding': '*/*',
  'Accept-Language': 'zh-SG,zh-CN;q=0.9,zh;q=0.8',
  'Content-Type': 'text/plain;charset=UTF-8',
  'Referer': 'https://www.douyin.com/',
};

export interface APIConfig {
  cookie?: string;
  proxy?: string;
  maxRetry?: number;
  timeout?: number;
}

/**
 * API 基础类（对照 Python API 类）
 */
export abstract class API {
  // 静态属性（对照 Python 类属性）
  protected static readonly domain: string = 'https://www.douyin.com/';
  protected static readonly shortDomain: string = 'https://www.iesdouyin.com/';
  protected static readonly referer = `${API.domain}?recommend=1`;

  // 实例属性（对照 Python __init__ 中的属性）
  protected headers: Record<string, string>;
  protected api: string = '';
  protected maxRetry: number;
  protected timeout: number;
  protected cookie: string;
  protected client: AxiosInstance;
  protected pages: number = 99999;
  protected cursor: number | string = 0;
  protected response: any[] = [];
  protected finished: boolean = false;
  protected text: string = '';
  
  // 加密算法实例
  protected ab: ABogus;
  protected xb: XBogus;
  
  // 配置实例
  protected config = getConfig();

  constructor(config: APIConfig = {}) {
    this.headers = { ...this.config.douyin.headers };
    this.maxRetry = config.maxRetry || 3;
    this.timeout = config.timeout || 10000;
    this.cookie = config.cookie || '';
    this.ab = new ABogus();
    this.xb = new XBogus();
    
    // 创建 axios 客户端
    this.client = axios.create({
      timeout: this.timeout,
      headers: this.headers,
    });

    this.setTempCookie(config.cookie);
  }

  /**
   * 设置临时 Cookie（对照 Python set_temp_cookie）
   */
  protected setTempCookie(cookie?: string): void {
    if (cookie) {
      this.headers['Cookie'] = cookie;
    }
  }

  /**
   * 生成请求参数（对照 Python generate_params）
   */
  protected generateParams(): Record<string, any> {
    return { ...this.config.douyin.baseParams };
  }

  /**
   * 生成 POST 数据（对照 Python generate_data）
   */
  protected generateData(...args: any[]): Record<string, any> {
    return {};
  }

  /**
   * 主运行方法（对照 Python run）
   */
  async run(options: {
    referer?: string;
    singlePage?: boolean;
    dataKey?: string;
    errorText?: string;
    cursor?: string;
    hasMore?: string;
    params?: () => Record<string, any>;
    data?: () => Record<string, any>;
    method?: 'GET' | 'POST';
    headers?: Record<string, string>;
  } = {}): Promise<any[]> {
    const {
      referer,
      singlePage = false,
      dataKey = '',
      errorText = '',
      cursor = 'cursor',
      hasMore = 'has_more',
      params = () => ({}),
      data = () => ({}),
      method = 'GET',
      headers,
    } = options;

    this.setReferer(referer);

    if (singlePage) {
      await this.runSingle({
        dataKey,
        errorText,
        cursor,
        hasMore,
        params,
        data,
        method,
        headers,
      });
    } else {
      await this.runBatch({
        dataKey,
        errorText,
        cursor,
        hasMore,
        params,
        data,
        method,
        headers,
      });
    }

    return this.response;
  }

  /**
   * 单页请求（对照 Python run_single）
   */
  protected async runSingle(options: {
    dataKey: string;
    errorText: string;
    cursor: string;
    hasMore: string;
    params?: () => Record<string, any>;
    data?: () => Record<string, any>;
    method: 'GET' | 'POST';
    headers?: Record<string, string>;
  }): Promise<void> {
    const { dataKey, errorText, cursor, hasMore, params, data, method, headers } = options;

    // 对照 Python: params() or self.generate_params()
    // 在 JavaScript 中空对象是 truthy，需要检查是否为空
    const paramsResult = params ? params() : {};
    const finalParams = Object.keys(paramsResult).length > 0 ? paramsResult : this.generateParams();
    
    const dataResult = data ? data() : {};
    const finalData = Object.keys(dataResult).length > 0 ? dataResult : this.generateData();

    const responseData = await this.requestData({
      url: this.api,
      params: finalParams,
      data: finalData,
      method,
      headers,
    });

    if (responseData) {
      this.checkResponse(responseData, dataKey, errorText, cursor, hasMore);
    } else {
      console.warn(`获取${this.text}失败`);
    }
  }

  /**
   * 批量请求（对照 Python run_batch）
   */
  protected async runBatch(options: {
    dataKey: string;
    errorText: string;
    cursor: string;
    hasMore: string;
    params?: () => Record<string, any>;
    data?: () => Record<string, any>;
    method: 'GET' | 'POST';
    headers?: Record<string, string>;
    callback?: () => Promise<void>;
  }): Promise<void> {
    const { dataKey, errorText, cursor, hasMore, params, data, method, headers, callback } = options;

    console.log(`正在获取${this.text}...`);
    
    while (!this.finished && this.pages > 0) {
      await this.runSingle({
        dataKey,
        errorText,
        cursor,
        hasMore,
        params,
        data,
        method,
        headers,
      });
      this.pages -= 1;
      
      if (callback) {
        await callback();
      }
    }
  }

  /**
   * 检查响应数据（对照 Python check_response）
   */
  protected checkResponse(
    dataDict: any,
    dataKey: string,
    errorText: string,
    cursor: string,
    hasMore: string
  ): void {
    try {
      const d = dataDict[dataKey];
      if (!d || (Array.isArray(d) && d.length === 0)) {
        console.info(errorText);
        this.finished = true;
      } else {
        this.cursor = dataDict[cursor];
        this.appendResponse(d);
        this.finished = !dataDict[hasMore];
      }
    } catch (error) {
      console.error(`数据解析失败: ${JSON.stringify(dataDict)}`);
      this.finished = true;
    }
  }

  /**
   * 设置 Referer（对照 Python set_referer）
   */
  protected setReferer(url?: string): void {
    this.headers['Referer'] = url || API.referer;
  }

  /**
   * 请求数据（对照 Python request_data）
   */
  protected async requestData(options: {
    url: string;
    params?: Record<string, any>;
    data?: Record<string, any>;
    method?: 'GET' | 'POST';
    headers?: Record<string, string>;
    encryption?: string;
  }): Promise<any> {
    const {
      url,
      params = {},
      data = {},
      method = 'GET',
      headers,
      encryption = 'GET',
    } = options;

    // 处理 URL 参数（添加签名）
    this.dealUrlParams(params, encryption);

    if (method === 'GET') {
      return await this.requestDataGet(url, params, headers || this.headers);
    } else if (method === 'POST') {
      return await this.requestDataPost(url, params, data, headers || this.headers);
    } else {
      throw new Error(`尚未支持的请求方法 ${method}`);
    }
  }

  /**
   * GET 请求（对照 Python __request_data_get）
   */
  protected async requestDataGet(
    url: string,
    params: Record<string, any>,
    headers: Record<string, string>
  ): Promise<any> {
    this.recordRequestMessages(url, params, null, headers);
    
    try {
      const response = await this.client.get(url, {
        params,
        headers,
      });
      return this.returnResponse(response);
    } catch (error) {
      console.error('GET 请求失败:', error);
      return null;
    }
  }

  /**
   * POST 请求（对照 Python __request_data_post）
   */
  protected async requestDataPost(
    url: string,
    params: Record<string, any>,
    data: Record<string, any>,
    headers: Record<string, string>
  ): Promise<any> {
    this.recordRequestMessages(url, params, data, headers);
    
    try {
      const response = await this.client.post(url, data, {
        params,
        headers,
      });
      return this.returnResponse(response);
    } catch (error) {
      console.error('POST 请求失败:', error);
      return null;
    }
  }

  /**
   * 返回响应（对照 Python __return_response）
   */
  protected returnResponse(response: any): any {
    console.log(`Response URL: ${response.config.url}`, false);
    console.log(`Response Code: ${response.status}`, false);
    
    if (response.status !== 200) {
      console.error(`请求失败，响应码 ${response.status}`);
      return null;
    }
    
    return response.data;
  }

  /**
   * 记录请求消息（对照 Python __record_request_messages）
   */
  protected recordRequestMessages(
    url: string,
    params: Record<string, any> | null,
    data: Record<string, any> | null,
    headers: Record<string, string>
  ): void {
    console.log(`URL: ${url}`, false);
    console.log(`Params: ${JSON.stringify(params)}`, false);
    console.log(`Data: ${JSON.stringify(data)}`, false);
    
    // 脱敏处理，不记录 Cookie
    const desensitize = Object.fromEntries(
      Object.entries(headers).filter(([k]) => k !== 'Cookie')
    );
    console.log(`Headers: ${JSON.stringify(desensitize)}`, false);
  }

  /**
   * 处理 URL 参数（对照 Python deal_url_params）
   * 抖音 API：只添加 a_bogus
   */
  protected dealUrlParams(params: Record<string, any>, method: string = 'GET'): void {
    if (params && Object.keys(params).length > 0) {
      params['a_bogus'] = this.ab.getValue(params, method);
    }
  }

  /**
   * 总结作品数量（对照 Python summary_works）
   */
  summaryWorks(): void {
    console.info(`共获取到 ${this.response.length} 个${this.text}`);
  }

  /**
   * 追加响应数据（对照 Python append_response）
   */
  protected appendResponse(
    data: any[],
    start?: number,
    end?: number
  ): void {
    const slicedData = data.slice(start, end);
    for (const item of slicedData) {
      this.response.push(item);
    }
  }

  /**
   * 获取响应数据
   */
  getResponse(): any[] {
    return this.response;
  }
}

/**
 * TikTok API 类（对照 Python APITikTok）
 */
export class APITikTok extends API {
  protected static override readonly domain = 'https://www.tiktok.com/';
  protected static override readonly shortDomain = '';
  protected static override readonly referer = APITikTok.domain;

  /**
   * TikTok 的 deal_url_params 使用 X-Bogus 而非 a_bogus
   */
  protected override dealUrlParams(params: Record<string, any>, method: string = 'GET'): void {
    if (params && Object.keys(params).length > 0) {
      params['X-Bogus'] = this.xb.getXBogus(
        params,
        8, // TikTok 默认使用 8
        this.headers['User-Agent'] || this.config.douyin.userAgent
      );
    }
  }
}

