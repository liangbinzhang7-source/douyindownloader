/**
 * API 路由注册
 */

import { FastifyInstance } from 'fastify';
import { douyinRoutes } from '../routes/douyin.js';

export async function registerRoutes(app: FastifyInstance) {
  // 健康检查
  app.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  // 根路径重定向
  app.get('/', async (_, reply) => {
    reply.redirect('https://github.com/JoeanAmier/TikTokDownloader/wiki/Documentation');
  });

  // 注册抖音API路由
  await douyinRoutes(app);
}

