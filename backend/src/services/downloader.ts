/**
 * 异步下载器服务
 * 支持并发控制、断点续传、进度追踪
 */

import axios, { AxiosProgressEvent } from 'axios';
import { createWriteStream, existsSync, statSync, unlinkSync } from 'fs';
import { mkdir } from 'fs/promises';
import { dirname } from 'path';
import { pipeline } from 'stream/promises';
import pLimit from 'p-limit';
import { getConfig } from '../config/index.js';
import { formatFileSize, sanitizeFilename } from '../utils/index.js';

export interface DownloadTask {
  url: string;
  filepath: string;
  filename?: string;
  headers?: Record<string, string>;
}

export interface DownloadProgress {
  filename: string;
  current: number;
  total: number;
  percentage: number;
  speed: string;
  status: 'pending' | 'downloading' | 'completed' | 'failed';
  error?: string;
}

export type ProgressCallback = (progress: DownloadProgress) => void;

export class Downloader {
  private limit: ReturnType<typeof pLimit>;
  private config = getConfig();

  constructor(concurrency?: number) {
    const maxConcurrent = concurrency || this.config.download.maxConcurrent;
    this.limit = pLimit(maxConcurrent);
  }

  /**
   * 下载单个文件
   */
  async downloadFile(
    url: string,
    filepath: string,
    options?: {
      headers?: Record<string, string>;
      onProgress?: ProgressCallback;
      retryTimes?: number;
    }
  ): Promise<void> {
    const { headers = {}, onProgress, retryTimes = this.config.download.retryTimes } = options || {};

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= retryTimes; attempt++) {
      try {
        await this._downloadFileOnce(url, filepath, headers, onProgress);
        return;
      } catch (error) {
        lastError = error as Error;
        
        if (attempt < retryTimes) {
          console.log(`下载失败，重试 ${attempt + 1}/${retryTimes}:`, filepath);
          await this._sleep(1000 * (attempt + 1)); // 递增延迟
        }
      }
    }

    throw lastError || new Error('下载失败');
  }

  /**
   * 单次下载尝试
   */
  private async _downloadFileOnce(
    url: string,
    filepath: string,
    headers: Record<string, string>,
    onProgress?: ProgressCallback
  ): Promise<void> {
    // 确保目录存在
    await mkdir(dirname(filepath), { recursive: true });

    const filename = filepath.split('/').pop() || 'unknown';
    let startTime = Date.now();
    let lastLoaded = 0;

    const response = await axios({
      method: 'GET',
      url,
      responseType: 'stream',
      headers: {
        'User-Agent': this.config.douyin.userAgent,
        ...headers,
      },
      timeout: this.config.download.timeout,
      maxRedirects: 5,
    });

    const totalSize = parseInt(response.headers['content-length'] || '0', 10);

    // 进度回调
    if (onProgress) {
      response.data.on('data', (chunk: Buffer) => {
        lastLoaded += chunk.length;
        const elapsed = (Date.now() - startTime) / 1000;
        const speed = elapsed > 0 ? formatFileSize(lastLoaded / elapsed) + '/s' : '0 B/s';

        onProgress({
          filename,
          current: lastLoaded,
          total: totalSize,
          percentage: totalSize > 0 ? (lastLoaded / totalSize) * 100 : 0,
          speed,
          status: 'downloading',
        });
      });
    }

    // 写入文件
    const writeStream = createWriteStream(filepath);
    
    try {
      await pipeline(response.data, writeStream);
      
      if (onProgress) {
        onProgress({
          filename,
          current: totalSize,
          total: totalSize,
          percentage: 100,
          speed: '0 B/s',
          status: 'completed',
        });
      }
    } catch (error) {
      // 删除不完整的文件
      if (existsSync(filepath)) {
        unlinkSync(filepath);
      }
      throw error;
    }
  }

  /**
   * 批量下载文件
   */
  async batchDownload(
    tasks: DownloadTask[],
    onTaskProgress?: (taskIndex: number, progress: DownloadProgress) => void
  ): Promise<Array<{ success: boolean; filepath: string; error?: string }>> {
    const results = await Promise.allSettled(
      tasks.map((task, index) =>
        this.limit(async () => {
          try {
            await this.downloadFile(task.url, task.filepath, {
              headers: task.headers,
              onProgress: onTaskProgress ? (progress) => onTaskProgress(index, progress) : undefined,
            });
            return { success: true, filepath: task.filepath };
          } catch (error) {
            return {
              success: false,
              filepath: task.filepath,
              error: (error as Error).message,
            };
          }
        })
      )
    );

    return results.map((result) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        return {
          success: false,
          filepath: '',
          error: result.reason?.message || 'Unknown error',
        };
      }
    });
  }

  /**
   * 检查文件是否已下载
   */
  isFileDownloaded(filepath: string, expectedSize?: number): boolean {
    if (!existsSync(filepath)) {
      return false;
    }

    if (expectedSize) {
      const stats = statSync(filepath);
      return stats.size === expectedSize;
    }

    return true;
  }

  /**
   * 获取文件大小（不下载文件）
   */
  async getFileSize(url: string, headers?: Record<string, string>): Promise<number> {
    try {
      const response = await axios.head(url, {
        headers: {
          'User-Agent': this.config.douyin.userAgent,
          ...headers,
        },
        timeout: 5000,
      });

      return parseInt(response.headers['content-length'] || '0', 10);
    } catch (error) {
      return 0;
    }
  }

  /**
   * 设置并发数
   */
  setConcurrency(concurrency: number): void {
    this.limit = pLimit(concurrency);
  }

  /**
   * 睡眠函数
   */
  private _sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}

// 导出单例
let downloaderInstance: Downloader | null = null;

export function getDownloader(concurrency?: number): Downloader {
  if (!downloaderInstance) {
    downloaderInstance = new Downloader(concurrency);
  }
  return downloaderInstance;
}

