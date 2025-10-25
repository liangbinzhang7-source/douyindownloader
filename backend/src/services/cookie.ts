/**
 * Cookie 管理服务
 */

import { prisma } from '../database/client.js';
import { parseCookie, stringifyCookie } from '../utils/index.js';

export class CookieManager {
  /**
   * 保存 Cookie
   */
  static async saveCookie(
    platform: 'douyin' | 'tiktok',
    cookie: string,
    expiresAt?: Date
  ): Promise<void> {
    await prisma.cookieStore.create({
      data: {
        platform,
        cookie,
        isActive: true,
        expiresAt,
      },
    });
  }

  /**
   * 获取活跃的 Cookie
   */
  static async getActiveCookie(platform: 'douyin' | 'tiktok'): Promise<string | null> {
    const record = await prisma.cookieStore.findFirst({
      where: {
        platform,
        isActive: true,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: new Date() } },
        ],
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return record?.cookie || null;
  }

  /**
   * 停用 Cookie
   */
  static async deactivateCookie(id: string): Promise<void> {
    await prisma.cookieStore.update({
      where: { id },
      data: { isActive: false },
    });
  }

  /**
   * 更新 Cookie
   */
  static async updateCookie(
    platform: 'douyin' | 'tiktok',
    cookie: string
  ): Promise<void> {
    // 停用旧的 Cookie
    await prisma.cookieStore.updateMany({
      where: {
        platform,
        isActive: true,
      },
      data: {
        isActive: false,
      },
    });

    // 创建新的 Cookie
    await this.saveCookie(platform, cookie);
  }

  /**
   * 清理过期的 Cookie
   */
  static async cleanExpiredCookies(): Promise<number> {
    const result = await prisma.cookieStore.deleteMany({
      where: {
        expiresAt: {
          lt: new Date(),
        },
      },
    });

    return result.count;
  }

  /**
   * 合并 Cookie 字符串
   */
  static mergeCookies(...cookies: string[]): string {
    const merged: Record<string, string> = {};

    for (const cookie of cookies) {
      if (!cookie) continue;
      const parsed = parseCookie(cookie);
      Object.assign(merged, parsed);
    }

    return stringifyCookie(merged);
  }

  /**
   * 从 Cookie 中提取特定键
   */
  static extractCookieValue(cookie: string, key: string): string | null {
    const parsed = parseCookie(cookie);
    return parsed[key] || null;
  }
}

