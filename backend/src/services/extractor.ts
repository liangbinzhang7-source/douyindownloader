/**
 * 数据提取器服务 - 从 API 响应中提取和格式化数据
 * 对照 Python extractor.py
 */

export class Extractor {
  /**
   * 安全提取嵌套属性（对照 Python safe_extract）
   */
  static safeExtract(data: any, path: string, defaultValue: any = ''): any {
    const keys = path.split('.');
    let current = data;

    for (const key of keys) {
      if (key.includes('[')) {
        // 处理数组索引，如 url_list[0]
        const [arrayKey, indexStr] = key.split('[');
        const index = parseInt(indexStr.replace(']', ''));
        
        current = current?.[arrayKey];
        if (!Array.isArray(current) || current.length <= index) {
          return defaultValue;
        }
        current = current[index];
      } else {
        current = current?.[key];
        if (current === undefined || current === null) {
          return defaultValue;
        }
      }
    }

    return current || defaultValue;
  }

  /**
   * 格式化单个作品详情（对照 Python __extract_video_info）
   */
  static formatWorkDetail(data: any): any {
    if (!data) return null;

    const isVideo = this.safeExtract(data, 'images')?.length === 0;

    return {
      aweme_id: this.safeExtract(data, 'aweme_id'),
      desc: this.safeExtract(data, 'desc'),
      create_time: this.safeExtract(data, 'create_time', 0),
      author: {
        uid: this.safeExtract(data, 'author.uid'),
        sec_uid: this.safeExtract(data, 'author.sec_uid'),
        nickname: this.safeExtract(data, 'author.nickname'),
        avatar_thumb: this.safeExtract(data, 'author.avatar_thumb', {}),
      },
      video: isVideo ? {
        play_url: this.safeExtract(data, 'video.play_addr.url_list[0]'),
        download_url: this.safeExtract(data, 'video.download_addr.url_list[0]'),
        width: this.safeExtract(data, 'video.width', 0),
        height: this.safeExtract(data, 'video.height', 0),
        duration: this.safeExtract(data, 'video.duration', 0),
        ratio: this.safeExtract(data, 'video.ratio', ''),
      } : undefined,
      images: !isVideo ? this.safeExtract(data, 'images', []).map((img: any) => ({
        url_list: img?.url_list || [],
      })) : undefined,
      music: {
        id: this.safeExtract(data, 'music.id'),
        title: this.safeExtract(data, 'music.title'),
        author: this.safeExtract(data, 'music.author'),
        play_url: this.safeExtract(data, 'music.play_url.url_list[0]'),
      },
      statistics: {
        digg_count: this.safeExtract(data, 'statistics.digg_count', 0),
        comment_count: this.safeExtract(data, 'statistics.comment_count', 0),
        collect_count: this.safeExtract(data, 'statistics.collect_count', 0),
        share_count: this.safeExtract(data, 'statistics.share_count', 0),
        play_count: this.safeExtract(data, 'statistics.play_count', 0),
      },
    };
  }

  /**
   * 格式化账号作品列表
   */
  static formatAccountWorks(dataList: any[]): any[] {
    if (!Array.isArray(dataList)) return [];
    return dataList.map(data => this.formatWorkDetail(data)).filter(Boolean);
  }
}
