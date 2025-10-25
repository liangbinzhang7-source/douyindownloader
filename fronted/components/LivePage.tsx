import React, { useState, useEffect } from 'react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';
import { ToggleSwitch } from './ui/ToggleSwitch';
import { Video, Radio, Square, Trash2, RefreshCw, Play, CheckCircle, XCircle, Clock } from 'lucide-react';
import { 
  getLiveStreamUrl, 
  getTikTokLiveStreamUrl, 
  startLiveRecord, 
  stopLiveRecord, 
  getLiveRecordTasks,
  stopAllLiveRecords,
  cleanupLiveTasks,
  getFFmpegStatus
} from '../services/api';

interface RecordTask {
  id: string;
  url: string;
  outputPath: string;
  startTime: string;
  status: 'running' | 'stopped' | 'error';
  platform: 'douyin' | 'tiktok';
  roomId: string;
  title?: string;
}

interface LiveRoomInfo {
  status: number;
  title?: string;
  room_id?: string;
  owner?: {
    nickname?: string;
  };
  stats?: {
    total_user_count?: number;
    like_count?: number;
  };
}

interface StreamUrls {
  flvUrls: string[];
  hlsUrls: string[];
  rtmpUrl?: string;
  quality: string[];
}

export const LivePage: React.FC = () => {
  const [platform, setPlatform] = useState<'douyin' | 'tiktok'>('douyin');
  const [liveUrl, setLiveUrl] = useState('');
  const [webRid, setWebRid] = useState('');
  const [roomId, setRoomId] = useState('');
  const [secUserId, setSecUserId] = useState('');
  const [cookie, setCookie] = useState('');
  
  const [roomInfo, setRoomInfo] = useState<LiveRoomInfo | null>(null);
  const [streamUrls, setStreamUrls] = useState<StreamUrls | null>(null);
  const [selectedStreamUrl, setSelectedStreamUrl] = useState('');
  
  const [tasks, setTasks] = useState<RecordTask[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  const [ffmpegStatus, setFFmpegStatus] = useState<{
    available: boolean;
    path: string | null;
    runningTasks: number;
    totalTasks: number;
  } | null>(null);

  // 检查 FFmpeg 状态
  const checkFFmpegStatus = async () => {
    try {
      const result = await getFFmpegStatus();
      if (result.success) {
        setFFmpegStatus(result.data);
      }
    } catch (error) {
      console.error('检查 FFmpeg 状态失败:', error);
    }
  };

  // 刷新任务列表
  const refreshTasks = async () => {
    try {
      const result = await getLiveRecordTasks();
      if (result.success) {
        setTasks(result.data);
      }
    } catch (error) {
      console.error('刷新任务列表失败:', error);
    }
  };

  // 初始化
  useEffect(() => {
    checkFFmpegStatus();
    refreshTasks();
    
    // 定时刷新任务状态
    const interval = setInterval(() => {
      refreshTasks();
      checkFFmpegStatus();
    }, 3000);
    
    return () => clearInterval(interval);
  }, []);

  // 显示消息
  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 5000);
  };

  // 从链接提取 web_rid
  const extractWebRid = (url: string): string | null => {
    const match = url.match(/live\.douyin\.com\/(\w+)/);
    return match ? match[1] : null;
  };

  // 获取推流地址
  const handleGetStreamUrl = async () => {
    if (!liveUrl && !webRid && !roomId) {
      showMessage('error', '请输入直播链接或房间ID');
      return;
    }

    setIsLoading(true);
    try {
      let result;
      
      if (platform === 'douyin') {
        // 抖音
        const extractedWebRid = liveUrl ? extractWebRid(liveUrl) : webRid;
        
        if (!extractedWebRid && !roomId) {
          showMessage('error', '无法从链接中提取房间信息');
          setIsLoading(false);
          return;
        }

        result = await getLiveStreamUrl({
          web_rid: extractedWebRid || undefined,
          room_id: roomId || undefined,
          sec_user_id: secUserId || undefined,
          cookie: cookie || undefined,
        });
      } else {
        // TikTok
        if (!roomId) {
          showMessage('error', 'TikTok 平台需要提供房间ID');
          setIsLoading(false);
          return;
        }

        result = await getTikTokLiveStreamUrl({
          room_id: roomId,
          cookie: cookie || undefined,
        });
      }

      if (result.success && result.data) {
        setRoomInfo(result.data.roomInfo);
        setStreamUrls(result.data.streamUrls);
        
        // 自动选择第一个可用的流地址
        if (result.data.streamUrls.flvUrls.length > 0) {
          setSelectedStreamUrl(result.data.streamUrls.flvUrls[0]);
        } else if (result.data.streamUrls.hlsUrls.length > 0) {
          setSelectedStreamUrl(result.data.streamUrls.hlsUrls[0]);
        } else if (result.data.streamUrls.rtmpUrl) {
          setSelectedStreamUrl(result.data.streamUrls.rtmpUrl);
        }
        
        showMessage('success', '获取推流地址成功');
      } else {
        showMessage('error', result.error || '获取推流地址失败');
      }
    } catch (error: any) {
      showMessage('error', error.message || '网络请求失败');
    } finally {
      setIsLoading(false);
    }
  };

  // 开始录制
  const handleStartRecord = async () => {
    if (!selectedStreamUrl) {
      showMessage('error', '请先获取推流地址');
      return;
    }

    if (!roomInfo?.room_id) {
      showMessage('error', '缺少房间信息');
      return;
    }

    setIsLoading(true);
    try {
      const result = await startLiveRecord({
        platform,
        stream_url: selectedStreamUrl,
        room_id: roomInfo.room_id,
        title: roomInfo.title,
      });

      if (result.success) {
        showMessage('success', '开始录制成功');
        await refreshTasks();
      } else {
        showMessage('error', result.error || '开始录制失败');
      }
    } catch (error: any) {
      showMessage('error', error.message || '启动录制失败');
    } finally {
      setIsLoading(false);
    }
  };

  // 停止录制
  const handleStopRecord = async (taskId: string) => {
    try {
      const result = await stopLiveRecord(taskId);
      if (result.success) {
        showMessage('success', '停止录制成功');
        await refreshTasks();
      } else {
        showMessage('error', result.error || '停止录制失败');
      }
    } catch (error: any) {
      showMessage('error', error.message || '停止录制失败');
    }
  };

  // 停止所有录制
  const handleStopAll = async () => {
    try {
      const result = await stopAllLiveRecords();
      if (result.success) {
        showMessage('success', `已停止 ${result.count} 个录制任务`);
        await refreshTasks();
      }
    } catch (error: any) {
      showMessage('error', '停止所有录制失败');
    }
  };

  // 清理任务
  const handleCleanup = async () => {
    try {
      const result = await cleanupLiveTasks();
      if (result.success) {
        showMessage('success', `已清理 ${result.count} 个任务`);
        await refreshTasks();
      }
    } catch (error: any) {
      showMessage('error', '清理任务失败');
    }
  };

  // 格式化时长
  const formatDuration = (startTime: string): string => {
    const start = new Date(startTime);
    const now = new Date();
    const diff = Math.floor((now.getTime() - start.getTime()) / 1000);
    
    const hours = Math.floor(diff / 3600);
    const minutes = Math.floor((diff % 3600) / 60);
    const seconds = diff % 60;
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Video className="h-6 w-6 text-red-500" />
          直播录制
        </h2>
        <div className="flex items-center gap-2">
          <Button
            onClick={refreshTasks}
            variant="secondary"
            size="sm"
            className="flex items-center gap-2"
          >
            <RefreshCw className="h-4 w-4" />
            刷新
          </Button>
        </div>
      </div>

      {/* FFmpeg 状态 */}
      {ffmpegStatus && (
        <div className={`p-4 rounded-lg border ${
          ffmpegStatus.available 
            ? 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-700' 
            : 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-700'
        }`}>
          <div className="flex items-center gap-2">
            {ffmpegStatus.available ? (
              <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
            ) : (
              <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
            )}
            <span className="font-semibold">
              FFmpeg {ffmpegStatus.available ? '已就绪' : '未安装'}
            </span>
          </div>
          {ffmpegStatus.available && (
            <div className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              <div>路径: {ffmpegStatus.path}</div>
              <div>运行中任务: {ffmpegStatus.runningTasks} / 总任务: {ffmpegStatus.totalTasks}</div>
            </div>
          )}
          {!ffmpegStatus.available && (
            <div className="mt-2 text-sm text-red-600 dark:text-red-400">
              请安装 FFmpeg: https://ffmpeg.org/download.html
            </div>
          )}
        </div>
      )}

      {/* 消息提示 */}
      {message && (
        <div className={`p-4 rounded-lg border ${
          message.type === 'success'
            ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-900/20 dark:border-green-700 dark:text-green-400'
            : 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-700 dark:text-red-400'
        }`}>
          {message.text}
        </div>
      )}

      {/* 平台选择 */}
      <div className="bg-white/80 dark:bg-slate-800/50 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
        <h3 className="font-semibold mb-4 text-slate-800 dark:text-slate-100">选择平台</h3>
        <div className="flex gap-4">
          <Button
            onClick={() => setPlatform('douyin')}
            variant={platform === 'douyin' ? 'primary' : 'secondary'}
            className="flex-1"
          >
            🔥 抖音直播
          </Button>
          <Button
            onClick={() => setPlatform('tiktok')}
            variant={platform === 'tiktok' ? 'primary' : 'secondary'}
            className="flex-1"
          >
            🎵 TikTok 直播
          </Button>
        </div>
      </div>

      {/* 获取推流地址 */}
      <div className="bg-white/80 dark:bg-slate-800/50 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
        <h3 className="font-semibold mb-4 text-slate-800 dark:text-slate-100">
          <Radio className="inline h-5 w-5 mr-2" />
          获取推流地址
        </h3>
        
        <div className="space-y-4">
          {platform === 'douyin' && (
            <>
              <Input
                label="直播链接 (可选)"
                value={liveUrl}
                onChange={(e) => setLiveUrl(e.target.value)}
                placeholder="https://live.douyin.com/xxxxx"
              />
              <div className="text-center text-sm text-slate-500">或</div>
              <Input
                label="Web RID (可选)"
                value={webRid}
                onChange={(e) => setWebRid(e.target.value)}
                placeholder="从链接中提取的 Web RID"
              />
              <Input
                label="Room ID (可选)"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                placeholder="房间 ID"
              />
              <Input
                label="Sec User ID (可选)"
                value={secUserId}
                onChange={(e) => setSecUserId(e.target.value)}
                placeholder="需要配合 Room ID 使用"
              />
            </>
          )}
          
          {platform === 'tiktok' && (
            <Input
              label="Room ID"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              placeholder="TikTok 房间 ID"
              required
            />
          )}
          
          <Textarea
            label="Cookie (可选)"
            value={cookie}
            onChange={(e) => setCookie(e.target.value)}
            placeholder="如需要可填入 Cookie"
            rows={3}
          />
          
          <Button
            onClick={handleGetStreamUrl}
            disabled={isLoading || !ffmpegStatus?.available}
            className="w-full"
          >
            {isLoading ? '获取中...' : '获取推流地址'}
          </Button>
        </div>
      </div>

      {/* 直播间信息 */}
      {roomInfo && (
        <div className="bg-white/80 dark:bg-slate-800/50 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <h3 className="font-semibold mb-4 text-slate-800 dark:text-slate-100">直播间信息</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600 dark:text-slate-400">状态:</span>
              <span className={roomInfo.status === 2 ? 'text-green-600 font-semibold' : 'text-red-600'}>
                {roomInfo.status === 2 ? '🔴 直播中' : '⚫ 未开播'}
              </span>
            </div>
            {roomInfo.title && (
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">标题:</span>
                <span className="text-slate-800 dark:text-slate-100">{roomInfo.title}</span>
              </div>
            )}
            {roomInfo.owner?.nickname && (
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-400">主播:</span>
                <span className="text-slate-800 dark:text-slate-100">{roomInfo.owner.nickname}</span>
              </div>
            )}
            {roomInfo.stats && (
              <>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">观看人数:</span>
                  <span className="text-slate-800 dark:text-slate-100">{roomInfo.stats.total_user_count?.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600 dark:text-slate-400">点赞数:</span>
                  <span className="text-slate-800 dark:text-slate-100">{roomInfo.stats.like_count?.toLocaleString()}</span>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* 推流地址 */}
      {streamUrls && (
        <div className="bg-white/80 dark:bg-slate-800/50 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
          <h3 className="font-semibold mb-4 text-slate-800 dark:text-slate-100">推流地址</h3>
          <div className="space-y-4">
            {streamUrls.flvUrls.length > 0 && (
              <div>
                <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                  FLV 流地址
                </label>
                {streamUrls.flvUrls.map((url, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="radio"
                      name="stream_url"
                      checked={selectedStreamUrl === url}
                      onChange={() => setSelectedStreamUrl(url)}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <div className="text-xs text-slate-500">
                        {streamUrls.quality[index] || `质量 ${index + 1}`}
                      </div>
                      <input
                        type="text"
                        value={url}
                        readOnly
                        className="w-full px-3 py-1 text-xs bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {streamUrls.hlsUrls.length > 0 && (
              <div>
                <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                  HLS 流地址
                </label>
                {streamUrls.hlsUrls.map((url, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <input
                      type="radio"
                      name="stream_url"
                      checked={selectedStreamUrl === url}
                      onChange={() => setSelectedStreamUrl(url)}
                      className="mt-1"
                    />
                    <input
                      type="text"
                      value={url}
                      readOnly
                      className="flex-1 px-3 py-1 text-xs bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded"
                    />
                  </div>
                ))}
              </div>
            )}
            
            {streamUrls.rtmpUrl && (
              <div>
                <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">
                  RTMP 流地址
                </label>
                <div className="flex gap-2">
                  <input
                    type="radio"
                    name="stream_url"
                    checked={selectedStreamUrl === streamUrls.rtmpUrl}
                    onChange={() => setSelectedStreamUrl(streamUrls.rtmpUrl!)}
                    className="mt-1"
                  />
                  <input
                    type="text"
                    value={streamUrls.rtmpUrl}
                    readOnly
                    className="flex-1 px-3 py-1 text-xs bg-slate-100 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded"
                  />
                </div>
              </div>
            )}
            
            <Button
              onClick={handleStartRecord}
              disabled={!selectedStreamUrl || isLoading || roomInfo?.status !== 2}
              className="w-full flex items-center justify-center gap-2"
            >
              <Play className="h-4 w-4" />
              开始录制
            </Button>
          </div>
        </div>
      )}

      {/* 录制任务列表 */}
      <div className="bg-white/80 dark:bg-slate-800/50 rounded-xl p-6 border border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-slate-800 dark:text-slate-100">录制任务</h3>
          <div className="flex gap-2">
            <Button
              onClick={handleStopAll}
              variant="secondary"
              size="sm"
              disabled={tasks.filter(t => t.status === 'running').length === 0}
            >
              停止全部
            </Button>
            <Button
              onClick={handleCleanup}
              variant="secondary"
              size="sm"
              disabled={tasks.filter(t => t.status !== 'running').length === 0}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
        
        {tasks.length === 0 ? (
          <div className="text-center py-8 text-slate-500 dark:text-slate-400">
            暂无录制任务
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="p-4 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`w-2 h-2 rounded-full ${
                        task.status === 'running' ? 'bg-green-500 animate-pulse' :
                        task.status === 'error' ? 'bg-red-500' : 'bg-slate-400'
                      }`} />
                      <span className="font-semibold text-slate-800 dark:text-slate-100">
                        {task.title || task.roomId}
                      </span>
                      <span className="text-xs px-2 py-1 rounded-full bg-slate-200 dark:bg-slate-600">
                        {task.platform === 'douyin' ? '抖音' : 'TikTok'}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 space-y-1">
                      <div className="flex items-center gap-2">
                        <Clock className="h-3 w-3" />
                        {task.status === 'running' ? (
                          <span>录制中 · {formatDuration(task.startTime)}</span>
                        ) : (
                          <span>{task.status === 'stopped' ? '已停止' : '错误'}</span>
                        )}
                      </div>
                      <div className="truncate">文件: {task.outputPath}</div>
                    </div>
                  </div>
                  {task.status === 'running' && (
                    <Button
                      onClick={() => handleStopRecord(task.id)}
                      variant="secondary"
                      size="sm"
                      className="flex items-center gap-1"
                    >
                      <Square className="h-3 w-3" />
                      停止
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

