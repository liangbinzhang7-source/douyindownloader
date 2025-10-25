/**
 * FFmpeg 直播录制服务 - 完全对照 Python ffmpeg.py 实现
 */

import { spawn, ChildProcess, execSync } from 'child_process';
import { platform } from 'os';
import { existsSync } from 'fs';
import path from 'path';

/**
 * 录制任务信息
 */
export interface RecordTask {
  id: string;
  url: string;
  outputPath: string;
  process?: ChildProcess;
  startTime: Date;
  status: 'running' | 'stopped' | 'error';
  platform: 'douyin' | 'tiktok';
  roomId: string;
  title?: string;
}

/**
 * FFmpeg 配置
 */
export interface FFmpegConfig {
  proxy?: string;
  timeout?: number;
  userAgent?: string;
  ffmpegPath?: string;
}

/**
 * FFmpeg 类 - 对照 Python FFMPEG 类
 */
export class FFmpeg {
  private ffmpegPath: string | null = null;
  private state: boolean = false;
  private command: string[] = [];
  private shell: boolean = false;
  private tasks: Map<string, RecordTask> = new Map();

  constructor(customPath?: string) {
    this.ffmpegPath = this.checkFfmpegPath(customPath);
    this.state = !!this.ffmpegPath;
    [this.command, this.shell] = this.checkSystemType();
    
    if (this.state) {
      console.log(`✅ FFmpeg 已找到: ${this.ffmpegPath}`);
    } else {
      console.warn('⚠️  未找到 FFmpeg，直播录制功能将不可用');
      console.warn('请安装 FFmpeg: https://ffmpeg.org/download.html');
    }
  }

  /**
   * 检查系统类型（对照 Python _check_system_type）
   */
  private checkSystemType(): [string[], boolean] {
    const sys = platform();
    
    if (sys === 'darwin') {
      // macOS
      return [['open', '-a', 'Terminal'], false];
    } else if (sys === 'win32') {
      // Windows
      return [['cmd', '/c', 'start', 'cmd', '/k'], true];
    } else {
      // Linux
      return [['x-terminal-emulator', '-e'], false];
    }
  }

  /**
   * 检查 FFmpeg 路径（对照 Python __check_ffmpeg_path）
   */
  private checkFfmpegPath(customPath?: string): string | null {
    // 先检查系统 FFmpeg
    const systemFfmpeg = this.checkSystemFfmpeg();
    if (systemFfmpeg) {
      return systemFfmpeg;
    }

    // 再检查自定义路径
    if (customPath) {
      return this.checkSystemFfmpeg(customPath);
    }

    return null;
  }

  /**
   * 检查系统 FFmpeg（对照 Python __check_system_ffmpeg）
   */
  private checkSystemFfmpeg(customPath?: string): string | null {
    const pathToCheck = customPath || 'ffmpeg';
    
    try {
      // 使用 which (Unix/macOS) 或 where (Windows) 命令查找
      const command = platform() === 'win32' ? 'where' : 'which';
      const result = execSync(`${command} ${pathToCheck}`, { 
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'ignore'] // 忽略 stderr
      });
      
      if (result) {
        // 返回第一行（可能有多个路径）
        return result.trim().split('\n')[0];
      }
    } catch (error) {
      // 命令执行失败，继续检查其他路径
    }

    // 在 Windows 上检查常见安装路径
    if (platform() === 'win32' && !customPath) {
      const commonPaths = [
        'C:\\ffmpeg\\bin\\ffmpeg.exe',
        'C:\\Program Files\\ffmpeg\\bin\\ffmpeg.exe',
        path.join(process.env.LOCALAPPDATA || '', 'ffmpeg', 'bin', 'ffmpeg.exe'),
      ];

      for (const p of commonPaths) {
        if (existsSync(p)) {
          return p;
        }
      }
    }

