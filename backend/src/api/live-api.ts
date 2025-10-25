/**
 * 直播信息 API - 完全对照 Python live.py 和 live_tiktok.py 实现
 */

import { API, APITikTok, APIConfig, DOUYIN_HEADERS } from './template.js';

export interface LiveConfig extends APIConfig {
  webRid?: string;
  roomId?: string;
  secUserId?: string;
}

/**
 * 直播流数据结构
 */
export interface LiveStreamData {
  flv_pull_url?: Record<string, string>;  // FLV 推流地址
  hls_pull_url_map?: Record<string, string>;  // HLS 推流地址
  rtmp_pull_url?: string;  // RTMP 推流地址
  stream_url?: Record<string, any>;  // TikTok 流地址
}

/**
 * 直播数据结构
 */
export interface LiveRoomData {
  status: number;  // 直播状态 2=直播中 4=未开播
  title?: string;  // 直播标题
  room_id?: string;  // 房间ID
  owner?: {
    nickname?: string;
    avatar_thumb?: any;
  };
  stream_data?: LiveStreamData;
  stats?: {
    total_user_count?: number;
    like_count?: number;
  };
}

/**
 * Live 类 - 对照 Python Live 类
 */
export class Live extends API {
  private static readonly LIVE_API = 'https://live.douyin.com/webcast/room/web/enter/';
  private static readonly LIVE_API_SHARE = 'https://webcast.amemv.com/webcast/room/reflow/info/';

  private blackHeaders: Record<string, string>;
  private webRid?: string;
  private roomId?: string;
  private secUserId?: string;

  constructor(config: LiveConfig) {
    super(config);
    this.blackHeaders = { ...DOUYIN_HEADERS };
    this.webRid = config.webRid;
    this.roomId = config.roomId;
    this.secUserId = config.secUserId;
  }

  /**
   * 运行（对照 Python run）
   */
  override async run(): Promise<any> {
    if (this.webRid) {
      return await this.withWebRid();
    } else if (this.roomId && this.secUserId) {
      return await this.withRoomId();
    } else {
      throw new Error('web_rid or room_id and sec_user_id must be provided');
    }
  }

  /**
   * 使用 web_rid 获取（对照 Python with_web_rid）
   */
  private async withWebRid(): Promise<any> {
    this.setReferer('https://live.douyin.com/');
    
    const params = {
      aid: '6383',
      app_name: 'douyin_web',
      live_id: '1',
      device_platform: 'web',
      language: 'zh-CN',
      enter_from: 'link_share',
      cookie_enabled: 'true',
      screen_width: '1536',
      screen_height: '864',
      browser_language: 'zh-CN',
      browser_platform: 'Win32',
      browser_name: 'Edge',
      browser_version: '125.0.0.0',
      web_rid: this.webRid,
      enter_source: '',
      is_need_double_stream: 'false',
      insert_task_id: '',
      live_reason: '',
    };

    return await this.requestData({
      url: Live.LIVE_API,
      params,
    });
  }

  /**
   * 使用 room_id 获取（对照 Python with_room_id）
   */
  private async withRoomId(): Promise<any> {
    const params = {
      type_id: '0',
      live_id: '1',
      room_id: this.roomId,
      sec_user_id: this.secUserId,
      version_code: '99.99.99',
      app_id: '1128',
    };

    return await this.requestData({
      url: Live.LIVE_API_SHARE,
      params,
      headers: this.blackHeaders,
    });
  }

  /**
   * 提取推流地址（从返回的数据中提取可用的推流地址）
   */
  static extractStreamUrls(data: any): {
    flvUrls: string[];
    hlsUrls: string[];
    rtmpUrl?: string;
    quality: string[];
  } {
    const result = {
      flvUrls: [] as string[],
      hlsUrls: [] as string[],
      rtmpUrl: undefined as string | undefined,
      quality: [] as string[],
    };

    try {
      // 从 data.data.data[0] 中提取直播流信息
      const roomData = data?.data?.data?.[0];
      const streamData = roomData?.stream_url;

      if (!streamData) {
        console.warn('未找到直播流数据');
        return result;
      }

      // 提取 FLV 推流地址
      if (streamData.flv_pull_url) {
        Object.entries(streamData.flv_pull_url).forEach(([quality, url]) => {
          if (url && typeof url === 'string') {
            result.flvUrls.push(url);
            result.quality.push(quality);
          }
        });
      }

      // 提取 HLS 推流地址
      if (streamData.hls_pull_url_map) {
        Object.entries(streamData.hls_pull_url_map).forEach(([quality, url]) => {
          if (url && typeof url === 'string') {
            result.hlsUrls.push(url);
          }
        });
      }

      // 提取 RTMP 推流地址
      if (streamData.rtmp_pull_url) {
        result.rtmpUrl = streamData.rtmp_pull_url;
      }

    } catch (error) {
      console.error('提取推流地址失败:', error);
    }

    return result;
  }

