import React, { useState } from 'react';
import type { VideoAnalysisResult, WorkInfo, ScriptTableRow, ImitationTableRow } from '../types';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { Loader2, CheckCircle, AlertTriangle, Sparkles, Film, Lightbulb, TrendingUp, Camera, Palette, Table, Clapperboard } from 'lucide-react';
import { extractLink, getWorkDetail, analyzeVideo, getGeminiApiKey, saveGeminiApiKey } from '../services/api';

export const AnalyzePage: React.FC = () => {
  const [url, setUrl] = useState('');
  const [apiKey, setApiKey] = useState(getGeminiApiKey());
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error' | 'idle'; message: string }>({ type: 'idle', message: '' });
  const [analysisResult, setAnalysisResult] = useState<VideoAnalysisResult | null>(null);
  const [workInfo, setWorkInfo] = useState<WorkInfo | null>(null);
  const [showRawResponse, setShowRawResponse] = useState(false);

  const handleAnalyze = async () => {
    if (!url) {
      setStatus({ type: 'error', message: '请输入视频链接后再开始分析。' });
      return;
    }

    if (!apiKey) {
      setStatus({ type: 'error', message: '请先设置 Gemini API Key。' });
      return;
    }

    setIsLoading(true);
    setStatus({ type: 'idle', message: '' });
    setAnalysisResult(null);
    setWorkInfo(null);

    try {
      // 保存 API Key
      saveGeminiApiKey(apiKey);

      // 解析链接获取作品 ID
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

      // 获取作品详情
      const detailResult = await getWorkDetail(awemeId);
      
      if (!detailResult.success || !detailResult.data) {
        setStatus({ type: 'error', message: detailResult.error || '获取作品详情失败' });
        setIsLoading(false);
        return;
      }

      const work = detailResult.data;
      setWorkInfo(work);

      if (!work.video || !work.video.play_url) {
        setStatus({ type: 'error', message: '该作品不是视频或无法获取视频地址' });
        setIsLoading(false);
        return;
      }

      // 开始分析视频
      setStatus({ type: 'idle', message: '正在分析视频，这可能需要 1-2 分钟，请耐心等待...' });
      
      const analysisResponse = await analyzeVideo({
        videoUrl: work.video.play_url,
        geminiApiKey: apiKey,
      });

      if (!analysisResponse.success) {
        setStatus({ type: 'error', message: analysisResponse.error || '视频分析失败' });
        setIsLoading(false);
        return;
      }

      setAnalysisResult(analysisResponse as VideoAnalysisResult);
      setStatus({ type: 'success', message: '视频分析完成！' });
    } catch (error: any) {
      setStatus({ type: 'error', message: error.message || '分析失败，请检查链接或网络设置。' });
    } finally {
      setIsLoading(false);
    }
  };

  const getPriorityColor = (priority: 'high' | 'medium' | 'low') => {
    switch (priority) {
      case 'high':
        return 'text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30';
      case 'medium':
        return 'text-yellow-600 dark:text-yellow-400 bg-yellow-100 dark:bg-yellow-900/30';
      case 'low':
        return 'text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30';
    }
  };

  const getPriorityLabel = (priority: 'high' | 'medium' | 'low') => {
    switch (priority) {
      case 'high':
        return '高';
      case 'medium':
        return '中';
      case 'low':
        return '低';
    }
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            Gemini API Key
          </label>
          <Input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="请输入你的 Gemini API Key"
            disabled={isLoading}
          />
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            API Key 仅保存在本地浏览器，不会上传到服务器。可前往{' '}
            <a
              href="https://aistudio.google.com/apikey"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 hover:text-blue-600 dark:text-blue-400 dark:hover:text-blue-300 underline"
            >
              Google AI Studio
            </a>
            {' '}获取。
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            视频链接
          </label>
          <Input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="粘贴抖音视频分享链接..."
            disabled={isLoading}
          />
        </div>

        <Button onClick={handleAnalyze} disabled={isLoading || !apiKey} className="w-full">
          {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Sparkles className="mr-2 h-5 w-5" />}
          {isLoading ? '分析中...' : '开始分析'}
        </Button>
      </div>

      {status.message && (
        <div className={`p-3 rounded-xl text-sm flex items-center gap-3 ${
            status.type === 'success' ? 'bg-green-100 dark:bg-green-900/50 text-green-700 dark:text-green-300' :
            status.type === 'error' ? 'bg-red-100 dark:bg-red-900/50 text-red-700 dark:text-red-300' :
            'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300'
        }`}>
          {status.type === 'success' && <CheckCircle className="h-5 w-5" />}
          {status.type === 'error' && <AlertTriangle className="h-5 w-5" />}
          {status.type === 'idle' && <Loader2 className="h-5 w-5 animate-spin" />}
          <span className="font-medium">{status.message}</span>
        </div>
      )}

      {/* 视频信息 */}
      {workInfo && (
        <div className="p-4 bg-white/80 dark:bg-slate-700/50 rounded-2xl border border-slate-200 dark:border-slate-600">
          <div className="flex items-start gap-3">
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
        </div>
      )}

      {/* 分析结果 */}
      {analysisResult?.success && analysisResult.analysis && (
        <div className="space-y-4">
          {/* 视频概述 */}
          {analysisResult.analysis.videoOverview && (
            <div className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-2xl border border-blue-200 dark:border-blue-700">
              <div className="flex items-center gap-2 mb-3">
                <Film className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <h3 className="font-semibold text-slate-800 dark:text-slate-100">视频概述</h3>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {analysisResult.analysis.videoOverview}
              </p>
            </div>
          )}

          {/* 原视频脚本分析表格 */}
          {analysisResult.analysis.scriptTable && analysisResult.analysis.scriptTable.length > 0 && (
            <div className="p-4 bg-white/80 dark:bg-slate-700/50 rounded-2xl border border-slate-200 dark:border-slate-600">
              <div className="flex items-center gap-2 mb-3">
                <Table className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                  原视频脚本分析 ({analysisResult.analysis.scriptTable.length} 个镜头)
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-purple-100 dark:bg-purple-900/30">
                      <th className="border border-slate-300 dark:border-slate-600 px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-300">序号</th>
                      <th className="border border-slate-300 dark:border-slate-600 px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-300">时间点</th>
                      <th className="border border-slate-300 dark:border-slate-600 px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-300">画面描述</th>
                      <th className="border border-slate-300 dark:border-slate-600 px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-300">台词内容</th>
                      <th className="border border-slate-300 dark:border-slate-600 px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-300">镜头类型</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysisResult.analysis.scriptTable.map((row: ScriptTableRow, index: number) => (
                      <tr key={index} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="border border-slate-300 dark:border-slate-600 px-3 py-2 text-slate-700 dark:text-slate-300">{row.序号}</td>
                        <td className="border border-slate-300 dark:border-slate-600 px-3 py-2 text-slate-700 dark:text-slate-300 whitespace-nowrap">{row.时间点}</td>
                        <td className="border border-slate-300 dark:border-slate-600 px-3 py-2 text-slate-700 dark:text-slate-300">{row.画面描述}</td>
                        <td className="border border-slate-300 dark:border-slate-600 px-3 py-2 text-slate-700 dark:text-slate-300">{row.台词内容}</td>
                        <td className="border border-slate-300 dark:border-slate-600 px-3 py-2 text-slate-700 dark:text-slate-300 whitespace-nowrap">{row.镜头类型}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 模仿方案设计表格 */}
          {analysisResult.analysis.imitationTable && analysisResult.analysis.imitationTable.length > 0 && (
            <div className="p-4 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl border border-amber-200 dark:border-amber-700">
              <div className="flex items-center gap-2 mb-3">
                <Clapperboard className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                  模仿方案设计 ({analysisResult.analysis.imitationTable.length} 个分镜)
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-amber-100 dark:bg-amber-900/30">
                      <th className="border border-amber-300 dark:border-amber-700 px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-300">序号</th>
                      <th className="border border-amber-300 dark:border-amber-700 px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-300">分镜设计</th>
                      <th className="border border-amber-300 dark:border-amber-700 px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-300">建议台词</th>
                      <th className="border border-amber-300 dark:border-amber-700 px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-300">拍摄要点</th>
                      <th className="border border-amber-300 dark:border-amber-700 px-3 py-2 text-left font-semibold text-slate-700 dark:text-slate-300">时长</th>
                    </tr>
                  </thead>
                  <tbody>
                    {analysisResult.analysis.imitationTable.map((row: ImitationTableRow, index: number) => (
                      <tr key={index} className="hover:bg-amber-50/50 dark:hover:bg-amber-900/10">
                        <td className="border border-amber-300 dark:border-amber-700 px-3 py-2 text-slate-700 dark:text-slate-300">{row.序号}</td>
                        <td className="border border-amber-300 dark:border-amber-700 px-3 py-2 text-slate-700 dark:text-slate-300">{row.分镜设计}</td>
                        <td className="border border-amber-300 dark:border-amber-700 px-3 py-2 text-slate-700 dark:text-slate-300">{row.建议台词}</td>
                        <td className="border border-amber-300 dark:border-amber-700 px-3 py-2 text-slate-700 dark:text-slate-300">{row.拍摄要点}</td>
                        <td className="border border-amber-300 dark:border-amber-700 px-3 py-2 text-slate-700 dark:text-slate-300 whitespace-nowrap">{row.时长}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 创作要点 */}
          {analysisResult.analysis.creativePoints && analysisResult.analysis.creativePoints.length > 0 && (
            <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-2xl border border-green-200 dark:border-green-700">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="h-5 w-5 text-green-600 dark:text-green-400" />
                <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                  创作要点 ({analysisResult.analysis.creativePoints.length} 条)
                </h3>
              </div>
              <ul className="space-y-2">
                {analysisResult.analysis.creativePoints.map((point: string, index: number) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <span className="inline-flex items-center justify-center w-5 h-5 text-xs font-semibold text-white bg-green-500 rounded-full flex-shrink-0 mt-0.5">
                      {index + 1}
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 兼容旧版：总体概述 */}
          {!analysisResult.analysis.videoOverview && analysisResult.analysis.summary && (
            <div className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-2xl border border-blue-200 dark:border-blue-700">
              <div className="flex items-center gap-2 mb-3">
                <Film className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                <h3 className="font-semibold text-slate-800 dark:text-slate-100">总体概述</h3>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                {analysisResult.analysis.summary}
              </p>
            </div>
          )}

          {/* 分镜分析 */}
          {analysisResult.analysis.scenes && analysisResult.analysis.scenes.length > 0 && (
            <div className="p-4 bg-white/80 dark:bg-slate-700/50 rounded-2xl border border-slate-200 dark:border-slate-600">
              <div className="flex items-center gap-2 mb-3">
                <Camera className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                  分镜分析 ({analysisResult.analysis.scenes.length} 个镜头)
                </h3>
              </div>
              <div className="space-y-3">
                {analysisResult.analysis.scenes.map((scene, index) => (
                  <div 
                    key={index}
                    className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-600"
                  >
                    <div className="flex items-start gap-2 mb-2">
                      <span className="inline-flex items-center justify-center w-6 h-6 text-xs font-semibold text-white bg-purple-500 rounded-full">
                        {index + 1}
                      </span>
                      <span className="text-xs font-medium text-purple-600 dark:text-purple-400">
                        {scene.timestamp}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 mb-2">
                      {scene.description}
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="font-medium text-slate-600 dark:text-slate-400">构图：</span>
                        <span className="text-slate-700 dark:text-slate-300">{scene.composition}</span>
                      </div>
                      <div>
                        <span className="font-medium text-slate-600 dark:text-slate-400">运镜：</span>
                        <span className="text-slate-700 dark:text-slate-300">{scene.cameraMovement}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 技术细节 */}
          {analysisResult.analysis.technicalDetails && (
            <div className="p-4 bg-white/80 dark:bg-slate-700/50 rounded-2xl border border-slate-200 dark:border-slate-600">
              <div className="flex items-center gap-2 mb-3">
                <Palette className="h-5 w-5 text-cyan-600 dark:text-cyan-400" />
                <h3 className="font-semibold text-slate-800 dark:text-slate-100">技术细节</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {analysisResult.analysis.technicalDetails.overallPacing && (
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                    <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">节奏</div>
                    <div className="text-sm text-slate-700 dark:text-slate-300">
                      {analysisResult.analysis.technicalDetails.overallPacing}
                    </div>
                  </div>
                )}
                {analysisResult.analysis.technicalDetails.lightingQuality && (
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                    <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">光线</div>
                    <div className="text-sm text-slate-700 dark:text-slate-300">
                      {analysisResult.analysis.technicalDetails.lightingQuality}
                    </div>
                  </div>
                )}
                {analysisResult.analysis.technicalDetails.colorGrading && (
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                    <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">色彩</div>
                    <div className="text-sm text-slate-700 dark:text-slate-300">
                      {analysisResult.analysis.technicalDetails.colorGrading}
                    </div>
                  </div>
                )}
                {analysisResult.analysis.technicalDetails.audioSync && (
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                    <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">音频</div>
                    <div className="text-sm text-slate-700 dark:text-slate-300">
                      {analysisResult.analysis.technicalDetails.audioSync}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 优化建议 */}
          {analysisResult.analysis.recommendations && analysisResult.analysis.recommendations.length > 0 && (
            <div className="p-4 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl border border-amber-200 dark:border-amber-700">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                  优化建议 ({analysisResult.analysis.recommendations.length} 条)
                </h3>
              </div>
              <div className="space-y-2">
                {analysisResult.analysis.recommendations.map((rec, index) => (
                  <div 
                    key={index}
                    className="p-3 bg-white/50 dark:bg-slate-800/30 rounded-xl border border-amber-200 dark:border-amber-700/50"
                  >
                    <div className="flex items-start gap-2">
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(rec.priority)}`}>
                          {getPriorityLabel(rec.priority)}
                        </span>
                        <span className="text-xs font-medium text-slate-600 dark:text-slate-400 px-2 py-1 bg-slate-100 dark:bg-slate-700 rounded-full">
                          {rec.category}
                        </span>
                      </div>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-slate-300 mt-2">
                      {rec.suggestion}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 原始响应（可折叠） */}
          {analysisResult.analysis.rawResponse && (
            <div className="p-4 bg-white/80 dark:bg-slate-700/50 rounded-2xl border border-slate-200 dark:border-slate-600">
              <button
                onClick={() => setShowRawResponse(!showRawResponse)}
                className="flex items-center gap-2 w-full text-left"
              >
                <TrendingUp className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                  完整分析报告
                </h3>
                <span className="ml-auto text-xs text-slate-500 dark:text-slate-400">
                  {showRawResponse ? '收起' : '展开'}
                </span>
              </button>
              {showRawResponse && (
                <pre className="mt-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl text-xs text-slate-700 dark:text-slate-300 overflow-x-auto whitespace-pre-wrap">
                  {analysisResult.analysis.rawResponse}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

