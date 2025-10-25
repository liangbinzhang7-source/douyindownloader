/**
 * 主应用入口
 * Fastify 服务器初始化和启动
 */

// ===== 代理配置（必须在最开始） =====
// 配置全局 fetch 代理支持
import nodeFetch from 'node-fetch';
import HttpsProxyAgent from 'https-proxy-agent';

const proxyUrl = process.env.https_proxy || process.env.HTTPS_PROXY || 
                 process.env.http_proxy || process.env.HTTP_PROXY;

if (proxyUrl) {
  console.log(`🔧 检测到代理设置: ${proxyUrl}`);
  const agent: any = new (HttpsProxyAgent as any)(proxyUrl);
  
  // 替换全局 fetch
  const originalFetch = globalThis.fetch;
  (globalThis as any).fetch = async (url: string, options: any = {}) => {
    return nodeFetch(url, {
      ...options,
      agent,
    });
  };
  
  console.log('✅ 全局代理已配置');
}
// ===== 代理配置结束 =====

import Fastify from 'fastify';
import cors from '@fastify/cors';
import { getConfig } from './config/index.js';
import { initDatabase, closeDatabase } from './database/client.js';
import { registerRoutes } from './api/index.js';

/**
 * 创建并配置 Fastify 应用
 */
async function createApp() {
  const config = getConfig();
  
  const app = Fastify({
    logger: {
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
      transport:
        process.env.NODE_ENV !== 'production'
          ? {
              target: 'pino-pretty',
              options: {
                colorize: true,
                translateTime: 'HH:MM:ss Z',
                ignore: 'pid,hostname',
              },
            }
          : undefined,
    },
  });

  // 注册 CORS
  if (config.server.cors) {
    await app.register(cors, {
      origin: true, // 允许所有来源，生产环境应该限制
      credentials: true,
    });
  }

  // 初始化数据库
  await initDatabase();

  // 注册路由
  await registerRoutes(app);

  // 优雅关闭处理
  const closeGracefully = async (signal: string) => {
    app.log.info(`收到 ${signal} 信号，正在优雅关闭...`);
    await app.close();
    await closeDatabase();
    process.exit(0);
  };

  process.on('SIGINT', () => closeGracefully('SIGINT'));
  process.on('SIGTERM', () => closeGracefully('SIGTERM'));

  return app;
}

/**
 * 启动服务器
 */
async function start() {
  try {
    const app = await createApp();
    const config = getConfig();

    await app.listen({
      port: config.server.port,
      host: config.server.host,
    });

    console.log('');
    console.log('🚀 服务器启动成功!');
    console.log(`📡 监听地址: http://${config.server.host}:${config.server.port}`);
    console.log(`📝 API 文档: http://${config.server.host}:${config.server.port}/docs`);
    console.log(`🏥 健康检查: http://${config.server.host}:${config.server.port}/health`);
    console.log('');
    
  } catch (err) {
    console.error('❌ 服务器启动失败:', err);
    process.exit(1);
  }
}

// 启动应用
start();