    return null;
  }

  /**
   * 下载/录制直播（对照 Python download）
   */
  async download(
    data: Array<{ url: string; path: string; roomId: string; title?: string; platform?: 'douyin' | 'tiktok' }>,
    config: FFmpegConfig = {}
  ): Promise<string[]> {
    if (!this.state || !this.ffmpegPath) {
      throw new Error('FFmpeg 不可用，请先安装 FFmpeg');
    }

    const taskIds: string[] = [];

    for (const item of data) {
      const taskId = this.generateTaskId();
      const command = this.generateCommand(
        item.url,
        item.path,
        config.proxy,
        config.timeout || 10,
        config.userAgent || this.getDefaultUserAgent()
      );

      try {
        const process = this.executeCommand(command);
        
        const task: RecordTask = {
          id: taskId,
          url: item.url,
          outputPath: item.path,
          process,
          startTime: new Date(),
          status: 'running',
          platform: item.platform || 'douyin',
          roomId: item.roomId,
          title: item.title,
        };

        this.tasks.set(taskId, task);
        taskIds.push(taskId);

        console.log(`🎬 开始录制直播: ${item.title || item.roomId}`);
        console.log(`   输出文件: ${item.path}`);
        
        // 监听进程事件
        this.setupProcessListeners(taskId, process);

      } catch (error) {
        console.error(`❌ 启动录制失败: ${error}`);
      }
    }

    return taskIds;
  }

  /**
   * 生成 FFmpeg 命令（对照 Python __generate_command）
   */
  private generateCommand(
    url: string,
    file: string,
    proxy?: string,
    timeout: number = 10,
    userAgent: string = ''
  ): string[] {
    if (!this.ffmpegPath) {
      throw new Error('FFmpeg 路径未设置');
    }

    const command: string[] = [
      this.ffmpegPath,
      '-hide_banner',
      '-loglevel', 'error',
      '-protocol_whitelist', 'rtmp,crypto,file,http,https,tcp,tls,udp,rtp',
      '-fflags', '+discardcorrupt',
      '-timeout', `${timeout * 1000 * 1000}`,
    ];

    // 添加代理
    if (proxy) {
      command.push('-http_proxy', proxy);
    }

    // 添加 User-Agent
    if (userAgent) {
      command.push('-user_agent', userAgent);
    }

    // 添加输入源
    command.push('-i', url);

    // 添加输出参数
    command.push(
      '-bufsize', '5120k',
      '-map', '0',
      '-c:v', 'copy',
      '-c:a', 'copy',
      '-sn', '-dn',
      '-reconnect_delay_max', '15',
      '-reconnect_streamed', '1',
      '-reconnect_at_eof', '1',
      '-max_muxing_queue_size', '64',
      '-correct_ts_overflow', '1',
      file
    );

    return command;
  }

  /**
   * 执行命令
   */
  private executeCommand(command: string[]): ChildProcess {
    console.log('执行命令:', command.join(' '));
    
    const process = spawn(command[0], command.slice(1), {
      shell: this.shell,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    return process;
  }

  /**
   * 设置进程监听器
   */
  private setupProcessListeners(taskId: string, process: ChildProcess): void {
    const task = this.tasks.get(taskId);
    if (!task) return;

    process.stdout?.on('data', (data) => {
      console.log(`[${taskId}] ${data.toString().trim()}`);
    });

    process.stderr?.on('data', (data) => {
      const message = data.toString().trim();
      if (message) {
        console.error(`[${taskId}] ${message}`);
      }
    });

    process.on('error', (error) => {
      console.error(`[${taskId}] 进程错误:`, error);
      task.status = 'error';
    });

    process.on('exit', (code, signal) => {
      console.log(`[${taskId}] 录制结束 - 退出码: ${code}, 信号: ${signal}`);
      task.status = 'stopped';
    });

    process.on('close', (code) => {
      console.log(`[${taskId}] 进程关闭 - 退出码: ${code}`);
    });
  }

  /**
   * 停止录制
   */
  stopRecording(taskId: string): boolean {
    const task = this.tasks.get(taskId);
    if (!task || !task.process) {
      return false;
    }

    try {
      task.process.kill('SIGTERM');
      task.status = 'stopped';
      console.log(`⏹️  停止录制: ${task.title || task.roomId}`);
      return true;
    } catch (error) {
      console.error(`停止录制失败:`, error);
      return false;
    }
  }

  /**
   * 停止所有录制
   */
  stopAllRecordings(): number {
    let count = 0;
    for (const [taskId, task] of this.tasks) {
      if (task.status === 'running' && this.stopRecording(taskId)) {
        count++;
      }
    }
    return count;
  }

  /**
   * 获取任务状态
   */
  getTask(taskId: string): RecordTask | undefined {
    return this.tasks.get(taskId);
  }

  /**
   * 获取所有任务
   */
  getAllTasks(): RecordTask[] {
    return Array.from(this.tasks.values());
  }

  /**
   * 获取运行中的任务
   */
  getRunningTasks(): RecordTask[] {
    return Array.from(this.tasks.values()).filter(
      (task) => task.status === 'running'
    );
  }

  /**
   * 清理已停止的任务
   */
  cleanupStoppedTasks(): number {
    let count = 0;
    for (const [taskId, task] of this.tasks) {
      if (task.status === 'stopped' || task.status === 'error') {
        this.tasks.delete(taskId);
        count++;
      }
    }
    return count;
  }

  /**
   * 生成任务 ID
   */
  private generateTaskId(): string {
    return `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 获取默认 User-Agent
   */
  private getDefaultUserAgent(): string {
    return 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
  }

  /**
   * 检查 FFmpeg 是否可用
   */
  isAvailable(): boolean {
    return this.state;
  }

  /**
   * 获取 FFmpeg 路径
   */
  getPath(): string | null {
    return this.ffmpegPath;
  }
}

// 单例实例
let ffmpegInstance: FFmpeg | null = null;

/**
 * 获取 FFmpeg 实例
 */
export function getFFmpeg(customPath?: string): FFmpeg {
  if (!ffmpegInstance) {
    ffmpegInstance = new FFmpeg(customPath);
  }
  return ffmpegInstance;
}

