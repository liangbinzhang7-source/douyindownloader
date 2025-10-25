# 🚀 下一步行动计划

## ✅ 已完成

- [x] 项目初始化和架构搭建
- [x] xBogus 算法移植（与 Python 100%一致）
- [x] aBogus 算法移植（与 Python 100%一致）
- [x] msToken 生成器
- [x] 异步下载器
- [x] 数据库设计
- [x] Cookie 管理
- [x] 基础 API 框架
- [x] 算法验证测试

## 🎯 下一步：集成真实 API

### 步骤 1: 创建抖音 API 客户端

创建 `src/clients/douyin.ts`:

```typescript
import axios from 'axios';
import { XBogus, ABogus, createMsToken } from '../core';
import { getConfig } from '../config';

export class DouyinClient {
  private config = getConfig();
  
  /**
   * 获取作品详情
   */
  async getWorkDetail(awemeId: string, cookie?: string) {
    const baseUrl = 'https://www.douyin.com/aweme/v1/web/aweme/detail/';
    const params = {
      device_platform: 'webapp',
      aid: '6383',
      channel: 'channel_pc_web',
      aweme_id: awemeId,
      pc_client_type: '1',
      version_code: '190500',
      version_name: '19.5.0',
      cookie_enabled: 'true',
      screen_width: '1920',
      screen_height: '1080',
      browser_language: 'zh-CN',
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
      round_trip_time: '50',
    };

    // 生成签名
    const xbogus = new XBogus();
    const xBogusSign = xbogus.getXBogus(params);
    
    const abogus = new ABogus();
    const aBogusSign = abogus.getValue(params);

    // 构建完整URL
    const queryString = new URLSearchParams(params as any).toString();
    const fullUrl = `${baseUrl}?${queryString}&X-Bogus=${xBogusSign}&a_bogus=${aBogusSign}`;

    // 发送请求
    const response = await axios.get(fullUrl, {
      headers: {
        'User-Agent': this.config.douyin.userAgent,
        'Referer': 'https://www.douyin.com/',
        'Cookie': cookie || '',
        ...this.config.douyin.headers,
      },
      timeout: 10000,
    });

    return response.data;
  }

  /**
   * 获取用户作品列表
   */
  async getUserWorks(secUserId: string, maxCursor = 0, count = 18, cookie?: string) {
    const baseUrl = 'https://www.douyin.com/aweme/v1/web/aweme/post/';
    const params = {
      device_platform: 'webapp',
      aid: '6383',
      channel: 'channel_pc_web',
      sec_user_id: secUserId,
      max_cursor: maxCursor.toString(),
      count: count.toString(),
      // ... 其他参数
    };

    // 类似处理...
  }
}
```

### 步骤 2: 更新 API 路由

修改 `src/api/detail.ts`:

```typescript
import { DouyinClient } from '../clients/douyin.js';

export async function detailRoutes(app: FastifyInstance) {
  app.post('/api/detail', async (request, reply) => {
    const { url, cookie } = request.body;

    try {
      const { isTikTok, ids } = LinkExtractor.extractWorkIds(url);
      
      if (!ids || ids.length === 0) {
        return {
          data: null,
          message: `${url} 提取作品 ID 失败`,
        };
      }

      // 使用真实 API
      const client = new DouyinClient();
      const details = await Promise.all(
        ids.map(id => client.getWorkDetail(id, cookie))
      );

      // 转换数据格式
      const videoDetails = details.map(d => transformWorkData(d));

      return {
        data: videoDetails,
        message: 'success',
      };
    } catch (error) {
      request.log.error(error);
      return {
        data: null,
        message: (error as Error).message,
      };
    }
  });
}

function transformWorkData(rawData: any): VideoDetail {
  const aweme = rawData.aweme_detail;
  return {
    id: aweme.aweme_id,
    desc: aweme.desc,
    create_time: new Date(aweme.create_time * 1000).toISOString(),
    nickname: aweme.author.nickname,
    uid: aweme.author.uid,
    type: aweme.images ? '图集' : '视频',
    downloads: aweme.video?.play_addr?.url_list[0] || '',
    music_url: aweme.music?.play_url?.url_list[0] || '',
    origin_cover: aweme.video?.origin_cover?.url_list[0] || '',
    dynamic_cover: aweme.video?.dynamic_cover?.url_list[0] || '',
    digg_count: aweme.statistics.digg_count,
    comment_count: aweme.statistics.comment_count,
    collect_count: aweme.statistics.collect_count,
    share_count: aweme.statistics.share_count,
  };
}
```

