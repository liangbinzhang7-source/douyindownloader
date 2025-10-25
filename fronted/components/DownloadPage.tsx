import React, { useState } from 'react';
import type { Platform, DownloadType, WorkInfo } from '../types';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { Tabs, Tab } from './ui/Tabs';
import { ToggleSwitch } from './ui/ToggleSwitch';
import { Link, User, Loader2, CheckCircle, AlertTriangle, Download, Heart, MessageCircle, Share2 } from 'lucide-react';
import { extractLink, getWorkDetail, getAccountWorks } from '../services/api';

export const DownloadPage: React.FC = () => {
  const [platform, setPlatform] = useState<Platform>('douyin');
  const [downloadType, setDownloadType] = useState<DownloadType>('single');
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error' | 'idle'; message: string }>({ type: 'idle', message: '' });
  const [workInfo, setWorkInfo] = useState<WorkInfo | null>(null);
  const [accountWorks, setAccountWorks] = useState<WorkInfo[]>([]);

  const handleDownload = async () => {
    if (!url) {
      setStatus({ type: 'error', message: '请输入链接后再开始下载。' });
      return;
    }

    if (platform === 'tiktok') {
      setStatus({ type: 'error', message: 'TikTok 功能暂未实现，敬请期待！' });
      return;
    }

    setIsLoading(true);
    setStatus({ type: 'idle', message: '' });
    setWorkInfo(null);
    setAccountWorks([]);

    try {
      if (downloadType === 'single') {
        // 单条视频下载
        const extractResult = await extractLink(url, 'detail');
        
        if (!extractResult.success || !extractResult.data) {
          setStatus({ type: 'error', message: extractResult.error || '链接解析失败' });
          setIsLoading(false);
          return;
        }

        const awemeId = extractResult.data.aweme_id || extractResult.data.work_id;
        if (!awemeId) {
          setStatus({ type: 'error', message: '无法从链接中提取作品 ID' });
          setIsLoading(false);
          return;
        }

        const detailResult = await getWorkDetail(awemeId);
        
        if (!detailResult.success || !detailResult.data) {
          setStatus({ type: 'error', message: detailResult.error || '获取作品详情失败' });
          setIsLoading(false);
          return;
        }

        setWorkInfo(detailResult.data);
        setStatus({ type: 'success', message: '作品信息获取成功！' });
      } else {
        // 作者主页下载
        const extractResult = await extractLink(url, 'user');
        
        if (!extractResult.success || !extractResult.data) {
          setStatus({ type: 'error', message: extractResult.error || '链接解析失败' });
          setIsLoading(false);
          return;
        }

        const secUserId = extractResult.data.sec_user_id || extractResult.data.sec_uid;
        if (!secUserId) {
          setStatus({ type: 'error', message: '无法从链接中提取用户 ID' });
          setIsLoading(false);
          return;
        }

        const accountResult = await getAccountWorks(secUserId, {
          tab: 'post',
          count: 20,
          pages: 1,
        });

        if (!accountResult.success || !accountResult.data) {
          setStatus({ type: 'error', message: accountResult.error || '获取账号作品失败' });
          setIsLoading(false);
          return;
        }

        const works = accountResult.data.response || [];
        setAccountWorks(works);
        setStatus({ type: 'success', message: `成功获取 ${works.length} 个作品！` });
      }
    } catch (error: any) {
      setStatus({ type: 'error', message: error.message || '下载失败，请检查链接或网络设置。' });
    } finally {
      setIsLoading(false);
    }
  };

  const downloadVideo = (videoUrl: string, filename: string) => {
    // 使用后端代理下载，避免 Referer 限制
    const proxyUrl = `http://localhost:3001/api/douyin/download/video?url=${encodeURIComponent(videoUrl)}`;
    const a = document.createElement('a');
    a.href = proxyUrl;
    a.download = filename;
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const formatNumber = (num: number | undefined): string => {
    if (!num || num === 0) return '0';
    if (num >= 10000) {
      return (num / 10000).toFixed(1) + 'w';
    }
    return num.toString();
  };

  const formatDate = (timestamp: number): string => {
    return new Date(timestamp * 1000).toLocaleDateString('zh-CN');
  };
  
  const downloadTabs: Tab[] = [
      { id: 'single', label: '单条链接', icon: Link },
      { id: 'author', label: '作者主页', icon: User },
  ];

  const placeholderText = 
    downloadType === 'single'
      ? `粘贴${platform === 'douyin' ? '抖音' : 'TikTok'}视频分享链接...`
      : `粘贴${platform === 'douyin' ? '抖音' : 'TikTok'}作者主页链接...`;

  return (
    <div className="flex flex-col gap-8 animate-fade-in">
      <div className="flex justify-center items-center gap-4">
        <span className={`font-medium text-lg ${platform === 'douyin' ? 'text-blue-500 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}>抖音</span>
        <ToggleSwitch checked={platform === 'tiktok'} onChange={() => setPlatform(p => p === 'douyin' ? 'tiktok' : 'douyin')} />
        <span className={`font-medium text-lg ${platform === 'tiktok' ? 'text-blue-500 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}`}>TikTok</span>
      </div>

      <div>
        <Tabs 
          tabs={downloadTabs}
          activeTabId={downloadType}
          onTabClick={(id) => setDownloadType(id as DownloadType)}
          variant="pills"
        />
      </div>

      <div className="space-y-4">
        <Input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder={placeholderText}
          disabled={isLoading}
        />

        <Button onClick={handleDownload} disabled={isLoading} className="w-full">
          {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
          {isLoading ? '解析中...' : '开始解析'}
        </Button>
      </div>

      {status.message && (
        <div className={`p-3 rounded-xl text-sm flex items-center gap-3 ${
            status.type === 'success' ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300' :
            status.type === 'error' ? 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300' : ''
        }`}>
          {status.type === 'success' && <CheckCircle className="h-5 w-5" />}
          {status.type === 'error' && <AlertTriangle className="h-5 w-5" />}
          <span className="font-medium">{status.message}</span>
        </div>
      )}

      {/* 单个作品显示 */}
      {workInfo && (
        <div className="mt-6 p-4 bg-white/80 dark:bg-slate-700/50 rounded-2xl border border-slate-200 dark:border-slate-600 space-y-4">
          <div className="flex items-start gap-4">
            {workInfo.author?.avatar_thumb && (
              <img 
                src={workInfo.author.avatar_thumb.url_list?.[0]} 
                alt={workInfo.author.nickname}
                className="w-12 h-12 rounded-full object-cover"
              />
            )}
            <div className="flex-1">
              <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                {workInfo.author?.nickname || '未知作者'}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                {workInfo.desc || '暂无描述'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400">
            <span className="flex items-center gap-1">
              <Heart className="h-4 w-4" />
              {formatNumber(workInfo.statistics?.digg_count || 0)}
            </span>
            <span className="flex items-center gap-1">
              <MessageCircle className="h-4 w-4" />
              {formatNumber(workInfo.statistics?.comment_count || 0)}
            </span>
            <span className="flex items-center gap-1">
              <Share2 className="h-4 w-4" />
              {formatNumber(workInfo.statistics?.share_count || 0)}
            </span>
            <span className="ml-auto text-xs">
              {formatDate(workInfo.create_time)}
            </span>
          </div>

          {workInfo.video && (
            <Button
              onClick={() => downloadVideo(
                workInfo.video!.play_url,
                `${workInfo.author.nickname}_${workInfo.aweme_id}.mp4`
              )}
              className="w-full"
            >
              <Download className="mr-2 h-4 w-4" />
              下载视频
            </Button>
          )}
        </div>
      )}

      {/* 账号作品列表 */}
      {accountWorks.length > 0 && (
        <div className="mt-6 space-y-3">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100">
            作品列表 ({accountWorks.length} 个)
          </h3>
          <div className="max-h-96 overflow-y-auto space-y-2">
            {accountWorks.map((work) => (
              <div 
                key={work.aweme_id}
                className="p-3 bg-white/80 dark:bg-slate-700/50 rounded-xl border border-slate-200 dark:border-slate-600 hover:border-blue-400 dark:hover:border-blue-500 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-700 dark:text-slate-300 line-clamp-2">
                      {work.desc || '暂无描述'}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <Heart className="h-3 w-3" />
                        {formatNumber(work.statistics?.digg_count || 0)}
                      </span>
                      <span>{formatDate(work.create_time)}</span>
                    </div>
                  </div>
                  {work.video && (
                    <Button 
                      onClick={() => downloadVideo(
                        work.video!.play_url, 
                        `${work.author.nickname}_${work.aweme_id}.mp4`
                      )}
                      className="text-xs px-3 py-2 h-auto"
                    >
                      <Download className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
