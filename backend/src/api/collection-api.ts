/**
 * 收藏作品 API - 完全对照 Python collection.py 实现
 */

import { API, APIConfig } from './template.js';

export interface CollectionConfig extends APIConfig {
  collectionId: string;
  cursor?: number | string;
  count?: number;
}

/**
 * Collection 类 - 对照 Python Collection 类
 */
export class Collection extends API {
  private collectionId: string;
  private count: number;

  constructor(config: CollectionConfig) {
    super(config);
    this.collectionId = config.collectionId;
    this.cursor = config.cursor || 0;
    this.count = config.count || 10;
    this.api = `${Collection['domain']}aweme/v1/web/collects/list/`;
    this.text = '收藏作品数据';
  }

  /**
   * 生成参数（对照 Python generate_params）
   */
  protected override generateParams(): Record<string, any> {
    return {
      ...super.generateParams(),
      collection_id: this.collectionId,
      cursor: this.cursor,
      count: this.count,
      version_code: '170400',
      version_name: '17.4.0',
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
  } = {}): Promise<any[]> {
    const opts = {
      singlePage: false,
      dataKey: 'aweme_list',
      errorText: `获取${this.text}失败`,
      cursor: 'cursor',
      hasMore: 'has_more',
      method: 'GET' as const,
      ...options,
    };

    return await super.run(opts);
  }
}

