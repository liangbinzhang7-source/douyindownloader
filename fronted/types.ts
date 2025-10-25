
export type Platform = 'douyin' | 'tiktok';
export type DownloadType = 'single' | 'author';

export interface WorkInfo {
  aweme_id: string;
  desc: string;
  author: {
    nickname: string;
    uid: string;
    sec_uid: string;
    avatar_thumb?: any;
  };
  video?: {
    play_url: string;
    download_url?: string;
    width: number;
    height: number;
    duration: number;
  };
  images?: any[];
  music?: {
    title: string;
    author: string;
    play_url: string;
  };
  statistics: {
    digg_count: number;
    comment_count: number;
    collect_count: number;
    share_count: number;
  };
  create_time: number;
}

export interface AccountInfo {
  response: WorkInfo[];
  earliest?: string;
  latest?: string;
}

export interface HotItem {
  position: number;
  sentence_id: string;
  word: string;
  hot_value: number;
  view_count: number;
  event_time: number;
}

export interface Comment {
  cid: string;
  text: string;
  user: {
    nickname: string;
    uid: string;
    avatar_thumb?: any;
  };
  digg_count: number;
  create_time: number;
  reply_comment_total?: number;
}

// 视频分析相关类型
export interface VideoAnalysisRequest {
  videoUrl?: string;
  aweme_id?: string;
  prompt?: string;
  geminiApiKey?: string;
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

// 表格行数据
export interface ScriptTableRow {
  序号: string;
  时间点: string;
  画面描述: string;
  台词内容: string;
  镜头类型: string;
}

export interface ImitationTableRow {
  序号: string;
  分镜设计: string;
  建议台词: string;
  拍摄要点: string;
  时长: string;
}

export interface VideoAnalysis {
  summary: string;
  scenes: Scene[];
  recommendations: Recommendation[];
  technicalDetails: TechnicalDetails;
  rawResponse: string;
  // 新增：表格数据
  videoOverview?: string;
  scriptTable?: ScriptTableRow[];
  imitationTable?: ImitationTableRow[];
  creativePoints?: string[];
}

export interface VideoAnalysisResult {
  success: boolean;
  analysis?: VideoAnalysis;
  error?: string;
}
