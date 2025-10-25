/**
 * API 服务层 - 对接后端抖音下载器 API
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * 获取存储的 Cookie
 */
export const getCookie = (): string => {
  return localStorage.getItem('douyin_cookie') || '';
};

/**
 * 保存 Cookie
 */
export const saveCookie = (cookie: string): void => {
  localStorage.setItem('douyin_cookie', cookie);
};

/**
 * 清除 Cookie
 */
export const clearCookie = (): void => {
  localStorage.removeItem('douyin_cookie');
};

/**
 * 解析链接，提取作品或用户信息
 */
export const extractLink = async (url: string, type: 'detail' | 'user' = 'detail'): Promise<ApiResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/douyin/extract`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ url, type }),
    });

    return await response.json();
  } catch (error: any) {
    return {
      success: false,
      error: error.message || '链接解析失败',
    };
  }
};

/**
 * 获取作品详情
 */
export const getWorkDetail = async (awemeId: string): Promise<ApiResponse> => {
  try {
    const cookie = getCookie();
    const response = await fetch(`${API_BASE_URL}/api/douyin/detail`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        aweme_id: awemeId,
        cookie: cookie || undefined,
      }),
    });

    return await response.json();
  } catch (error: any) {
    return {
      success: false,
      error: error.message || '获取作品详情失败',
    };
  }
};

/**
 * 获取账号作品列表
 */
export const getAccountWorks = async (
  secUserId: string,
  options?: {
    tab?: 'post' | 'favorite';
    earliest?: string;
    latest?: string;
    pages?: number;
    count?: number;
  }
): Promise<ApiResponse> => {
  try {
    const cookie = getCookie();
    const response = await fetch(`${API_BASE_URL}/api/douyin/account`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sec_user_id: secUserId,
        cookie: cookie || undefined,
        ...options,
      }),
    });

    return await response.json();
  } catch (error: any) {
    return {
      success: false,
      error: error.message || '获取账号作品失败',
    };
  }
};


/**
 * 获取合集作品
 */
export const getMixWorks = async (
  mixId?: string,
  detailId?: string,
  options?: {
    cursor?: number;
    count?: number;
  }
): Promise<ApiResponse> => {
  try {
    const cookie = getCookie();
    const response = await fetch(`${API_BASE_URL}/api/douyin/mix`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        mix_id: mixId,
        detail_id: detailId,
        cookie: cookie || undefined,
        ...options,
      }),
    });

    return await response.json();
  } catch (error: any) {
    return {
      success: false,
      error: error.message || '获取合集作品失败',
    };
  }
};

/**
 * 获取抖音直播推流地址
 */
export const getLiveStreamUrl = async (params: {
  web_rid?: string;
  room_id?: string;
  sec_user_id?: string;
  cookie?: string;
}): Promise<ApiResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/douyin/live/stream-url`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });

    return await response.json();
  } catch (error: any) {
    return {
      success: false,
      error: error.message || '获取推流地址失败',
    };
  }
};

/**
 * 获取 TikTok 直播推流地址
 */
export const getTikTokLiveStreamUrl = async (params: {
  room_id: string;
  cookie?: string;
}): Promise<ApiResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/tiktok/live/stream-url`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });

    return await response.json();
  } catch (error: any) {
    return {
      success: false,
      error: error.message || '获取 TikTok 推流地址失败',
    };
  }
};

/**
 * 开始录制直播
 */
export const startLiveRecord = async (params: {
  platform: 'douyin' | 'tiktok';
  stream_url: string;
  room_id: string;
  title?: string;
  output_dir?: string;
  quality?: string;
  proxy?: string;
}): Promise<ApiResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/live/record/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(params),
    });

    return await response.json();
  } catch (error: any) {
    return {
      success: false,
      error: error.message || '开始录制失败',
    };
  }
};

/**
 * 停止录制直播
 */
export const stopLiveRecord = async (taskId: string): Promise<ApiResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/live/record/stop`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ task_id: taskId }),
    });

    return await response.json();
  } catch (error: any) {
    return {
      success: false,
      error: error.message || '停止录制失败',
    };
  }
};

/**
 * 获取所有录制任务
 */
export const getLiveRecordTasks = async (): Promise<ApiResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/live/record/tasks`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    return await response.json();
  } catch (error: any) {
    return {
      success: false,
      error: error.message || '获取任务列表失败',
    };
  }
};

/**
 * 获取单个录制任务状态
 */
export const getLiveRecordTask = async (taskId: string): Promise<ApiResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/live/record/task/${taskId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    return await response.json();
  } catch (error: any) {
    return {
      success: false,
      error: error.message || '获取任务状态失败',
    };
  }
};

/**
 * 停止所有录制任务
 */
export const stopAllLiveRecords = async (): Promise<ApiResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/live/record/stop-all`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    return await response.json();
  } catch (error: any) {
    return {
      success: false,
      error: error.message || '停止所有录制失败',
    };
  }
};

/**
 * 清理已停止的任务
 */
export const cleanupLiveTasks = async (): Promise<ApiResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/live/record/cleanup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    return await response.json();
  } catch (error: any) {
    return {
      success: false,
      error: error.message || '清理任务失败',
    };
  }
};

/**
 * 检查 FFmpeg 状态
 */
export const getFFmpegStatus = async (): Promise<ApiResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/live/ffmpeg/status`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    return await response.json();
  } catch (error: any) {
    return {
      success: false,
      error: error.message || '获取 FFmpeg 状态失败',
    };
  }
};

/**
 * 获取存储的 Gemini API Key
 */
export const getGeminiApiKey = (): string => {
  return localStorage.getItem('gemini_api_key') || '';
};

/**
 * 保存 Gemini API Key
 */
export const saveGeminiApiKey = (apiKey: string): void => {
  localStorage.setItem('gemini_api_key', apiKey);
};

/**
 * 清除 Gemini API Key
 */
export const clearGeminiApiKey = (): void => {
  localStorage.removeItem('gemini_api_key');
};

/**
 * 分析视频 - 使用 Gemini 2.5 Pro
 */
export const analyzeVideo = async (params: {
  videoUrl?: string;
  aweme_id?: string;
  prompt?: string;
  geminiApiKey?: string;
}): Promise<ApiResponse> => {
  try {
    const apiKey = params.geminiApiKey || getGeminiApiKey();
    
    if (!apiKey) {
      return {
        success: false,
        error: '请先设置 Gemini API Key',
      };
    }

    const response = await fetch(`${API_BASE_URL}/api/douyin/analyze-video`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...params,
        geminiApiKey: apiKey,
      }),
    });

    return await response.json();
  } catch (error: any) {
    return {
      success: false,
      error: error.message || '视频分析失败',
    };
  }
};

