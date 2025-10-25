/**
 * 合集作品 API - 完全对照 Python mix.py 实现
 */

import { API, APIConfig } from './template.js';
import { Detail } from './detail-api.js';

export interface MixConfig extends APIConfig {
  mixId?: string;
  detailId?: string;
  cursor?: number | string;
  count?: number;
}

/**
 * Mix 类 - 对照 Python Mix 类
 */
export class Mix extends API {
  private mixTitle: string | null = null;
  private mixId?: string;
  private detailId?: string;
  private count: number;
  private detail?: Detail;

  constructor(config: MixConfig) {
    super(config);
    this.mixId = config.mixId;
    this.detailId = config.detailId;
    this.count = config.count || 12;
    this.cursor = config.cursor || 0;
    this.api = `${Mix['domain']}aweme/v1/web/mix/aweme/`;
    this.text = '合集作品数据';

    if (this.detailId) {
      this.detail = new Detail({
        detailId: this.detailId,
        cookie: this.cookie,
      });
    }
  }

  /**
   * 生成参数（对照 Python generate_params）
   */
  protected override generateParams(): Record<string, any> {
    return {
      ...super.generateParams(),
      mix_id: this.mixId,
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
    await this.getMixId();
    
    if (!this.mixId) {
      console.warn('获取合集 ID 失败');
      return this.response;
    }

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

  /**
   * 获取合集 ID（对照 Python __get_mix_id）
   */
  private async getMixId(): Promise<void> {
    if (!this.mixId && this.detail) {
      // 从作品详情中提取合集 ID
      const detailData = await this.detail.run();
      if (detailData && detailData.mix_info) {
        this.mixId = detailData.mix_info.mix_id;
      }
    }
  }
}

