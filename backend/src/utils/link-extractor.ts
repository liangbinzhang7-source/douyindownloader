/**
 * 链接提取器 - 完全对照 Python link/extractor.py 实现
 */

import axios from 'axios';

/**
 * Extractor 类 - 对照 Python Extractor 类
 */
export class Extractor {
  // 正则表达式（对照 Python 的 compile 定义）
  private static readonly accountLink = /\S*?https:\/\/www\.douyin\.com\/user\/([A-Za-z0-9_-]+)(?:\S*?\bmodal_id=(\d{19}))?/;
  private static readonly accountShare = /\S*?https:\/\/www\.iesdouyin\.com\/share\/user\/(\S*?)\?\S*?/;
  
  private static readonly detailId = /\b(\d{19})\b/;
  private static readonly detailLink = /\S*?https:\/\/www\.douyin\.com\/(?:video|note|slides)\/([0-9]{19})\S*?/;
  private static readonly detailShare = /\S*?https:\/\/www\.iesdouyin\.com\/share\/(?:video|note|slides)\/([0-9]{19})\/\S*?/;
  private static readonly detailSearch = /\S*?https:\/\/www\.douyin\.com\/search\/\S+?modal_id=(\d{19})\S*?/;
  private static readonly detailDiscover = /\S*?https:\/\/www\.douyin\.com\/discover\S*?modal_id=(\d{19})\S*?/;
  
  private static readonly mixLink = /\S*?https:\/\/www\.douyin\.com\/collection\/(\d{19})\S*?/;
  private static readonly mixShare = /\S*?https:\/\/www\.iesdouyin\.com\/share\/mix\/detail\/(\d{19})\/\S*?/;
  
  private static readonly liveLink = /\S*?https:\/\/live\.douyin\.com\/([0-9]+)\S*?/;
  private static readonly liveLinkSelf = /\S*?https:\/\/www\.douyin\.com\/follow\?webRid=(\d+)\S*?/;
  private static readonly liveLinkShare = /\S*?https:\/\/webcast\.amemv\.com\/douyin\/webcast\/reflow\/\S+/;
  
  private static readonly channelLink = /\S*?https:\/\/www\.douyin\.com\/channel\/\d+?\?modal_id=(\d{19})\S*?/;

  /**
   * 运行提取（对照 Python run）
   */
  async run(urls: string, type: 'detail' | 'user' | 'mix' | 'live' = 'detail'): Promise<string[] | { detail: boolean; ids: string[] }> {
    // 解析短链接
    const resolvedUrls = await this.resolveUrls(urls);
    
    switch (type) {
      case 'detail':
        return this.detail(resolvedUrls);
      case 'user':
        return this.user(resolvedUrls);
      case 'mix':
        return this.mix(resolvedUrls);
      case 'live':
        return this.live(resolvedUrls);
      default:
        throw new Error(`Unknown type: ${type}`);
    }
  }

  /**
   * 提取作品详情 ID（对照 Python detail）
   */
  detail(urls: string): string[] {
    return this.extractDetail(urls);
  }

  /**
   * 提取用户 ID（对照 Python user）
   */
  user(urls: string): string[] {
    const link = this.extractInfo(Extractor.accountLink, urls, 1);
    const share = this.extractInfo(Extractor.accountShare, urls, 1);
    return [...link, ...share];
  }

  /**
   * 提取合集 ID（对照 Python mix）
   */
  mix(urls: string): { detail: boolean; ids: string[] } {
    const detail = this.extractDetail(urls);
    if (detail.length > 0) {
      return { detail: true, ids: detail };
    }
    
    const link = this.extractInfo(Extractor.mixLink, urls, 1);
    const share = this.extractInfo(Extractor.mixShare, urls, 1);
    return { detail: false, ids: [...link, ...share] };
  }

  /**
   * 提取直播 ID（对照 Python live）
   */
  live(urls: string): string[] {
    const link = this.extractInfo(Extractor.liveLink, urls, 1);
    const linkSelf = this.extractInfo(Extractor.liveLinkSelf, urls, 1);
    const share = this.extractInfo(Extractor.liveLinkShare, urls, 0);
    return [...link, ...linkSelf, ...share];
  }