### 步骤 3: 测试真实 API

创建测试脚本 `tests/test-real-api.ts`:

```typescript
import { DouyinClient } from '../src/clients/douyin.js';

async function testRealAPI() {
  const client = new DouyinClient();
  
  // 测试作品ID（从分享链接提取）
  const testWorkId = '7123456789012345678'; // 替换为真实ID
  
  try {
    console.log('🧪 测试真实抖音 API...\n');
    
    const result = await client.getWorkDetail(testWorkId);
    
    console.log('✅ API 调用成功！');
    console.log('返回数据:', JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('❌ API 调用失败:', error);
  }
}

testRealAPI();
```

运行测试：
```bash
npx tsx tests/test-real-api.ts
```

### 步骤 4: 处理可能的问题

#### 问题 1: 反爬虫验证
**症状**: API 返回 403 或验证码页面

**解决方案**:
1. 使用真实的已登录 Cookie
2. 添加更多真实的浏览器指纹参数
3. 使用代理 IP 池
4. 降低请求频率

#### 问题 2: 签名验证失败
**症状**: API 返回签名错误

**解决方案**:
1. 检查 User-Agent 是否一致
2. 检查参数顺序和编码
3. 对比 Python 版本的实际请求（使用抓包工具）

#### 问题 3: 数据格式变化
**症状**: 解析数据失败

**解决方案**:
1. 抖音 API 可能会更新
2. 需要及时调整数据解析逻辑
3. 添加字段存在性检查

### 步骤 5: 完善错误处理

```typescript
export class DouyinClient {
  async getWorkDetail(awemeId: string, cookie?: string) {
    try {
      const response = await axios.get(fullUrl, { ... });
      
      // 检查响应
      if (response.data.status_code !== 0) {
        throw new Error(`API Error: ${response.data.status_msg}`);
      }
      
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 403) {
          throw new Error('请求被拒绝，可能需要更新 Cookie 或使用代理');
        }
        throw new Error(`网络错误: ${error.message}`);
      }
      throw error;
    }
  }
}
```

## 📋 其他待实现功能

### 高优先级
- [ ] 实现直播 API (`/api/live`)
- [ ] 实现合集 API (`/api/mix`)
- [ ] 实现热榜 API (`/api/hot`)
- [ ] 完善错误处理和重试机制

### 中优先级
- [ ] 实现搜索 API
- [ ] 实现评论采集
- [ ] 实现用户信息获取
- [ ] 添加请求速率限制

### 低优先级
- [ ] ffmpeg 直播录制
- [ ] 打包单一可执行文件
- [ ] Docker 镜像构建
- [ ] 性能监控和日志

## 🎯 推荐的开发流程

1. **先实现一个端点** - 比如 `/api/detail`
2. **充分测试** - 使用真实数据测试
3. **记录 API 特征** - 记录成功的参数组合
4. **逐步扩展** - 复制成功模式到其他端点
5. **持续优化** - 根据使用情况调整

## 💡 调试技巧

### 使用 Python 版本抓包
```bash
cd DouyinDownloader
# 修改代码添加日志
python main.py
# 查看实际请求的 URL 和参数
```

### 对比请求
创建对比工具：
```typescript
// tests/compare-requests.ts
// 记录 TS 和 Python 的请求差异
```

### 使用代理查看请求
```typescript
// 在开发时使用 Charles/Fiddler 查看请求
const client = new DouyinClient({
  proxy: {
    host: '127.0.0.1',
    port: 8888,
  },
});
```

## 📞 需要帮助？

遇到问题时参考：
1. Python 原版实现 (`DouyinDownloader/src/interface/`)
2. 抖音 API 文档（如有）
3. 本项目的 `IMPLEMENTATION.md`
4. 对比测试结果 (`tests/comparison-results.md`)

---

**加油！现在是最后的冲刺阶段了！** 🚀

