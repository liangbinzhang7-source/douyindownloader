/**
 * 抖音 API 路由 - 完整的 Fastify 路由实现
 */

import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { Detail, Account, Live, LiveTikTok, Mix, Collection } from '../api/index-api.js';
import { Extractor as LinkExtractor } from '../utils/link-extractor.js';
import { Extractor } from '../services/extractor.js';
import { getFFmpeg } from '../services/ffmpeg.js';
import { createVideoAnalyzer, VideoAnalysisRequest } from '../services/video-analyzer.js';
import path from 'path';
import { existsSync, mkdirSync } from 'fs';

/**
 * 注册抖音 API 路由
 */
export async function douyinRoutes(fastify: FastifyInstance) {
  // 视频下载代理 API
  fastify.get('/api/douyin/download/video', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const query = request.query as { url: string };
      
      if (!query.url) {
        return reply.code(400).send({ error: '缺少 url 参数' });
      }

      // 使用 axios 下载视频，并设置正确的 Referer
      const axios = (await import('axios')).default;
      const response = await axios.get(query.url, {
        headers: {
          'Referer': 'https://www.douyin.com/',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        },
        responseType: 'stream',
        timeout: 60000,
      });

      // 设置响应头
      reply.header('Content-Type', 'video/mp4');
      reply.header('Content-Disposition', 'attachment; filename="video.mp4"');
      reply.header('Access-Control-Allow-Origin', '*');
      
      // 流式传输视频数据
      return reply.send(response.data);
    } catch (error: any) {
      console.error('视频下载失败:', error.message);
      return reply.code(500).send({
        success: false,
        error: error.message || '视频下载失败',
      });
    }
  });

  // 1. 作品详情 API
  fastify.post('/api/douyin/detail', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = request.body as { aweme_id: string; cookie?: string };
      
      if (!body.aweme_id) {
        return reply.code(400).send({ error: '缺少 aweme_id 参数' });
      }

      const detail = new Detail({
        detailId: body.aweme_id,
        cookie: body.cookie,
      });

      const result = await detail.run();
      
      // 格式化返回数据
      const formattedData = result ? Extractor.formatWorkDetail(result) : null;
      
      return reply.send({
        success: true,
        data: formattedData,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        error: error.message,
      });
    }
  });

  // 2. 账号作品列表 API
  fastify.post('/api/douyin/account', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = request.body as {
        sec_user_id: string;
        tab?: 'post' | 'favorite';
        cookie?: string;
        earliest?: string;
        latest?: string;
        pages?: number;
        cursor?: number;
        count?: number;
      };

      if (!body.sec_user_id) {
        return reply.code(400).send({ error: '缺少 sec_user_id 参数' });
      }

      const account = new Account({
        secUserId: body.sec_user_id,
        tab: body.tab || 'post',
        cookie: body.cookie,
        earliest: body.earliest,
        latest: body.latest,
        pages: body.pages,
        cursor: body.cursor,
        count: body.count,
      });

      const result = await account.run();

      // 格式化返回数据
      const formattedData = Array.isArray(result) ? Extractor.formatAccountWorks(result) : [];

      return reply.send({
        success: true,
        data: formattedData,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        error: error.message,
      });
    }
  });

  // 3. 直播信息 API
  fastify.post('/api/douyin/live', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = request.body as {
        web_rid?: string;
        room_id?: string;
        sec_user_id?: string;
        cookie?: string;
      };

      if (!body.web_rid && (!body.room_id || !body.sec_user_id)) {
        return reply.code(400).send({
          error: '需要提供 web_rid 或者 (room_id + sec_user_id)',
        });
      }

      const live = new Live({
        webRid: body.web_rid,
        roomId: body.room_id,
        secUserId: body.sec_user_id,
        cookie: body.cookie,
      });

      const result = await live.run();

      return reply.send({
        success: true,
        data: result,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        error: error.message,
      });
    }
  });

  // 4. 合集作品 API
  fastify.post('/api/douyin/mix', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = request.body as {
        mix_id?: string;
        detail_id?: string;
        cookie?: string;
        cursor?: number;
        count?: number;
      };

      if (!body.mix_id && !body.detail_id) {
        return reply.code(400).send({
          error: '需要提供 mix_id 或 detail_id',
        });
      }

      const mix = new Mix({
        mixId: body.mix_id,
        detailId: body.detail_id,
        cookie: body.cookie,
        cursor: body.cursor,
        count: body.count,
      });

      const result = await mix.run();

      return reply.send({
        success: true,
        data: result,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        error: error.message,
      });
    }
  });

  // 5. 收藏作品 API
  fastify.post('/api/douyin/collection', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = request.body as {
        collection_id: string;
        cookie?: string;
        cursor?: number;
        count?: number;
      };

      if (!body.collection_id) {
        return reply.code(400).send({ error: '缺少 collection_id 参数' });
      }

      const collection = new Collection({
        collectionId: body.collection_id,
        cookie: body.cookie,
        cursor: body.cursor,
        count: body.count,
      });

      const result = await collection.run();

      return reply.send({
        success: true,
        data: result,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        error: error.message,
      });
    }
  });

  // 6. 链接解析 API
  fastify.post('/api/douyin/extract', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = request.body as {
        url: string;
        type?: 'detail' | 'user' | 'mix' | 'live';
      };

      if (!body.url) {
        return reply.code(400).send({ error: '缺少 url 参数' });
      }

      const extractor = new LinkExtractor();
      const result = await extractor.run(body.url, body.type || 'detail');

      // 格式化返回结果以匹配前端期望
      let formattedData: any;
      
      if (body.type === 'detail' || !body.type) {
        // 对于作品详情，返回第一个 aweme_id
        const ids = Array.isArray(result) ? result : [];
        formattedData = ids.length > 0 ? { aweme_id: ids[0] } : null;
      } else if (body.type === 'user') {
        // 对于用户，返回第一个 sec_user_id
        const ids = Array.isArray(result) ? result : [];
        formattedData = ids.length > 0 ? { sec_user_id: ids[0] } : null;
      } else if (body.type === 'mix') {
        // 对于合集，返回原始结果
        formattedData = result;
      } else {
        // 其他类型，返回原始结果
        formattedData = result;
      }

      if (!formattedData) {
        return reply.code(400).send({
          success: false,
          error: '无法从链接中提取信息',
        });
      }

      return reply.send({
        success: true,
        data: formattedData,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        error: error.message,
      });
    }
  });

  // 7. 获取抖音直播推流地址 API
  fastify.post('/api/douyin/live/stream-url', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = request.body as {
        web_rid?: string;
        room_id?: string;
        sec_user_id?: string;
        cookie?: string;
      };

      if (!body.web_rid && (!body.room_id || !body.sec_user_id)) {
        return reply.code(400).send({
          error: '需要提供 web_rid 或者 (room_id + sec_user_id)',
        });
      }

      const live = new Live({
        webRid: body.web_rid,
        roomId: body.room_id,
        secUserId: body.sec_user_id,
        cookie: body.cookie,
      });

      const result = await live.run();

      // 提取推流地址
      const streamUrls = Live.extractStreamUrls(result);
      const roomInfo = Live.getLiveRoomInfo(result);

      // 检查直播状态
      if (roomInfo && roomInfo.status !== 2) {
        return reply.send({
          success: false,
          error: '直播未开始',
          data: {
            status: roomInfo.status,
            message: roomInfo.status === 4 ? '主播不在线' : '直播状态异常',
          },
        });
      }

      return reply.send({
        success: true,
        data: {
          roomInfo,
          streamUrls,
          rawData: result,
        },
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        error: error.message,
      });
    }
  });

  // 8. 获取 TikTok 直播推流地址 API
  fastify.post('/api/tiktok/live/stream-url', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = request.body as {
        room_id: string;
        cookie?: string;
      };

      if (!body.room_id) {
        return reply.code(400).send({
          error: '缺少 room_id 参数',
        });
      }

      const live = new LiveTikTok({
        roomId: body.room_id,
        cookie: body.cookie,
      });

      const result = await live.run();

      // 提取推流地址
      const streamUrls = LiveTikTok.extractStreamUrls(result);
      const roomInfo = LiveTikTok.getLiveRoomInfo(result);

      // 检查直播状态
      if (roomInfo && roomInfo.status !== 2) {
        return reply.send({
          success: false,
          error: '直播未开始',
          data: {
            status: roomInfo.status,
            message: '主播不在线',
          },
        });
      }

      return reply.send({
        success: true,
        data: {
          roomInfo,
          streamUrls,
          rawData: result,
        },
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        error: error.message,
      });
    }
  });

  // 9. 开始录制直播 API
  fastify.post('/api/live/record/start', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = request.body as {
        platform: 'douyin' | 'tiktok';
        stream_url: string;
        room_id: string;
        title?: string;
        output_dir?: string;
        quality?: string;
        proxy?: string;
      };

      if (!body.stream_url || !body.room_id) {
        return reply.code(400).send({
          error: '缺少必要参数: stream_url, room_id',
        });
      }

      const ffmpeg = getFFmpeg();
      
      if (!ffmpeg.isAvailable()) {
        return reply.code(503).send({
          success: false,
          error: 'FFmpeg 不可用，请先安装 FFmpeg',
        });
      }

      // 确定输出目录
      const outputDir = body.output_dir || path.join(process.cwd(), 'downloads', 'live');
      if (!existsSync(outputDir)) {
        mkdirSync(outputDir, { recursive: true });
      }

      // 生成输出文件名
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const platform = body.platform || 'douyin';
      const title = body.title || body.room_id;
      const fileName = `${platform}_${title}_${timestamp}.flv`;
      const outputPath = path.join(outputDir, fileName);

      // 开始录制
      const taskIds = await ffmpeg.download(
        [
          {
            url: body.stream_url,
            path: outputPath,
            roomId: body.room_id,
            title: body.title,
            platform: body.platform,
          },
        ],
        {
          proxy: body.proxy,
          timeout: 10,
        }
      );

      if (taskIds.length === 0) {
        return reply.code(500).send({
          success: false,
          error: '启动录制失败',
        });
      }

      const task = ffmpeg.getTask(taskIds[0]);

      return reply.send({
        success: true,
        data: {
          taskId: taskIds[0],
          outputPath,
          task,
        },
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        error: error.message,
      });
    }
  });

  // 10. 停止录制直播 API
  fastify.post('/api/live/record/stop', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = request.body as {
        task_id: string;
      };

      if (!body.task_id) {
        return reply.code(400).send({
          error: '缺少 task_id 参数',
        });
      }

      const ffmpeg = getFFmpeg();
      const success = ffmpeg.stopRecording(body.task_id);

      if (!success) {
        return reply.code(404).send({
          success: false,
          error: '任务不存在或已停止',
        });
      }

      return reply.send({
        success: true,
        message: '录制已停止',
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        error: error.message,
      });
    }
  });

  // 11. 获取所有录制任务 API
  fastify.get('/api/live/record/tasks', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const ffmpeg = getFFmpeg();
      const tasks = ffmpeg.getAllTasks();

      return reply.send({
        success: true,
        data: tasks,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        error: error.message,
      });
    }
  });

  // 12. 获取单个录制任务状态 API
  fastify.get('/api/live/record/task/:taskId', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const params = request.params as { taskId: string };
      
      if (!params.taskId) {
        return reply.code(400).send({
          error: '缺少 taskId 参数',
        });
      }

      const ffmpeg = getFFmpeg();
      const task = ffmpeg.getTask(params.taskId);

      if (!task) {
        return reply.code(404).send({
          success: false,
          error: '任务不存在',
        });
      }

      return reply.send({
        success: true,
        data: task,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        error: error.message,
      });
    }
  });

  // 13. 停止所有录制任务 API
  fastify.post('/api/live/record/stop-all', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const ffmpeg = getFFmpeg();
      const count = ffmpeg.stopAllRecordings();

      return reply.send({
        success: true,
        message: `已停止 ${count} 个录制任务`,
        count,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        error: error.message,
      });
    }
  });

  // 14. 清理已停止的任务 API
  fastify.post('/api/live/record/cleanup', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const ffmpeg = getFFmpeg();
      const count = ffmpeg.cleanupStoppedTasks();

      return reply.send({
        success: true,
        message: `已清理 ${count} 个任务`,
        count,
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        error: error.message,
      });
    }
  });

  // 15. 检查 FFmpeg 状态 API
  fastify.get('/api/live/ffmpeg/status', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const ffmpeg = getFFmpeg();
      
      return reply.send({
        success: true,
        data: {
          available: ffmpeg.isAvailable(),
          path: ffmpeg.getPath(),
          runningTasks: ffmpeg.getRunningTasks().length,
          totalTasks: ffmpeg.getAllTasks().length,
        },
      });
    } catch (error: any) {
      return reply.code(500).send({
        success: false,
        error: error.message,
      });
    }
  });

  // 16. 视频分析 API - 使用 Gemini 2.5 Pro 分析视频
  fastify.post('/api/douyin/analyze-video', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const body = request.body as VideoAnalysisRequest & {
        aweme_id?: string;
      };

      let videoUrl = body.videoUrl;

      // 如果提供了 aweme_id，先获取视频详情
      if (body.aweme_id && !videoUrl) {
        const detail = new Detail({
          detailId: body.aweme_id,
        });

        const result = await detail.run();
        const formattedData = result ? Extractor.formatWorkDetail(result) : null;

        if (!formattedData || !formattedData.video) {
          return reply.code(400).send({
            success: false,
            error: '无法获取视频信息',
          });
        }

        videoUrl = formattedData.video.play_url;
      }

      if (!videoUrl) {
        return reply.code(400).send({
          success: false,
          error: '缺少 videoUrl 或 aweme_id 参数',
        });
      }

      // 创建视频分析器
      const analyzer = createVideoAnalyzer(body.geminiApiKey);

      // 分析视频
      const analysisResult = await analyzer.analyzeVideo({
        videoUrl,
        prompt: body.prompt,
        geminiApiKey: body.geminiApiKey,
      });

      return reply.send(analysisResult);
    } catch (error: any) {
      console.error('视频分析 API 错误:', error);
      return reply.code(500).send({
        success: false,
        error: error.message || '视频分析失败',
      });
    }
  });
}

