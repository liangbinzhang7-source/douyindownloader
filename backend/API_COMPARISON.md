# API 对比报告

## 📊 Python 原项目 vs TypeScript 重构

### Python 原项目接口类统计

#### 抖音 (Douyin) 接口类 - 共 15 个
| # | Python 文件 | 类名 | 功能描述 | TypeScript 状态 |
|---|------------|------|----------|----------------|
| 1 | `template.py` | `API` | 基础模板类 | ✅ `template.ts` |
| 2 | `detail.py` | `Detail` | 作品详情 | ✅ `detail-api.ts` |
| 3 | `account.py` | `Account` | 账号作品列表 | ✅ `account-api.ts` |
| 4 | `live.py` | `Live` | 直播信息 | ✅ `live-api.ts` |
| 5 | `mix.py` | `Mix` | 合集作品 | ✅ `mix-api.ts` |
| 6 | `hot.py` | `Hot` | 热榜数据 | ✅ `hot-api.ts` |
| 7 | `comment.py` | `Comment` | 评论数据 | ✅ `comment-api.ts` |
| 8 | `search.py` | `Search` | 搜索功能 | ✅ `search-api.ts` |
| 9 | `user.py` | `User` | 用户主页 | ✅ `user-api.ts` |
| 10 | `collection.py` | `Collection` | 单个收藏作品 | ✅ `collection-api.ts` |
| 11 | `collects.py` | `Collects` | 收藏夹列表 | ❌ **缺失** |
| 12 | `collects.py` | `CollectsMix` | 收藏的合集 | ❌ **缺失** |
| 13 | `info.py` | `Info` | 用户信息 | ❌ **缺失** |
| 14 | `hashtag.py` | `HashTag` | 话题标签 | ❌ **缺失** |
| 15 | `slides.py` | `Slides` | 图片作品 | ❌ **缺失** |

#### TikTok 接口类 - 共 7 个
| # | Python 文件 | 类名 | 功能描述 | TypeScript 状态 |
|---|------------|------|----------|----------------|
| 1 | `template.py` | `APITikTok` | TikTok 基类 | ✅ `template.ts` |
| 2 | `detail_tiktok.py` | `DetailTikTok` | TikTok 作品详情 | ❌ **缺失** |
| 3 | `account_tiktok.py` | `AccountTikTok` | TikTok 账号作品 | ❌ **缺失** |
| 4 | `live_tiktok.py` | `LiveTikTok` | TikTok 直播 | ❌ **缺失** |
| 5 | `mix_tiktok.py` | `MixTikTok` | TikTok 合集 | ❌ **缺失** |
| 6 | `comment_tiktok.py` | `CommentTikTok` | TikTok 评论 | ❌ **缺失** |
| 7 | `info_tiktok.py` | `InfoTikTok` | TikTok 用户信息 | ❌ **缺失** |

### 统计结果

| 类别 | 原项目总数 | 已实现 | 未实现 | 完成率 |
|------|-----------|--------|--------|--------|
| **抖音接口类** | 15 | 10 | 5 | **66.7%** |
| **TikTok 接口类** | 7 | 1 (基类) | 6 | **14.3%** |
| **总计** | 22 | 11 | 11 | **50%** |

---

## 🌐 RESTful API 端点对比

### TypeScript 已实现的端点 - 8 个

| # | Method | 路径 | 功能 | 对应 Python 类 |
|---|--------|------|------|---------------|
| 1 | POST | `/api/douyin/detail` | 获取作品详情 | `Detail` ✅ |
| 2 | POST | `/api/douyin/account` | 获取账号作品列表 | `Account` ✅ |
| 3 | POST | `/api/douyin/live` | 获取直播信息 | `Live` ✅ |
| 4 | POST | `/api/douyin/mix` | 获取合集作品 | `Mix` ✅ |
| 5 | GET | `/api/douyin/hot` | 获取热榜数据 | `Hot` ✅ |
| 6 | POST | `/api/douyin/comment` | 获取作品评论 | `Comment` ✅ |
| 7 | POST | `/api/douyin/collection` | 获取收藏作品 | `Collection` ✅ |
| 8 | POST | `/api/douyin/extract` | 解析链接 | `Extractor` ✅ |

### 缺失的端点（建议添加）

