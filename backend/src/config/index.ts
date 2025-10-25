/**
 * 配置管理模块
 */

export interface AppConfig {
  // 服务器配置
  server: {
    host: string;
    port: number;
    cors: boolean;
  };

  // 下载配置
  download: {
    maxConcurrent: number;
    timeout: number;
    retryTimes: number;
    downloadPath: string;
    tempPath: string;
  };

  // 抖音/TikTok 配置
  douyin: {
    userAgent: string;
    headers: Record<string, string>;
    baseParams: Record<string, any>;
  };

  tiktok: {
    userAgent: string;
    headers: Record<string, string>;
  };

  // 代理配置
  proxy?: {
    host: string;
    port: number;
    protocol: 'http' | 'https';
  };
}

export const defaultConfig: AppConfig = {
  server: {
    host: process.env.HOST || '0.0.0.0',
    port: parseInt(process.env.PORT || '3001', 10),
    cors: true,
  },

  download: {
    maxConcurrent: 10,
    timeout: 30000,
    retryTimes: 3,
    downloadPath: './downloads',
    tempPath: './temp',
  },

  douyin: {
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    headers: {
      'Accept': '*/*',
      'Accept-Encoding': '*/*',
      'Accept-Language': 'zh-SG,zh-CN;q=0.9,zh;q=0.8',
      'Content-Type': 'text/plain;charset=UTF-8',
      'Referer': 'https://www.douyin.com/',
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    },
    baseParams: {
      // 对照 Python template.py 的 params 
      device_platform: 'webapp',
      aid: '6383',
      channel: 'channel_pc_web',
      update_version_code: '170400',
      pc_client_type: '1',
      version_code: '290100',
      version_name: '29.1.0',
      cookie_enabled: 'true',
      screen_width: '1536',
      screen_height: '864',
      browser_language: 'zh-SG',
      browser_platform: 'Win32',
      browser_name: 'Chrome',
      browser_version: '126.0.0.0',
      browser_online: 'true',
      engine_name: 'Blink',
      engine_version: '126.0.0.0',
      os_name: 'Windows',
      os_version: '10',
      cpu_core_num: '16',
      device_memory: '8',
      platform: 'PC',
      downlink: '10',
      effective_type: '4g',
      round_trip_time: '200',
      msToken: '',
    },
  },

  tiktok: {
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
    headers: {
      'Accept': '*/*',
      'Accept-Encoding': '*/*',
      'Accept-Language': 'en-US,en;q=0.9',
      'Referer': 'https://www.tiktok.com/',
    },
  },
};

let config: AppConfig = { ...defaultConfig };

export function getConfig(): AppConfig {
  return config;
}

export function updateConfig(updates: Partial<AppConfig>): void {
  config = { ...config, ...updates };
}

