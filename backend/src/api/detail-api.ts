/**
 * 作品详情 API - 完全对照 Python detail.py 实现
 */

import { API, APIConfig } from './template.js';

export interface DetailConfig extends APIConfig {
  detailId: string;
}

/**
 * Detail 类 - 对照 Python Detail 类
 */
export class Detail extends API {
  private detailId: string;

  constructor(config: DetailConfig) {
    super(config);
    this.detailId = config.detailId;
    this.api = `${Detail['domain']}aweme/v1/web/aweme/detail/`;
    this.text = '作品数据';
  }

  /**
   * 生成参数（对照 Python generate_params）
   */
  protected override generateParams(): Record<string, any> {
    return {
      ...super.generateParams(),
      aweme_id: this.detailId,
      version_code: '190500',
      version_name: '19.5.0',
    };
  }

  /**
   * 运行（对照 Python run）
   */
  override async run(options: {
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
  } = {}): Promise<any> {
    // 设置默认 referer
    this.setReferer(`${Detail['domain']}video/${this.detailId}`);

    const opts = {
      singlePage: true,
      dataKey: 'aweme_detail',
      errorText: `作品 ${this.detailId} 获取数据失败`,
      cursor: 'cursor',
      hasMore: 'has_more',
      method: 'GET' as const,
      ...options,
    };

    await super.run(opts);
    // 返回单个对象而不是数组
    return this.response.length > 0 ? this.response[0] : null;
  }

  /**
   * 检查响应（对照 Python check_response）
   */
  protected override checkResponse(
    dataDict: any,
    dataKey: string,
    errorText: string,
    cursor: string,
    hasMore: string
  ): void {
    try {
      const d = dataDict[dataKey];
      if (!d) {
        console.info(errorText);
      } else {
        // 对照 Python: self.response = d
        // 在 TypeScript 中，response 是数组，所以将单个对象放入数组
        this.response = [d];
      }
    } catch (error) {
      console.error(`数据解析失败，请告知作者处理: ${JSON.stringify(dataDict)}`);
    }
  }
}