| # | 建议路径 | 功能 | 对应 Python 类 | 优先级 |
|---|---------|------|---------------|--------|
| 1 | `/api/douyin/collects` | 获取收藏夹列表 | `Collects` | 🔴 高 |
| 2 | `/api/douyin/collects/mix` | 获取收藏的合集 | `CollectsMix` | 🟡 中 |
| 3 | `/api/douyin/info` | 获取用户信息 | `Info` | 🔴 高 |
| 4 | `/api/douyin/hashtag` | 获取话题作品 | `HashTag` | 🟡 中 |
| 5 | `/api/douyin/slides` | 获取图片作品 | `Slides` | 🟢 低 |
| 6 | `/api/tiktok/*` | TikTok 相关接口 | `*TikTok` | 🟡 中 |

---

## 📝 详细分析

### ✅ 已完成的核心功能（10/15）

这些是最常用的接口，已经完成：

1. **Detail** - 作品详情（最重要）✅
2. **Account** - 账号作品列表（核心功能）✅
3. **Live** - 直播信息 ✅
4. **Mix** - 合集作品 ✅
5. **Hot** - 热榜数据 ✅
6. **Comment** - 评论数据 ✅
7. **Search** - 搜索功能 ✅
8. **User** - 用户主页 ✅
9. **Collection** - 单个收藏作品 ✅
10. **Template** - 基础类 ✅

### ❌ 缺失的重要功能（5/15）

#### 1. `Collects` - 收藏夹列表 🔴 **重要**
```python
# Python: src/interface/collects.py
class Collects(API):
    """获取收藏夹列表"""
    api = f"{API.domain}aweme/v1/web/collects/list/"
```

**用途**：获取用户的所有收藏夹
**建议**：应该实现，这是收藏功能的核心

#### 2. `CollectsMix` - 收藏的合集 🟡
```python
class CollectsMix(API):
    """获取收藏的合集"""
    api = f"{API.domain}aweme/v1/web/collects/mix/"
```

#### 3. `Info` - 用户信息 🔴 **重要**
```python
# Python: src/interface/info.py
class Info(API):
    """获取用户信息"""
    api = f"{API.domain}aweme/v1/web/im/user/info/"
```

**用途**：获取用户详细信息
**建议**：应该实现，Account API 依赖它

#### 4. `HashTag` - 话题标签 🟡
```python
# Python: src/interface/hashtag.py
class HashTag(API):
    """获取话题下的作品"""
    api = f"{API.domain}aweme/v1/web/challenge/aweme/"
```

**用途**：获取某个话题下的所有作品

#### 5. `Slides` - 图片作品 🟢
```python
# Python: src/interface/slides.py
class Slides(API):
    """获取图片作品（图集）"""
```

**用途**：专门处理图片类型的作品

### ❌ 缺失的 TikTok 功能（6 个）

所有 TikTok 相关的接口类都未实现：
- `DetailTikTok`
- `AccountTikTok`
- `LiveTikTok`
- `MixTikTok`
- `CommentTikTok`
- `InfoTikTok`

**注意**：TikTok API 使用 `X-Bogus` 签名，而抖音使用 `a_bogus`

---

## 🎯 建议

### 立即实现（优先级：🔴 高）

1. **Info API** - 很多其他 API 依赖它
   ```typescript
   // 建议实现
   backend/src/api/info-api.ts
   POST /api/douyin/info
   ```

2. **Collects API** - 收藏功能的核心
   ```typescript
   backend/src/api/collects-api.ts
   GET /api/douyin/collects
   POST /api/douyin/collects/mix
   ```

### 后续实现（优先级：🟡 中）

3. **HashTag API** - 话题作品
4. **TikTok 系列** - 如果需要支持 TikTok

### 可选实现（优先级：🟢 低）

5. **Slides API** - 图片作品专用

---

## 📊 总结

### 当前完成度

```
抖音核心功能: ████████░░ 80%  (8/10 核心接口)
抖音全部功能: ██████░░░░ 66.7% (10/15 接口)
TikTok 功能:  █░░░░░░░░░ 14.3% (1/7 接口)
整体完成度:   █████░░░░░ 50%   (11/22 接口)
```

### 结论

✅ **已完成的工作已经涵盖了最核心的功能**：
- 作品详情
- 账号作品列表
- 直播、合集、评论
- 热榜、搜索

❌ **缺失的主要是辅助功能**：
- 用户信息 (Info)
- 收藏夹列表 (Collects)
- 话题标签 (HashTag)
- TikTok 相关接口

**建议**：如果只做抖音下载，当前实现已经足够。如果需要完整功能，建议优先实现 `Info` 和 `Collects`。

