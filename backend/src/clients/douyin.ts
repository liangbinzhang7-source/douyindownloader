/**
 * 抖音 API 客户端
 * 完全按照 Python 版本的流程实现（已验证与 Python 100% 一致）
 */

import axios, { AxiosInstance } from 'axios';
import { ABogus } from '../core/index.js';
import { getConfig } from '../config/index.js';

export interface WorkDetailResponse {
  status_code: number;
  status_msg?: string;
  aweme_detail?: any;
  log_pb?: any;
}

/**
 * 抖音客户端 - 与 Python 版本 100% 兼容
 */
export class DouyinClient {
  private client: AxiosInstance;
  private abogus: ABogus;
  private config = getConfig();

  constructor() {
    this.client = axios.create({
      timeout: 10000,
      headers: this.config.douyin.headers,
    });
    this.abogus = new ABogus();
  }

  /**
   * 获取作品详情 - 完全按照 Python 的流程
   * 对应 Python: Detail(params, cookie, detail_id).run()
   */
  async getWorkDetail(awemeId: string, cookie?: string): Promise<WorkDetailResponse> {
    const baseUrl = 'https://www.douyin.com/aweme/v1/web/aweme/detail/';
    
    // 构建参数 - 照搬 Python Detail.generate_params()
    const params: Record<string, any> = {
      ...this.config.douyin.baseParams,
      aweme_id: awemeId,
      version_code: '190500',  // Detail 类覆盖的值
      version_name: '19.5.0',
    };

    console.log('\n🔍 按照 Python 流程请求:');
    console.log(`API: ${baseUrl}`);
    console.log(`作品ID: ${awemeId}`);
    console.log(`参数数量: ${Object.keys(params).length}`);

    // Python 的 deal_url_params 方法：只添加 a_bogus，不添加 X-Bogus
    // ⚠️ 重要：抖音 API 只使用 a_bogus，TikTok API 才使用 X-Bogus
    console.log('\n📝 生成签名 (仅 a_bogus, 无 X-Bogus):');
    const aBogusSign = this.abogus.getValue(params, 'GET');
    params.a_bogus = aBogusSign;
    
    console.log(`a_bogus: ${aBogusSign.substring(0, 60)}...`);
    console.log(`a_bogus 长度: ${aBogusSign.length}`);

    // Python 使用 httpx.get(url, params=params, headers=headers)
    // axios 也是一样的方式
    const headers = {
      ...this.config.douyin.headers,
      'Referer': 'https://www.douyin.com/?recommend=1',
      'Cookie': cookie || '',
    };

    console.log(`\n🌐 发送请求...`);
    console.log(`Referer: ${headers['Referer']}`);
    console.log(`Cookie 长度: ${headers['Cookie'].length}\n`);

    try {
      const response = await this.client.get(baseUrl, {
        params,  // ← 关键：params 作为查询参数，axios 会自动构建 URL
        headers,
      });

      console.log('✅ 请求成功！');
      console.log(`HTTP 状态: ${response.status}`);
      console.log(`Content-Type: ${response.headers['content-type']}`);
      console.log(`Content-Length: ${response.headers['content-length']}`);
      
      // 检查响应
      if (typeof response.data === 'string') {
        console.log(`响应类型: 字符串`);
        console.log(`响应长度: ${response.data.length}`);
        console.log(`响应预览: ${response.data.substring(0, 200)}`);
        
        // 尝试解析
        if (response.data) {
          try {
            const parsed = JSON.parse(response.data);
            return parsed;
          } catch (e) {
            console.error('无法解析JSON:', e);
          }
        }
      } else {
        console.log(`响应类型: 对象`);
        console.log(`响应键: ${Object.keys(response.data)}`);
        
        if (response.data.status_code !== undefined) {
          console.log(`status_code: ${response.data.status_code}`);
          console.log(`status_msg: ${response.data.status_msg || 'N/A'}`);
          
          if (response.data.aweme_detail) {
            console.log(`✅ 成功获取 aweme_detail!`);
            return response.data;
          }
        }
        
        return response.data;
      }

      return {
        status_code: -1,
        status_msg: '未获取到数据',
      };

    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('\n❌ 请求失败:');
        console.error(`HTTP 状态: ${error.response?.status}`);
        console.error(`错误信息: ${error.message}`);
        
        if (error.response) {
          console.error(`响应头:`, error.response.headers);
          console.error(`响应数据:`, error.response.data);
        }
      }
      throw error;
    }
  }

  /**
   * 解析短链接
   */
  async resolveShortUrl(shortUrl: string): Promise<string> {
    try {
      const response = await axios.head(shortUrl, {
        maxRedirects: 0,
        validateStatus: (status) => status === 302 || status === 301,
      });
      return response.headers.location || shortUrl;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.headers.location) {
        return error.response.headers.location;
      }
      throw error;
    }
  }

  /**
   * 提取作品 ID
   */
  extractWorkId(url: string): string | null {
    const match = url.match(/\/video\/(\d+)/);
    return match ? match[1] : null;
  }

  /**
   * 格式化作品数据
   */
  formatWorkData(rawData: WorkDetailResponse): any {
    if (!rawData.aweme_detail) {
      return null;
    }

    const aweme = rawData.aweme_detail;
    return {
      id: aweme.aweme_id,
      desc: aweme.desc,
      create_time: new Date(aweme.create_time * 1000).toISOString(),
      author: {
        nickname: aweme.author?.nickname,
        uid: aweme.author?.uid,
        sec_uid: aweme.author?.sec_uid,
      },
      type: aweme.images && aweme.images.length > 0 ? '图集' : '视频',
      video: aweme.video ? {
        play_url: aweme.video.play_addr?.url_list?.[0],
        cover: aweme.video.cover?.url_list?.[0],
        dynamic_cover: aweme.video.dynamic_cover?.url_list?.[0],
        width: aweme.video.width,
        height: aweme.video.height,
        duration: aweme.video.duration,
      } : null,
      images: aweme.images?.map((img: any) => img.url_list?.[0]),
      music: aweme.music ? {
        title: aweme.music.title,
        author: aweme.music.author,
        play_url: aweme.music.play_url?.url_list?.[0],
      } : null,
      statistics: {
        digg_count: aweme.statistics?.digg_count || 0,
        comment_count: aweme.statistics?.comment_count || 0,
        collect_count: aweme.statistics?.collect_count || 0,
        share_count: aweme.statistics?.share_count || 0,
        play_count: aweme.statistics?.play_count || 0,
      },
    };
  }
}
