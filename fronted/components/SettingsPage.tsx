import React, { useState, useEffect } from 'react';
import { Textarea } from './ui/Textarea';
import { Button } from './ui/Button';
import { CheckCircle, Info, Trash2 } from 'lucide-react';
import { getCookie, saveCookie, clearCookie } from '../services/api';

export const SettingsPage: React.FC = () => {
  const [cookies, setCookies] = useState('');
  const [saveStatus, setSaveStatus] = useState('');
  const [hasExistingCookie, setHasExistingCookie] = useState(false);

  useEffect(() => {
    // 加载已保存的 Cookie
    const existingCookie = getCookie();
    if (existingCookie) {
      setCookies(existingCookie);
      setHasExistingCookie(true);
    }
  }, []);

  const handleSave = () => {
    if (!cookies.trim()) {
      setSaveStatus('请输入 Cookie 后再保存');
      setTimeout(() => setSaveStatus(''), 3000);
      return;
    }

    try {
      saveCookie(cookies.trim());
      setHasExistingCookie(true);
      setSaveStatus('Cookie 已成功保存！');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (error) {
      setSaveStatus('保存失败，请重试');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const handleClear = () => {
    if (confirm('确定要清除已保存的 Cookie 吗？')) {
      clearCookie();
      setCookies('');
      setHasExistingCookie(false);
      setSaveStatus('Cookie 已清除');
      setTimeout(() => setSaveStatus(''), 3000);
    }
  };

  const getCookieInfo = (): string => {
    if (!cookies) return '';
    
    // 尝试提取一些关键信息
    const sessionMatch = cookies.match(/sessionid=([^;]+)/);
    const uidMatch = cookies.match(/uid_tt=([^;]+)/);
    
    if (sessionMatch || uidMatch) {
      return '(已登录)';
    }
    return '(未登录)';
  };

  return (
    <div className="flex flex-col gap-6 animate-fade-in">
      <div>
        <div className="flex items-center justify-between mb-1">
          <h2 className="text-xl font-semibold text-slate-800 dark:text-slate-100">
            设置 Cookie {getCookieInfo()}
          </h2>
          {hasExistingCookie && (
            <Button 
              onClick={handleClear}
              className="text-xs px-3 py-1 h-auto bg-red-500 hover:bg-red-600"
            >
              <Trash2 className="h-3 w-3 mr-1" />
              清除
            </Button>
          )}
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          为了更好地下载作者视频和私密作品，可能需要您提供登录后的 Cookie。
        </p>
      </div>

      <div className="p-4 bg-blue-100/80 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200 rounded-xl text-sm flex items-start gap-3 border border-blue-200/80 dark:border-blue-800/60">
        <Info className="h-5 w-5 flex-shrink-0 mt-0.5" />
        <div className="space-y-2">
          <p>您的 Cookie 信息将仅保存在您的浏览器本地（localStorage），我们不会上传或存储您的任何敏感信息。</p>
          <details className="text-xs opacity-80">
            <summary className="cursor-pointer hover:underline">如何获取 Cookie？</summary>
            <ol className="mt-2 ml-4 space-y-1 list-decimal">
              <li>在浏览器中打开 <a href="https://www.douyin.com" target="_blank" rel="noopener noreferrer" className="underline">抖音网页版</a> 并登录</li>
              <li>按 F12 打开开发者工具</li>
              <li>切换到 "应用程序" (Application) 或 "存储" (Storage) 标签</li>
              <li>找到 Cookie → www.douyin.com</li>
              <li>复制所有 Cookie 内容（格式：name1=value1; name2=value2; ...）</li>
              <li>粘贴到下方文本框并保存</li>
            </ol>
          </details>
        </div>
      </div>

      <Textarea
        value={cookies}
        onChange={(e) => setCookies(e.target.value)}
        placeholder="请在此处粘贴您的 Cookie 字符串...&#10;&#10;格式示例：&#10;sessionid=xxx; uid_tt=xxx; ..."
        rows={8}
      />
      
      <div className="flex items-center gap-4 pt-2">
        <Button onClick={handleSave} className="w-36">
          {hasExistingCookie ? '更新设置' : '保存设置'}
        </Button>
        {saveStatus && (
          <div className={`text-sm flex items-center gap-2 animate-fade-in ${
            saveStatus.includes('成功') || saveStatus.includes('已清除')
              ? 'text-green-600 dark:text-green-400'
              : 'text-orange-600 dark:text-orange-400'
          }`}>
            {(saveStatus.includes('成功') || saveStatus.includes('已清除')) && <CheckCircle className="h-5 w-5" />}
            <span className="font-medium">{saveStatus}</span>
          </div>
        )}
      </div>

      {hasExistingCookie && (
        <div className="text-xs text-slate-500 dark:text-slate-400 p-3 bg-slate-100 dark:bg-slate-700 rounded-lg">
          <p>💡 提示：Cookie 可能会过期，如果下载失败请尝试重新获取并更新 Cookie。</p>
        </div>
      )}
    </div>
  );
};
