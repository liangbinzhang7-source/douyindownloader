# 实施说明文档

## 🎯 重构目标达成情况

### ✅ 已完成

#### 1. 项目初始化 ✓
- [x] 创建 package.json 和 TypeScript 配置
- [x] 配置 Fastify 框架
- [x] 配置 Prisma ORM
- [x] 设置项目目录结构
- [x] 配置 ESLint 和测试框架

#### 2. 核心加密算法移植 ✓
- [x] **xBogus.ts** - 完整移植 Python 的 xBogus 算法
  - RC4 加密实现
  - MD5 哈希处理
  - URL 参数签名生成
  - 支持抖音和 TikTok
  
- [x] **aBogus.ts** - 完整移植 Python 的 aBogus 算法
  - SM3 哈希算法集成（使用 sm-crypto 库）
  - RC4 加密
  - 浏览器指纹生成
  - 参数编码和签名

- [x] **msToken.ts** - Token 生成器
  - 随机字符串生成
  - 支持抖音和 TikTok

#### 3. 服务层实现 ✓
- [x] **Downloader** - 异步下载器
  - 并发控制（p-limit）
  - 进度追踪
  - 断点续传支持
  - 重试机制
  - 批量下载

- [x] **LinkExtractor** - 链接提取器
  - 作品 ID 提取
  - 用户 ID 提取
  - 合集 ID 提取
  - 直播 ID 提取
  - 链接类型检测

- [x] **CookieManager** - Cookie 管理
  - Cookie 存储和获取
  - 过期管理
  - 多平台支持

#### 4. API 层实现 ✓
- [x] `/api/detail` - 作品详情接口
- [x] `/api/account` - 账号作品接口
- [x] `/health` - 健康检查接口
- [x] 类型定义（types.ts）

#### 5. 数据库设计 ✓
- [x] Prisma Schema 设计
  - DownloadRecord - 下载记录
  - Config - 配置表
  - AccountCache - 账号缓存
  - CookieStore - Cookie 存储

#### 6. 配置和工具 ✓
- [x] 配置管理系统
- [x] 工具函数集合
- [x] 数据库客户端
- [x] 测试框架配置

### 🚧 待实现

#### 1. 真实 API 调用集成
当前 API 返回的是模拟数据，需要集成真实的抖音/TikTok API：

```typescript
// TODO: src/api/detail.ts
// 替换 fetchWorkDetails() 为真实 API 调用
async function fetchWorkDetails(ids: string[], isTikTok: boolean, cookie?: string) {
  // 1. 使用 xBogus/aBogus 生成签名
  // 2. 构建请求 URL
  // 3. 发送 HTTP 请求到抖音 API
  // 4. 解析响应数据
  // 5. 提取下载链接
}
```

**参考 Python 实现**:
- `DouyinDownloader/src/interface/detail.py`
- `DouyinDownloader/src/interface/account.py`

#### 2. 其他 API 端点
需要实现以下路由（参考 Python `main_api_server.py`）:

- [ ] `/api/live` - 直播信息
- [ ] `/api/mix` - 合集作品
- [ ] `/api/hot` - 热榜数据
- [ ] `/api/search` - 搜索功能
- [ ] `/api/comment` - 评论数据
- [ ] `/api/user` - 用户信息

#### 3. ffmpeg 集成
直播录制功能：

```typescript
// TODO: src/services/ffmpeg.ts
import ffmpeg from 'fluent-ffmpeg';

export class LiveRecorder {
  async recordStream(url: string, output: string) {
    // 使用 fluent-ffmpeg 录制直播流
  }
}
```

#### 4. 完整的单元测试
- [ ] 测试加密算法与 Python 输出对比
- [ ] API 端点集成测试
- [ ] 下载器测试
- [ ] Cookie 管理测试

#### 5. 部署和打包
- [ ] 使用 `pkg` 或 `nexe` 打包为单一可执行文件
- [ ] Docker 镜像构建
- [ ] CI/CD 配置

## 📊 性能优化建议

### 1. 连接池
配置 Axios 实例使用连接池：

```typescript
const axiosInstance = axios.create({
  httpAgent: new http.Agent({ keepAlive: true, maxSockets: 50 }),
  httpsAgent: new https.Agent({ keepAlive: true, maxSockets: 50 }),
});
```

