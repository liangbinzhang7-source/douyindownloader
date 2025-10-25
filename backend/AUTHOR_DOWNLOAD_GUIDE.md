# 📖 作者视频批量下载指南

## 🔑 必需信息

下载作者所有视频，你需要提供：

### 1. **sec_user_id**（必需）⭐

这是作者的唯一标识符，类似于：`MS4wLjABAAAA...`

#### 获取方式：

**方式 1：从用户主页链接获取**
```
https://www.douyin.com/user/MS4wLjABAAAAaCcBHb3Rhc4zxF8YkBOfHfLh6k-IWEK2l3Ne9xOXPnQ
                           ↑
                      这就是 sec_user_id
```

**方式 2：从分享链接获取**
```
打开抖音 APP → 进入作者主页 → 点击右上角分享
会得到类似：https://v.douyin.com/iXXXXXX/
程序会自动解析获取 sec_user_id
```

**方式 3：使用我们的链接解析 API**
```bash
POST /api/douyin/extract
{
  "url": "https://v.douyin.com/iXXXXXX/",
  "type": "user"
}
```

---

## 📋 可选参数

### 2. tab（下载类型）
- `post` - 下载作者**发布的作品**（默认）
- `favorite` - 下载作者**喜欢的作品**

### 3. earliest / latest（时间筛选）
格式：`YYYY/MM/DD`

例如：
- `earliest: "2024/01/01"` - 只下载 2024年1月1日之后的作品
- `latest: "2024/12/31"` - 只下载 2024年12月31日之前的作品

### 4. cookie（访问权限）
- **公开账号**：不需要 cookie
- **私密账号**：需要提供已关注该账号的 Cookie
- **喜欢作品**：需要提供该账号本人的 Cookie

### 5. 其他参数
- `pages` - 最大页数（默认：99999）
- `cursor` - 起始游标（默认：0）
- `count` - 每页作品数（默认：18）

---

## 🚀 API 调用示例

### TypeScript API 调用

```typescript
import { Account } from './src/api/account-api';

// 示例 1: 下载作者发布的所有作品
const account = new Account({
  secUserId: 'MS4wLjABAAAAaCcBHb3Rhc4zxF8YkBOfHfLh6k-IWEK2l3Ne9xOXPnQ',
  tab: 'post',
  cookie: 'your_cookie_here',  // 可选
});

const result = await account.run();
console.log(`获取到 ${result.response.length} 个作品`);
```

```typescript
// 示例 2: 下载作者 2024 年的所有作品
const account = new Account({
  secUserId: 'MS4wLjABAAAA...',
  tab: 'post',
  earliest: '2024/01/01',
  latest: '2024/12/31',
  cookie: 'your_cookie_here',
});

const result = await account.run();
```

```typescript
// 示例 3: 下载作者喜欢的作品（需要该账号的 Cookie）
const account = new Account({
  secUserId: 'MS4wLjABAAAA...',
  tab: 'favorite',
  cookie: 'author_own_cookie_here',  // 必需
});

const result = await account.run();
```

### RESTful API 调用

```bash
# 示例 1: 下载作者发布的作品
POST http://localhost:3000/api/douyin/account
Content-Type: application/json

{
  "sec_user_id": "MS4wLjABAAAAaCcBHb3Rhc4zxF8YkBOfHfLh6k-IWEK2l3Ne9xOXPnQ",
  "tab": "post",
  "cookie": "your_cookie_here"
}
```

```bash
# 示例 2: 带时间筛选
POST http://localhost:3000/api/douyin/account
Content-Type: application/json

{
  "sec_user_id": "MS4wLjABAAAA...",
  "tab": "post",
  "earliest": "2024/01/01",
  "latest": "2024/12/31",
  "pages": 10,
  "count": 20
}
```

```bash
# 示例 3: 下载喜欢的作品
POST http://localhost:3000/api/douyin/account
Content-Type: application/json

{
  "sec_user_id": "MS4wLjABAAAA...",
  "tab": "favorite",
  "cookie": "必须提供该账号的Cookie"
}
```

---

## 📝 完整的工作流程

### 步骤 1: 获取用户链接

1. 打开抖音 APP
2. 进入作者主页
3. 点击右上角**分享** → **复制链接**
4. 得到短链接：`https://v.douyin.com/iXXXXXX/`

### 步骤 2: 解析链接获取 sec_user_id

```typescript
import { Extractor } from './src/utils/link-extractor';

const extractor = new Extractor();
const result = await extractor.run(
  'https://v.douyin.com/iXXXXXX/',
  'user'
);

console.log('sec_user_id:', result); // ['MS4wLjABAAAA...']
```

或使用 API：

```bash
POST http://localhost:3000/api/douyin/extract
Content-Type: application/json

{
  "url": "https://v.douyin.com/iXXXXXX/",
  "type": "user"
}

# 响应
{
  "success": true,
  "data": ["MS4wLjABAAAA..."]
}
```

### 步骤 3: 批量下载作品

