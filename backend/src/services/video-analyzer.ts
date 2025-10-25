/**
 * 视频分析服务 - 使用 Gemini 2.5 Pro API 分析视频内容
 */

import { GoogleGenerativeAI, Part } from '@google/generative-ai';
import axios from 'axios';
import { existsSync, mkdirSync, writeFileSync, readFileSync, unlinkSync } from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import nodeFetch from 'node-fetch';
import HttpsProxyAgent from 'https-proxy-agent';

/**
 * 创建支持代理的自定义 fetch 函数
 */
function createProxyFetch() {
  const proxyUrl = process.env.https_proxy || process.env.HTTPS_PROXY || 
                   process.env.http_proxy || process.env.HTTP_PROXY;
  
  if (proxyUrl) {
    console.log(`🔧 使用代理: ${proxyUrl}`);
    const agent: any = new (HttpsProxyAgent as any)(proxyUrl);
    
    return async (url: string, options: any = {}) => {
      return nodeFetch(url, {
        ...options,
        agent,
      });
    };
  }
  
  // 如果没有配置代理，使用标准的 node-fetch
  return nodeFetch as any;
}

export interface VideoAnalysisRequest {
  videoUrl: string;
  prompt?: string;
  geminiApiKey?: string;
}

export interface VideoAnalysisResult {
  success: boolean;
  analysis?: {
    summary: string;
    scenes: Scene[];
    recommendations: Recommendation[];
    technicalDetails: TechnicalDetails;
    rawResponse: string;
  };
  error?: string;
}

export interface Scene {
  timestamp: string;
  description: string;
  composition: string;
  cameraMovement: string;
}

export interface Recommendation {
  category: string;
  suggestion: string;
  priority: 'high' | 'medium' | 'low';
}

export interface TechnicalDetails {
  overallPacing: string;
  lightingQuality: string;
  colorGrading: string;
  audioSync: string;
}

/**
 * 视频分析服务类
 */
export class VideoAnalyzer {
  private apiKey: string;
  private genAI: GoogleGenerativeAI;
  private tempDir: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.GEMINI_API_KEY || '';
    if (!this.apiKey) {
      throw new Error('未提供 Gemini API Key，请设置环境变量 GEMINI_API_KEY 或在请求中提供');
    }
    
    // 初始化 Gemini AI（代理已在 app.ts 中全局配置）
    this.genAI = new GoogleGenerativeAI(this.apiKey);
    
    this.tempDir = path.join(process.cwd(), 'temp', 'videos');
    