  /**
   * 获取直播间基本信息
   */
  static getLiveRoomInfo(data: any): LiveRoomData | null {
    try {
      const roomData = data?.data?.data?.[0];
      if (!roomData) {
        return null;
      }

      return {
        status: roomData.status || 0,
        title: roomData.title || '',
        room_id: roomData.id_str || roomData.room_id || '',
        owner: {
          nickname: roomData.owner?.nickname || '',
          avatar_thumb: roomData.owner?.avatar_thumb,
        },
        stream_data: roomData.stream_url,
        stats: {
          total_user_count: roomData.stats?.total_user_count || 0,
          like_count: roomData.stats?.like_count || 0,
        },
      };
    } catch (error) {
      console.error('解析直播间信息失败:', error);
      return null;
    }
  }
}

/**
 * LiveTikTok 类 - 对照 Python LiveTikTok 类
 */
export class LiveTikTok extends APITikTok {
  private static readonly LIVE_API = 'https://webcast.us.tiktok.com/webcast/room/enter/';

  private blackHeaders: Record<string, string>;
  private roomId: string;

  constructor(config: LiveConfig) {
    super(config);
    this.blackHeaders = { ...DOUYIN_HEADERS };
    this.roomId = config.roomId || '';
  }

  /**
   * 运行（对照 Python run）
   */
  override async run(): Promise<any> {
    return await this.withRoomId();
  }

  /**
   * 使用 room_id 获取（对照 Python with_room_id）
   */
  private async withRoomId(): Promise<any> {
    const data = this.generateRoomIdData();
    
    return await this.requestData({
      url: LiveTikTok.LIVE_API,
      method: 'POST',
      data,
    });
  }

  /**
   * 生成 room_id 请求数据（对照 Python __generate_room_id_data）
   */
  private generateRoomIdData(): Record<string, any> {
    return {
      enter_source: 'others-others',
      room_id: this.roomId,
    };
  }

  /**
   * 提取 TikTok 推流地址
   */
  static extractStreamUrls(data: any): {
    flvUrls: string[];
    hlsUrls: string[];
    rtmpUrl?: string;
    quality: string[];
  } {
    const result = {
      flvUrls: [] as string[],
      hlsUrls: [] as string[],
      rtmpUrl: undefined as string | undefined,
      quality: [] as string[],
    };

    try {
      const streamData = data?.data?.stream_url;
      
      if (!streamData) {
        console.warn('未找到 TikTok 直播流数据');
        return result;
      }

      // TikTok 的流地址结构可能不同，需要适配
      if (streamData.flv_pull_url) {
        Object.entries(streamData.flv_pull_url).forEach(([quality, url]) => {
          if (url && typeof url === 'string') {
            result.flvUrls.push(url);
            result.quality.push(quality);
          }
        });
      }

      if (streamData.hls_pull_url) {
        Object.entries(streamData.hls_pull_url).forEach(([quality, url]) => {
          if (url && typeof url === 'string') {
            result.hlsUrls.push(url);
          }
        });
      }

      if (streamData.rtmp_pull_url) {
        result.rtmpUrl = streamData.rtmp_pull_url;
      }

    } catch (error) {
      console.error('提取 TikTok 推流地址失败:', error);
    }

    return result;
  }

  /**
   * 获取 TikTok 直播间基本信息
   */
  static getLiveRoomInfo(data: any): LiveRoomData | null {
    try {
      const roomData = data?.data;
      if (!roomData) {
        return null;
      }

      return {
        status: roomData.status || 0,
        title: roomData.title || '',
        room_id: roomData.room_id || '',
        owner: {
          nickname: roomData.owner?.nickname || '',
          avatar_thumb: roomData.owner?.avatar_thumb,
        },
        stream_data: roomData.stream_url,
        stats: {
          total_user_count: roomData.stats?.total_user || 0,
          like_count: roomData.stats?.like_count || 0,
        },
      };
    } catch (error) {
      console.error('解析 TikTok 直播间信息失败:', error);
      return null;
    }
  }
}