  /**
   * 提取作品详情（对照 Python __extract_detail）
   */
  private extractDetail(urls: string): string[] {
    const results: string[] = [];
    
    // 尝试各种作品链接模式（对照 Python: link + share + account + search + discover + channel）
    results.push(...this.extractInfo(Extractor.detailLink, urls, 1));
    results.push(...this.extractInfo(Extractor.detailShare, urls, 1));
    results.push(...this.extractInfo(Extractor.accountLink, urls, 2)); // 从账号链接中提取 modal_id
    results.push(...this.extractInfo(Extractor.detailSearch, urls, 1));
    results.push(...this.extractInfo(Extractor.detailDiscover, urls, 1));
    results.push(...this.extractInfo(Extractor.channelLink, urls, 1));
    
    // 如果以上都没匹配到，尝试直接提取 19 位 ID
    if (results.length === 0) {
      results.push(...this.extractInfo(Extractor.detailId, urls, 1));
    }
    
    return results;
  }

  /**
   * 提取信息（对照 Python extract_info）
   */
  private extractInfo(pattern: RegExp, url: string, index: number): string[] {
    const results: string[] = [];
    const matches = url.matchAll(new RegExp(pattern.source, 'g'));
    
    for (const match of matches) {
      if (match[index]) {
        results.push(match[index]);
      }
    }
    
    return results;
  }

  /**
   * 解析短链接（对照 Python Requester）
   */
  private async resolveUrls(urls: string): Promise<string> {
    // 查找所有可能的短链接（v.douyin.com 短链接）
    // 匹配模式：https://v.douyin.com/[字母数字和下划线]+/
    const shortLinkPattern = /https?:\/\/v\.douyin\.com\/[A-Za-z0-9_]+\/?/gi;
    const matches = urls.match(shortLinkPattern);
    
    if (!matches || matches.length === 0) {
      console.log('No short links found in:', urls);
      return urls;
    }

    console.log(`Found ${matches.length} short link(s):`, matches);
    let resolvedUrls = urls;
    
    for (const shortUrl of matches) {
      try {
        const realUrl = await this.resolveSingleUrl(shortUrl);
        if (realUrl !== shortUrl) {
          resolvedUrls = resolvedUrls.replace(shortUrl, realUrl);
          console.log(`Replaced ${shortUrl} with ${realUrl}`);
        }
      } catch (error) {
        console.error(`Failed to resolve ${shortUrl}:`, error);
      }
    }
    
    console.log('Final resolved URLs:', resolvedUrls);
    return resolvedUrls;
  }

  /**
   * 解析单个短链接
   */
  private async resolveSingleUrl(shortUrl: string): Promise<string> {
    try {
      // 使用 GET 请求并跟随重定向，获取最终 URL
      const response = await axios.get(shortUrl, {
        maxRedirects: 10,
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'zh-CN,zh;q=0.9,en;q=0.8',
        },
      });
      
      // 返回最终跳转后的 URL
      const finalUrl = response.request?.res?.responseUrl || response.config.url || shortUrl;
      console.log(`Resolved ${shortUrl} -> ${finalUrl}`);
      return finalUrl;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        // 如果是重定向响应，尝试从 headers 中获取 location
        const location = error.response?.headers?.location || error.response?.headers?.Location;
        if (location) {
          console.log(`Resolved ${shortUrl} -> ${location} (from location header)`);
          return location;
        }
        
        // 如果请求被重定向后返回，尝试从 request 中获取最终 URL
        const finalUrl = error.request?.res?.responseUrl;
        if (finalUrl) {
          console.log(`Resolved ${shortUrl} -> ${finalUrl} (from error)`);
          return finalUrl;
        }
      }
      
      console.error(`Failed to resolve short URL ${shortUrl}:`, error);
      return shortUrl;
    }
  }
}