```typescript
const account = new Account({
  secUserId: result[0],  // 使用解析得到的 sec_user_id
  tab: 'post',
  cookie: 'your_cookie_here',
});

const works = await account.run();
console.log(`共获取 ${works.response.length} 个作品`);

// 遍历下载
for (const work of works.response) {
  console.log(`下载: ${work.desc}`);
  // 这里实现下载逻辑
}
```

---

## 🔐 Cookie 获取方法

### 方法 1: 浏览器开发者工具

1. 打开浏览器，访问 `https://www.douyin.com`
2. 登录你的账号
3. 按 `F12` 打开开发者工具
4. 切换到 **Network（网络）** 标签
5. 刷新页面
6. 找到任意请求，查看 **Request Headers**
7. 复制 `Cookie` 字段的值

### 方法 2: 从测试文件读取

参考 `测试.txt` 文件格式：
```
url:链接内容
cookie:你的完整Cookie字符串
```

---

## ⚠️ 重要提示

### 1. Cookie 有效期
- Cookie 会过期，需要定期更新
- 如果返回 `该账号为私密账号` 错误，说明 Cookie 已失效

### 2. 私密账号
- 必须使用已关注该账号的 Cookie
- 否则无法访问私密账号的作品

### 3. 喜欢作品
- 只能下载**你自己账号**喜欢的作品
- 必须使用**你自己的 Cookie**
- 无法下载其他人喜欢的作品列表

### 4. 访问频率
- 建议设置合理的延迟，避免被限流
- 不要短时间内发起大量请求

### 5. 数据保存
- 响应数据包含完整的作品信息
- 建议保存到数据库或 JSON 文件
- 实际的视频/图片需要额外下载

---

## 🎯 实际示例

### 示例 1: 下载"影视飓风"的所有作品

```typescript
// 1. 从主页链接提取 sec_user_id
// https://www.douyin.com/user/MS4wLjABAAAAaCcBHb3Rhc4zxF8YkBOfHfLh6k-IWEK2l3Ne9xOXPnQ

// 2. 创建 Account 实例
const account = new Account({
  secUserId: 'MS4wLjABAAAAaCcBHb3Rhc4zxF8YkBOfHfLh6k-IWEK2l3Ne9xOXPnQ',
  tab: 'post',
  cookie: '你的Cookie',
});

// 3. 获取作品列表
const result = await account.run();

// 4. 处理结果
console.log(`作者: ${result.response[0]?.author?.nickname}`);
console.log(`共 ${result.response.length} 个作品`);

result.response.forEach((work, index) => {
  console.log(`${index + 1}. ${work.desc}`);
  console.log(`   点赞: ${work.statistics.digg_count}`);
  console.log(`   评论: ${work.statistics.comment_count}`);
});
```

### 示例 2: 使用 cURL 测试

```bash
# 下载作者发布的作品
curl -X POST http://localhost:3000/api/douyin/account \
  -H "Content-Type: application/json" \
  -d '{
    "sec_user_id": "MS4wLjABAAAAaCcBHb3Rhc4zxF8YkBOfHfLh6k-IWEK2l3Ne9xOXPnQ",
    "tab": "post",
    "count": 20,
    "cookie": "你的Cookie"
  }'
```

---

## 📊 返回数据结构

```typescript
{
  response: [
    {
      aweme_id: "7552802504157711659",
      desc: "作品描述",
      create_time: 1758532023,
      author: {
        nickname: "作者昵称",
        uid: "作者UID",
        sec_uid: "sec_user_id"
      },
      video: {
        play_addr: { url_list: ["视频地址"] },
        cover: { url_list: ["封面地址"] },
        duration: 850922  // 毫秒
      },
      statistics: {
        digg_count: 150958,    // 点赞数
        comment_count: 2066,   // 评论数
        share_count: 9238,     // 分享数
        collect_count: 5850    // 收藏数
      }
    },
    // ... 更多作品
  ],
  earliest: Date,  // 最早日期
  latest: Date     // 最晚日期
}
```

---

## 🆘 常见问题

### Q1: 如何获取 sec_user_id？
**A**: 从用户主页 URL 中直接提取，或使用 `/api/douyin/extract` 接口解析短链接。

### Q2: 需要 Cookie 吗？
**A**: 
- 公开账号的发布作品：**不需要**
- 私密账号：**需要**（已关注的 Cookie）
- 喜欢作品：**需要**（账号本人的 Cookie）

### Q3: Cookie 在哪里？
**A**: 浏览器开发者工具 → Network → 任意请求 → Request Headers → Cookie

### Q4: 为什么返回空数据？
**A**: 可能原因：
1. sec_user_id 错误
2. Cookie 已过期
3. 账号是私密的但未提供 Cookie
4. 该账号没有作品

### Q5: 如何下载实际的视频文件？
**A**: 从返回的 `video.play_addr.url_list` 中获取视频 URL，然后使用下载器下载。

---

## 🔗 相关链接

- [API 完整文档](./API_COMPARISON.md)
- [重构完成总结](./REFACTORING_COMPLETE.md)
- [快速开始](./START_HERE.md)
- [测试验证](./VERIFICATION_COMPLETE.md)