    // 确保临时目录存在
    if (!existsSync(this.tempDir)) {
      mkdirSync(this.tempDir, { recursive: true });
    }
  }

  /**
   * 下载视频到本地临时文件
   */
  private async downloadVideo(videoUrl: string): Promise<string> {
    try {
      const response = await axios.get(videoUrl, {
        headers: {
          'Referer': 'https://www.douyin.com/',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        },
        responseType: 'arraybuffer',
        timeout: 120000,
      });

      const tempFileName = `${randomUUID()}.mp4`;
      const tempFilePath = path.join(this.tempDir, tempFileName);
      
      writeFileSync(tempFilePath, response.data);
      
      return tempFilePath;
    } catch (error: any) {
      throw new Error(`视频下载失败: ${error.message}`);
    }
  }

  /**
   * 将视频文件转换为 Gemini API 可接受的格式
   */
  private async prepareVideoForGemini(filePath: string): Promise<Part> {
    try {
      const videoData = readFileSync(filePath);
      const base64Video = videoData.toString('base64');

      return {
        inlineData: {
          data: base64Video,
          mimeType: 'video/mp4',
        },
      };
    } catch (error: any) {
      throw new Error(`视频准备失败: ${error.message}`);
    }
  }

  /**
   * 解析 Markdown 表格
   */
  private parseMarkdownTable(tableText: string): any[] {
    const lines = tableText.trim().split('\n');
    if (lines.length < 3) return []; // 至少需要表头、分隔符和一行数据

    // 解析表头
    const headers = lines[0]
      .split('|')
      .map(h => h.trim())
      .filter(h => h);

    // 跳过分隔符行（第二行）
    // 解析数据行
    const rows: any[] = [];
    for (let i = 2; i < lines.length; i++) {
      const cells = lines[i]
        .split('|')
        .map(c => c.trim())
        .filter(c => c);

      if (cells.length === headers.length) {
        const row: any = {};
        headers.forEach((header, index) => {
          row[header] = cells[index];
        });
        rows.push(row);
      }
    }

    return rows;
  }

  /**
   * 解析 Gemini 返回的分析结果
   */
  private parseAnalysisResponse(responseText: string): {
    summary: string;
    scenes: Scene[];
    recommendations: Recommendation[];
    technicalDetails: TechnicalDetails;
    videoOverview?: string;
    scriptTable?: any[];
    imitationTable?: any[];
    creativePoints?: string[];
  } {
    // 提供默认值
    const result: any = {
      summary: '',
      scenes: [] as Scene[],
      recommendations: [] as Recommendation[],
      technicalDetails: {
        overallPacing: '',
        lightingQuality: '',
        colorGrading: '',
        audioSync: '',
      },
      videoOverview: '',
      scriptTable: [],
      imitationTable: [],
      creativePoints: [],
    };

    try {
      // 提取视频概述
      const overviewMatch = responseText.match(/###?\s*视频概述[\s\S]*?\n([\s\S]*?)(?=\n###|$)/);
      if (overviewMatch) {
        result.videoOverview = overviewMatch[1].trim();
        result.summary = overviewMatch[1].trim(); // 兼容旧版本
      }

      // 提取原视频脚本分析表格
      const scriptTableMatch = responseText.match(/###?\s*原视频脚本分析表格[\s\S]*?\n([\s\S]*?)(?=\n###|$)/);
      if (scriptTableMatch) {
        const tableText = scriptTableMatch[1].trim();
        result.scriptTable = this.parseMarkdownTable(tableText);
      }

      // 提取模仿方案设计表格
      const imitationTableMatch = responseText.match(/###?\s*模仿方案设计表格[\s\S]*?\n([\s\S]*?)(?=\n###|$)/);
      if (imitationTableMatch) {
        const tableText = imitationTableMatch[1].trim();
        result.imitationTable = this.parseMarkdownTable(tableText);
      }

      // 提取创作要点
      const creativeMatch = responseText.match(/###?\s*创作要点[\s\S]*?\n([\s\S]*?)(?=\n###|$)/);
      if (creativeMatch) {
        const pointsText = creativeMatch[1].trim();
        result.creativePoints = pointsText
          .split('\n')
          .map(line => line.replace(/^[-*•]\s*/, '').trim())
          .filter(line => line.length > 0);
      }

      // 兼容旧格式：提取总结
      const summaryMatch = responseText.match(/## 总体概述[\s\S]*?\n([\s\S]*?)(?=\n##|$)/);
      if (summaryMatch && !result.summary) {
        result.summary = summaryMatch[1].trim();
      } else if (!result.summary) {
        // 如果没有找到明确的总结部分，使用前几行作为总结
        const lines = responseText.split('\n').filter(line => line.trim());
        result.summary = lines.slice(0, 3).join('\n');
      }

      // 提取分镜信息
      const scenesMatch = responseText.match(/## 分镜分析[\s\S]*?\n([\s\S]*?)(?=\n##|$)/);
      if (scenesMatch) {
        const sceneBlocks = scenesMatch[1].split(/\n(?=\*\*分镜|\d+\.)/);
        sceneBlocks.forEach(block => {
          const timestampMatch = block.match(/时间[：:]\s*([^\n]+)/);
          const descMatch = block.match(/(?:内容|描述)[：:]\s*([^\n]+)/);
          const compMatch = block.match(/构图[：:]\s*([^\n]+)/);
          const cameraMatch = block.match(/(?:运镜|镜头运动)[：:]\s*([^\n]+)/);

          if (timestampMatch || descMatch) {
            result.scenes.push({
              timestamp: timestampMatch?.[1]?.trim() || '未知',
              description: descMatch?.[1]?.trim() || block.substring(0, 100),
              composition: compMatch?.[1]?.trim() || '未说明',
              cameraMovement: cameraMatch?.[1]?.trim() || '未说明',
            });
          }
        });
      }

      // 提取建议
      const recommendationsMatch = responseText.match(/## (?:建议|优化建议|改进建议)[\s\S]*?\n([\s\S]*?)(?=\n##|$)/);
      if (recommendationsMatch) {
        const recLines = recommendationsMatch[1].split('\n').filter(line => line.trim());
        recLines.forEach(line => {
          const cleanLine = line.replace(/^[•\-*\d.]+\s*/, '').trim();
          if (cleanLine.length > 5) {
            let priority: 'high' | 'medium' | 'low' = 'medium';
            let category = '通用建议';

            if (cleanLine.match(/重要|关键|必须|建议优先/i)) priority = 'high';
            else if (cleanLine.match(/可以|尝试|考虑/i)) priority = 'low';

            if (cleanLine.match(/构图|画面/i)) category = '构图';
            else if (cleanLine.match(/运镜|镜头/i)) category = '运镜';
            else if (cleanLine.match(/剪辑|节奏/i)) category = '剪辑';
            else if (cleanLine.match(/光线|照明/i)) category = '光线';
            else if (cleanLine.match(/色彩|调色/i)) category = '色彩';

            result.recommendations.push({
              category,
              suggestion: cleanLine,
              priority,
            });
          }
        });
      }

      // 提取技术细节
      const technicalMatch = responseText.match(/## 技术细节[\s\S]*?\n([\s\S]*?)(?=\n##|$)/);
      if (technicalMatch) {
        const techText = technicalMatch[1];
        const pacingMatch = techText.match(/(?:节奏|Pacing)[：:]\s*([^\n]+)/);
        const lightingMatch = techText.match(/(?:光线|照明|Lighting)[：:]\s*([^\n]+)/);
        const colorMatch = techText.match(/(?:色彩|调色|Color)[：:]\s*([^\n]+)/);
        const audioMatch = techText.match(/(?:音频|声音|Audio)[：:]\s*([^\n]+)/);

        if (pacingMatch) result.technicalDetails.overallPacing = pacingMatch[1].trim();
        if (lightingMatch) result.technicalDetails.lightingQuality = lightingMatch[1].trim();
        if (colorMatch) result.technicalDetails.colorGrading = colorMatch[1].trim();
        if (audioMatch) result.technicalDetails.audioSync = audioMatch[1].trim();
      }

      // 如果没有提取到场景，尝试从整体文本中提取
      if (result.scenes.length === 0) {
        const lines = responseText.split('\n');
        let currentScene: Partial<Scene> = {};
        lines.forEach(line => {
          if (line.match(/^\d+[:：.]|^场景|^分镜/)) {
            if (currentScene.description) {
              result.scenes.push({
                timestamp: currentScene.timestamp || '未知',
                description: currentScene.description,
                composition: currentScene.composition || '未说明',
                cameraMovement: currentScene.cameraMovement || '未说明',
              });
            }
            currentScene = { description: line.trim() };
          }
        });
        if (currentScene.description) {
          result.scenes.push({
            timestamp: currentScene.timestamp || '未知',
            description: currentScene.description,
            composition: currentScene.composition || '未说明',
            cameraMovement: currentScene.cameraMovement || '未说明',
          });
        }
      }

      // 如果还是没有建议，添加一个通用建议
      if (result.recommendations.length === 0) {
        result.recommendations.push({
          category: '通用建议',
          suggestion: '视频整体质量良好，继续保持当前的创作风格。',
          priority: 'low',
        });
      }

    } catch (error) {
      console.error('解析分析结果时出错:', error);
    }

    return result;
  }

  /**
   * 分析视频
   */
  async analyzeVideo(request: VideoAnalysisRequest): Promise<VideoAnalysisResult> {
    let tempFilePath: string | null = null;

    try {
      // 如果请求中提供了 API Key，使用它
      if (request.geminiApiKey) {
        this.apiKey = request.geminiApiKey;
        this.genAI = new GoogleGenerativeAI(this.apiKey);
      }

      // 下载视频
      console.log('正在下载视频...');
      tempFilePath = await this.downloadVideo(request.videoUrl);
      console.log(`视频已下载到: ${tempFilePath}`);

      // 准备视频数据
      console.log('正在准备视频数据...');
      const videoPart = await this.prepareVideoForGemini(tempFilePath);

      // 构建提示词
      const defaultPrompt = `请详细分析这个视频的脚本和台词，并给出模仿建议。

## 任务要求

1. **视频分析**：
   - 分析视频中的所有台词和对白
   - 识别视频的叙事结构和节奏
   - 总结视频的主题和核心信息

2. **脚本拆解**：
   - 按时间顺序列出每个镜头
   - 记录每个镜头的台词内容
   - 描述每个镜头的画面内容

3. **模仿建议**：
   - 如果要模仿这个视频，应该如何设计分镜
   - 每个分镜应该说什么台词
   - 镜头的拍摄角度和运镜方式

## 输出格式

请严格按照以下格式输出：

### 视频概述
[简要描述视频的主题、风格和核心内容]

### 原视频脚本分析表格

| 序号 | 时间点 | 画面描述 | 台词内容 | 镜头类型 |
|------|--------|----------|----------|----------|
| 1 | 0:00-0:03 | [描述画面] | [台词内容] | [如：特写/全景] |
| 2 | 0:03-0:05 | [描述画面] | [台词内容] | [如：中景/跟随] |
[继续列出所有镜头]

### 模仿方案设计表格

| 序号 | 分镜设计 | 建议台词 | 拍摄要点 | 时长 |
|------|----------|----------|----------|------|
| 1 | [第一个镜头的设计] | [建议说的台词] | [拍摄角度和技巧] | [建议时长] |
| 2 | [第二个镜头的设计] | [建议说的台词] | [拍摄角度和技巧] | [建议时长] |
[继续列出所有分镜方案]

### 创作要点
- [要点1]
- [要点2]
- [要点3]

请确保表格格式规范，使用 Markdown 表格语法，便于前端解析和显示。`;

      const prompt = request.prompt || defaultPrompt;

      // 调用 Gemini API
      console.log('正在调用 Gemini 2.5 Flash API 分析视频...');
      const model = this.genAI.getGenerativeModel({ 
        model: 'gemini-2.0-flash-exp',  // 使用 Flash 模型，速度更快
      });

      let result;
      try {
        result = await model.generateContent([prompt, videoPart]);
      } catch (apiError: any) {
        // 如果是网络错误，提供更详细的提示
        if (apiError.message?.includes('fetch failed')) {
          throw new Error(
            '无法连接到 Gemini API。可能的原因：\n' +
            '1. 网络连接问题（在中国大陆可能需要科学上网）\n' +
            '2. API Key 无效或已过期\n' +
            '3. 请检查防火墙或代理设置\n' +
            '原始错误：' + apiError.message
          );
        }
        throw apiError;
      }

      const response = await result.response;
      const text = response.text();

      console.log('分析完成');

      // 解析响应
      const parsedResult = this.parseAnalysisResponse(text);

      return {
        success: true,
        analysis: {
          ...parsedResult,
          rawResponse: text,
        },
      };
    } catch (error: any) {
      console.error('视频分析失败:', error);
      return {
        success: false,
        error: error.message || '视频分析失败',
      };
    } finally {
      // 清理临时文件
      if (tempFilePath && existsSync(tempFilePath)) {
        try {
          unlinkSync(tempFilePath);
          console.log('临时文件已清理');
        } catch (err) {
          console.error('清理临时文件失败:', err);
        }
      }
    }
  }

  /**
   * 清理所有临时文件
   */
  cleanupTempFiles(): void {
    try {
      if (existsSync(this.tempDir)) {
        const files = require('fs').readdirSync(this.tempDir);
        files.forEach((file: string) => {
          const filePath = path.join(this.tempDir, file);
          unlinkSync(filePath);
        });
        console.log('所有临时文件已清理');
      }
    } catch (error) {
      console.error('清理临时文件失败:', error);
    }
  }
}

/**
 * 创建视频分析服务实例
 */
export function createVideoAnalyzer(apiKey?: string): VideoAnalyzer {
  return new VideoAnalyzer(apiKey);
}