### 2. 缓存机制
实现 Redis 缓存：
- API 响应缓存
- 用户信息缓存
- 作品详情缓存

### 3. 集群模式
使用 Node.js cluster 模块利用多核 CPU：

```typescript
import cluster from 'cluster';
import os from 'os';

if (cluster.isPrimary) {
  const numCPUs = os.cpus().length;
  for (let i = 0; i < numCPUs; i++) {
    cluster.fork();
  }
} else {
  start();
}
```

## 🔧 开发流程

### 步骤 1: 安装依赖
```bash
cd backend
npm install
```

### 步骤 2: 初始化数据库
```bash
npm run prisma:generate
npm run prisma:push
```

### 步骤 3: 启动开发服务器
```bash
npm run dev
```

### 步骤 4: 测试 API
```bash
curl http://localhost:5000/health
```

### 步骤 5: 运行测试
```bash
npm test
```

## 🔗 集成真实 API 的步骤

### 1. 分析 Python API 请求
使用 Python 版本抓包工具：
```bash
cd DouyinDownloader
python inspect_request.py
```

### 2. 对比签名输出
编写测试脚本对比 TypeScript 和 Python 生成的签名：

```typescript
// tests/compare-with-python.ts
import { XBogus } from '../src/core/xBogus';
import { execSync } from 'child_process';

const params = { aid: '6383', device_platform: 'webapp' };
const tsResult = new XBogus().getXBogus(params);

// 调用 Python 脚本获取结果
const pyResult = execSync(`python3 ../DouyinDownloader/test_xbogus.py`).toString().trim();

console.log('TS:', tsResult);
console.log('PY:', pyResult);
console.log('Match:', tsResult === pyResult);
```

### 3. 实现 API 客户端
```typescript
// src/clients/douyin.ts
import axios from 'axios';
import { XBogus, ABogus, createMsToken } from '../core';

export class DouyinClient {
  async fetchWorkDetail(awemeId: string, cookie?: string) {
    const baseParams = {
      device_platform: 'webapp',
      aid: '6383',
      aweme_id: awemeId,
    };

    const xbogus = new XBogus();
    const abogus = new ABogus();
    
    const url = `https://www.douyin.com/aweme/v1/web/aweme/detail/?${new URLSearchParams(baseParams).toString()}`;
    const xBogusSign = xbogus.getXBogus(baseParams);
    const aBogusSign = abogus.getValue(baseParams);

    const response = await axios.get(url, {
      params: {
        ...baseParams,
        'X-Bogus': xBogusSign,
        'a_bogus': aBogusSign,
      },
      headers: {
        'Cookie': cookie || '',
        'User-Agent': '...',
        'Referer': 'https://www.douyin.com/',
      },
    });

    return response.data;
  }
}
```

## 📝 代码规范

### TypeScript 风格
- 使用 ESM 模块（import/export）
- 严格的类型检查
- 优先使用 async/await
- 使用 Fastify 的类型定义

### 命名约定
- 文件名: kebab-case (例如: `x-bogus.ts`)
- 类名: PascalCase (例如: `XBogus`)
- 函数名: camelCase (例如: `getXBogus`)
- 常量: UPPER_SNAKE_CASE (例如: `MAX_CONCURRENT`)

## 🐛 常见问题

### 1. Prisma 生成失败
```bash
# 删除旧的 client
rm -rf node_modules/.prisma
npm run prisma:generate
```

### 2. 端口被占用
修改 `.env` 中的 PORT 或：
```bash
PORT=5001 npm run dev
```

### 3. 签名不匹配
检查：
- 时间戳是否一致
- User-Agent 是否相同
- 参数顺序是否正确

## 🎓 学习资源

- [Fastify 文档](https://fastify.dev/)
- [Prisma 文档](https://www.prisma.io/docs/)
- [TypeScript 手册](https://www.typescriptlang.org/docs/)
- [Node.js 最佳实践](https://github.com/goldbergyoni/nodebestpractices)

## 📞 需要帮助？

如果在实施过程中遇到问题：

1. 查看 Python 原始实现
2. 阅读测试用例
3. 使用调试工具对比输出
4. 查阅本文档的常见问题部分

