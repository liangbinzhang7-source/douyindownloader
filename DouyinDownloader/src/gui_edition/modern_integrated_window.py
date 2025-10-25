"""
TikTok Downloader - 完整集成版GUI
将UI与后端下载逻辑完整集成
"""

from __future__ import annotations

import asyncio
from functools import partial
from typing import Any, Dict, List, Optional
from datetime import datetime

from PySide6.QtCore import QObject, QThread, Qt, Signal, Slot, QMetaObject, QTimer
from PySide6.QtGui import QCloseEvent
from PySide6.QtWidgets import (
    QApplication,
    QComboBox,
    QCheckBox,
    QFormLayout,
    QFrame,
    QHBoxLayout,
    QInputDialog,
    QLabel,
    QLineEdit,
    QMainWindow,
    QMessageBox,
    QPlainTextEdit,
    QPushButton,
    QProgressBar,
    QScrollArea,
    QSpinBox,
    QStackedWidget,
    QTabWidget,
    QVBoxLayout,
    QWidget,
    QGridLayout,
)

from src.application import TikTokDownloader
from src.application.main_complete import TikTok
from src.custom import (
    PROJECT_NAME,
    VERSION_MAJOR,
    VERSION_MINOR,
    VERSION_BETA,
    RELEASES,
)
from httpx import RequestError, get


# =============================================================================
# 配色和样式（从modern_main_window.py导入）
# =============================================================================

class ModernColors:
    """现代化配色方案"""
    PRIMARY = "#5C6BC0"
    PRIMARY_LIGHT = "#8E99F3"
    PRIMARY_DARK = "#26418F"
    SECONDARY = "#42A5F5"
    SUCCESS = "#66BB6A"
    WARNING = "#FFA726"
    DANGER = "#EF5350"
    BACKGROUND = "#F5F7FA"
    SURFACE = "#FFFFFF"
    BORDER = "#E1E8ED"
    TEXT_PRIMARY = "#2C3E50"
    TEXT_SECONDARY = "#6C757D"
    TEXT_MUTED = "#95A5A6"
    SIDEBAR_BG = "#2C3E50"
    SIDEBAR_HOVER = "#34495E"
    SIDEBAR_ACTIVE = PRIMARY
    SIDEBAR_TEXT = "#BDC3C7"
    SIDEBAR_TEXT_ACTIVE = "#FFFFFF"


GLOBAL_STYLESHEET = f"""
QMainWindow {{
    background-color: {ModernColors.BACKGROUND};
}}
QWidget {{
    font-family: "Segoe UI", "Microsoft YaHei UI", sans-serif;
    font-size: 14px;
}}
QScrollBar:vertical {{
    background: {ModernColors.BACKGROUND};
    width: 12px;
    border-radius: 6px;
}}
QScrollBar::handle:vertical {{
    background: {ModernColors.BORDER};
    border-radius: 6px;
    min-height: 30px;
}}
QScrollBar::handle:vertical:hover {{
    background: {ModernColors.TEXT_MUTED};
}}
QPushButton {{
    background-color: {ModernColors.PRIMARY};
    color: {ModernColors.TEXT_PRIMARY};
    border: none;
    border-radius: 8px;
    padding: 10px 20px;
    font-weight: 500;
    min-height: 20px;
}}
QPushButton:hover {{
    background-color: {ModernColors.PRIMARY_LIGHT};
    color: {ModernColors.TEXT_PRIMARY};
}}
QPushButton:pressed {{
    background-color: {ModernColors.PRIMARY_DARK};
    color: {ModernColors.TEXT_PRIMARY};
}}
QPushButton:disabled {{
    background-color: {ModernColors.TEXT_MUTED};
    color: {ModernColors.TEXT_PRIMARY};
}}
QPushButton[class="secondary"] {{
    background-color: {ModernColors.SURFACE};
    color: {ModernColors.TEXT_PRIMARY};
    border: 2px solid {ModernColors.BORDER};
    font-weight: 500;
}}
QPushButton[class="secondary"]:hover {{
    border-color: {ModernColors.PRIMARY};
    color: {ModernColors.TEXT_PRIMARY};
    background-color: #F0F0F5;
}}
QPushButton[class="secondary"]:checked {{
    background-color: {ModernColors.PRIMARY};
    color: {ModernColors.TEXT_PRIMARY};
    border: 2px solid {ModernColors.PRIMARY};
    font-weight: 600;
}}
QLineEdit, QPlainTextEdit, QTextEdit {{
    border: 2px solid {ModernColors.BORDER};
    border-radius: 8px;
    padding: 10px 15px;
    background-color: {ModernColors.SURFACE};
    color: {ModernColors.TEXT_PRIMARY};
}}
QLineEdit:focus, QPlainTextEdit:focus, QTextEdit:focus {{
    border-color: {ModernColors.PRIMARY};
}}
QComboBox, QSpinBox {{
    border: 2px solid {ModernColors.BORDER};
    border-radius: 8px;
    padding: 10px 15px;
    background-color: {ModernColors.SURFACE};
    color: {ModernColors.TEXT_PRIMARY};
    min-height: 20px;
}}
QComboBox:focus, QSpinBox:focus {{
    border-color: {ModernColors.PRIMARY};
}}
QCheckBox {{
    color: {ModernColors.TEXT_PRIMARY};
    spacing: 8px;
}}
QCheckBox::indicator {{
    width: 20px;
    height: 20px;
    border: 2px solid {ModernColors.BORDER};
    border-radius: 4px;
    background-color: {ModernColors.SURFACE};
}}
QCheckBox::indicator:checked {{
    background-color: {ModernColors.PRIMARY};
    border-color: {ModernColors.PRIMARY};
}}
QProgressBar {{
    border: none;
    border-radius: 8px;
    background-color: {ModernColors.BORDER};
    text-align: center;
    height: 16px;
    font-weight: 500;
    color: {ModernColors.TEXT_PRIMARY};
}}
QProgressBar::chunk {{
    background-color: {ModernColors.PRIMARY};
    border-radius: 8px;
}}
QTabWidget::pane {{
    border: none;
    background-color: transparent;
}}
QTabBar::tab {{
    background-color: transparent;
    color: {ModernColors.TEXT_PRIMARY};
    padding: 12px 24px;
    margin-right: 4px;
    border: none;
    border-bottom: 3px solid transparent;
    font-weight: 500;
}}
QTabBar::tab:selected {{
    color: {ModernColors.TEXT_PRIMARY};
    border-bottom: 3px solid {ModernColors.PRIMARY};
}}
"""


# =============================================================================
# 卡片组件
# =============================================================================

class Card(QFrame):
    """现代化卡片组件"""
    
    def __init__(self, title: str = "", parent=None):
        super().__init__(parent)
        self.setObjectName("card")
        self.setStyleSheet(f"""
            QFrame#card {{
                background-color: {ModernColors.SURFACE};
                border: 1px solid {ModernColors.BORDER};
                border-radius: 16px;
            }}
        """)
        
        self.main_layout = QVBoxLayout(self)
        self.main_layout.setContentsMargins(24, 20, 24, 20)
        self.main_layout.setSpacing(16)
        
        if title:
            self.title_label = QLabel(title)
            self.title_label.setStyleSheet(f"""
                font-size: 18px;
                font-weight: 600;
                color: {ModernColors.TEXT_PRIMARY};
                padding-bottom: 8px;
            """)
            self.main_layout.addWidget(self.title_label)
            
        self.content_widget = QWidget()
        self.content_layout = QVBoxLayout(self.content_widget)
        self.content_layout.setContentsMargins(0, 0, 0, 0)
        self.content_layout.setSpacing(12)
        self.main_layout.addWidget(self.content_widget)


# =============================================================================
# 后端Worker
# =============================================================================

class DownloaderWorker(QObject):
    """下载器工作线程"""
    
    initialized = Signal(bool, str, dict)
    message = Signal(str)
    error = Signal(str)
    configChanged = Signal(dict)
    busyChanged = Signal(bool)
    progressEvent = Signal(str, dict)
    downloadStarted = Signal()
    downloadCompleted = Signal(bool)
    downloadProgress = Signal(int, str)
    
    def __init__(self):
        super().__init__()
        self.downloader: Optional[TikTokDownloader] = None
    
    @Slot()
    def initialize(self):
        """初始化下载器"""
        self.busyChanged.emit(True)
        try:
            self._execute_coro(self._initialize())
            config = dict(self.downloader.config) if self.downloader else {}
            if self.downloader:
                config["mutate_md5"] = self.downloader.parameter.mutate_md5
            self.initialized.emit(True, "", config)
            self.message.emit("初始化完成")
        except Exception as exc:
            self.initialized.emit(False, str(exc), {})
            self.error.emit(f"初始化失败: {exc}")
        finally:
            self.busyChanged.emit(False)
    
    async def _initialize(self):
        """异步初始化"""
        self.downloader = TikTokDownloader()
        await self.downloader.__aenter__()
        self.downloader.check_config()
        await self.downloader.check_settings(False)
    
    @staticmethod
    def _execute_coro(coro):
        """执行协程"""
        loop = asyncio.new_event_loop()
        try:
            asyncio.set_event_loop(loop)
            return loop.run_until_complete(coro)
        finally:
            try:
                loop.run_until_complete(loop.shutdown_asyncgens())
            except Exception:
                pass
            asyncio.set_event_loop(None)
            loop.close()
    
    @Slot()
    def shutdown(self):
        """关闭下载器"""
        if not self.downloader:
            return
        self.busyChanged.emit(True)
        try:
            self._execute_coro(self._shutdown())
            self.downloader = None
        finally:
            self.busyChanged.emit(False)
    
    async def _shutdown(self):
        """异步关闭"""
        if self.downloader:
            await self.downloader.__aexit__(None, None, None)
    
    @Slot(str, bool)
    def set_cookie(self, cookie: str, is_tiktok: bool):
        """设置Cookie"""
        if not self.downloader:
            self.error.emit("下载器未初始化")
            return
        
        self.busyChanged.emit(True)
        try:
            platform_key = self.downloader.PLATFORM[1 if is_tiktok else 0]
            
            async def task():
                self.downloader.cookie.extract(cookie, key=platform_key)
                await self.downloader.check_settings()
            
            self._execute_coro(task())
            name = "TikTok" if is_tiktok else "抖音"
            self.message.emit(f"{name} Cookie 设置成功")
        except Exception as exc:
            self.error.emit(f"设置Cookie失败: {exc}")
        finally:
            self.busyChanged.emit(False)
    
    @Slot()
    def check_update(self):
        """检查更新"""
        if not self.downloader:
            self.error.emit("下载器未初始化")
            return
        
        try:
            if not self.downloader.config.get("Update", 0):
                self.message.emit("自动检查更新已禁用")
                return
            
            response = get(RELEASES, timeout=5, follow_redirects=True)
            version_text = str(response.url).split("/")[-1]
            parts = version_text.split(".", 1)
            
            if len(parts) != 2:
                self.message.emit(f"无法解析版本号: {version_text}")
                return
            
            latest_major, latest_minor = map(int, parts)
            
            if latest_major > VERSION_MAJOR or latest_minor > VERSION_MINOR:
                self.message.emit(f"发现新版本 {latest_major}.{latest_minor}")
            else:
                self.message.emit("当前已是最新版本")
        
        except RequestError as exc:
            self.error.emit(f"检查更新失败: {exc}")
    
    @Slot()
    def clear_cache(self):
        """清理缓存"""
        if not self.downloader:
            self.error.emit("下载器未初始化")
            return
        
        try:
            self.downloader.delete_cache()
            self.message.emit("缓存清理成功")
        except Exception as exc:
            self.error.emit(f"清理缓存失败: {exc}")
    
    @Slot()
    def reload_config(self):
        """重新加载配置"""
        if not self.downloader:
            self.error.emit("下载器未初始化")
            return
        
        self.busyChanged.emit(True)
        try:
            async def task():
                await self.downloader.check_settings()
            
            self._execute_coro(task())
            config = dict(self.downloader.config)
            config["mutate_md5"] = self.downloader.parameter.mutate_md5
            self.configChanged.emit(config)
            self.message.emit("配置重新加载成功")
        except Exception as exc:
            self.error.emit(f"重新加载配置失败: {exc}")
        finally:
            self.busyChanged.emit(False)
    
    @Slot(str, bool)
    def download_by_links(self, links_text: str, is_tiktok: bool):
        """通过链接下载"""
        if not self.downloader:
            self.error.emit("下载器未初始化")
            return
        
        if not links_text.strip():
            self.error.emit("请输入至少一个链接")
            return
        
        self.busyChanged.emit(True)
        self.downloadStarted.emit()
        
        try:
            async def task():
                from src.application.main_complete import TikTok
                
                # 创建TikTok实例
                tiktok_instance = TikTok(self.downloader.parameter, self.downloader.database)
                
                # 提取链接中的作品ID
                links = tiktok_instance.links_tiktok if is_tiktok else tiktok_instance.links
                ids = await links.run(links_text, "detail")
                
                if not ids:
                    raise ValueError("提取作品ID失败，请检查链接格式是否正确")
                
                self.message.emit(f"发现 {len(ids)} 个作品，开始下载")
                
                # 获取作品详情数据
                root, params, logger_cls = tiktok_instance.record.run(self.downloader.parameter)
                async with logger_cls(root, console=self.downloader.console, **params) as record:
                    await tiktok_instance.input_links_acquisition(
                        is_tiktok, ids, record, api=False
                    )
                
                self.message.emit("链接作品下载完成")
            
            self._execute_coro(task())
            self.downloadCompleted.emit(True)
        except Exception as exc:
            import traceback
            error_detail = traceback.format_exc()
            self.error.emit(f"下载失败: {exc}")
            self.message.emit(f"详细错误信息:\n{error_detail}")
            self.downloadCompleted.emit(False)
        finally:
            self.busyChanged.emit(False)
    
    @Slot(str, str, str, str, int, str, bool)
    def download_by_account(self, account_url: str, tab: str, earliest: str, latest: str, 
                           pages: int, mark: str, is_tiktok: bool):
        """通过账号链接下载"""
        if not self.downloader:
            self.error.emit("下载器未初始化")
            return
        
        if not account_url.strip():
            self.error.emit("请输入账号链接")
            return
        
        self.busyChanged.emit(True)
        self.downloadStarted.emit()
        
        try:
            async def task():
                from datetime import datetime as dt
                from datetime import date
                from src.application.main_complete import TikTok
                
                # 创建TikTok实例
                tiktok_instance = TikTok(self.downloader.parameter, self.downloader.database)
                
                # 提取账号ID
                links = tiktok_instance.links_tiktok if is_tiktok else tiktok_instance.links
                sec_user_ids = await links.run(account_url, "user")
                
                if not sec_user_ids:
                    raise ValueError("提取账号ID失败，请检查账号链接是否正确")
                
                self.message.emit(f"开始下载账号作品")
                
                # 解析日期
                earliest_date = dt.strptime(earliest, "%Y-%m-%d").date() if earliest else None
                latest_date = dt.strptime(latest, "%Y-%m-%d").date() if latest else None
                
                # 下载账号作品
                root, params, logger_cls = tiktok_instance.record.run(self.downloader.parameter)
                await tiktok_instance.deal_account_detail(
                    num=0,
                    root=root,
                    params=params,
                    logger=logger_cls,
                    sec_user_id=sec_user_ids[0],
                    tab=tab,
                    earliest=earliest_date,
                    latest=latest_date,
                    pages=pages or None,
                    mark=mark,
                    tiktok=is_tiktok,
                )
                
                self.message.emit("账号作品下载完成")
            
            self._execute_coro(task())
            self.downloadCompleted.emit(True)
        except Exception as exc:
            import traceback
            error_detail = traceback.format_exc()
            self.error.emit(f"下载失败: {exc}")
            self.message.emit(f"详细错误信息:\n{error_detail}")
            self.downloadCompleted.emit(False)
        finally:
            self.busyChanged.emit(False)


# =============================================================================
# UI组件
# =============================================================================

class NavigationButton(QPushButton):
    """导航按钮"""
    
    def __init__(self, text: str, icon: str = "", parent=None):
        super().__init__(text, parent)
        self.setCheckable(True)
        self.setCursor(Qt.PointingHandCursor)
        self.setFixedHeight(48)
        
        if icon:
            self.setText(f"{icon}  {text}")
        
        self.update_style()
    
    def update_style(self, active=False):
        """更新样式"""
        if active:
            self.setStyleSheet(f"""
                QPushButton {{
                    background-color: {ModernColors.SIDEBAR_ACTIVE};
                    color: {ModernColors.SIDEBAR_TEXT_ACTIVE};
                    border: none;
                    border-radius: 10px;
                    padding: 12px 20px;
                    text-align: left;
                    font-size: 15px;
                    font-weight: 500;
                }}
            """)
        else:
            self.setStyleSheet(f"""
                QPushButton {{
                    background-color: transparent;
                    color: {ModernColors.SIDEBAR_TEXT};
                    border: none;
                    border-radius: 10px;
                    padding: 12px 20px;
                    text-align: left;
                    font-size: 15px;
                    font-weight: 500;
                }}
                QPushButton:hover {{
                    background-color: {ModernColors.SIDEBAR_HOVER};
                    color: {ModernColors.SIDEBAR_TEXT_ACTIVE};
                }}
            """)


class Sidebar(QWidget):
    """侧边栏"""
    
    page_changed = Signal(str)
    
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setFixedWidth(240)
        self.setStyleSheet(f"QWidget {{ background-color: {ModernColors.SIDEBAR_BG}; }}")
        
        layout = QVBoxLayout(self)
        layout.setContentsMargins(16, 24, 16, 24)
        layout.setSpacing(8)
        
        # 标题
        header = QWidget()
        header_layout = QVBoxLayout(header)
        header_layout.setContentsMargins(12, 0, 12, 0)
        header_layout.setSpacing(4)
        
        logo = QLabel("🎬")
        logo.setStyleSheet("font-size: 36px;")
        logo.setAlignment(Qt.AlignCenter)
        
        title = QLabel("TikTok Downloader")
        title.setStyleSheet(f"font-size: 16px; font-weight: 700; color: {ModernColors.SIDEBAR_TEXT_ACTIVE};")
        title.setAlignment(Qt.AlignCenter)
        
        version = QLabel(f"v{VERSION_MAJOR}.{VERSION_MINOR}")
        version.setStyleSheet(f"font-size: 12px; color: {ModernColors.SIDEBAR_TEXT};")
        version.setAlignment(Qt.AlignCenter)
        
        header_layout.addWidget(logo)
        header_layout.addWidget(title)
        header_layout.addWidget(version)
        layout.addWidget(header)
        layout.addSpacing(24)
        
        # 分隔线
        sep = QFrame()
        sep.setFrameShape(QFrame.HLine)
        sep.setStyleSheet(f"background-color: {ModernColors.SIDEBAR_HOVER}; max-height: 1px;")
        layout.addWidget(sep)
        layout.addSpacing(16)
        
        # 按钮
        self.buttons = {}
        for page_id, icon, text in [
            ("home", "🏠", "首页"),
            ("download", "⬇️", "下载"),
            ("settings", "⚙️", "设置"),
            ("logs", "📋", "日志"),
        ]:
            btn = NavigationButton(text, icon)
            btn.clicked.connect(lambda checked, pid=page_id: self.on_button_clicked(pid))
            layout.addWidget(btn)
            self.buttons[page_id] = btn
        
        layout.addStretch()
        self.set_active_page("home")
    
    def on_button_clicked(self, page_id: str):
        """按钮点击"""
        self.set_active_page(page_id)
        self.page_changed.emit(page_id)
    
    def set_active_page(self, page_id: str):
        """设置活动页面"""
        for pid, btn in self.buttons.items():
            btn.update_style(active=(pid == page_id))
            btn.setChecked(pid == page_id)


class HomePage(QWidget):
    """首页"""
    
    def __init__(self, parent=None):
        super().__init__(parent)
        layout = QVBoxLayout(self)
        layout.setContentsMargins(32, 32, 32, 32)
        layout.setSpacing(24)
        
        title = QLabel("欢迎使用 TikTok Downloader")
        title.setStyleSheet(f"font-size: 32px; font-weight: 700; color: {ModernColors.TEXT_PRIMARY};")
        layout.addWidget(title)
        
        subtitle = QLabel("快速、安全、无水印下载抖音和TikTok视频")
        subtitle.setStyleSheet(f"font-size: 16px; color: {ModernColors.TEXT_SECONDARY}; margin-bottom: 16px;")
        layout.addWidget(subtitle)
        
        card = Card("项目功能")
        features = [
            "✅ 下载抖音/TikTok无水印视频和图集",
            "✅ 批量下载账号发布/喜欢/收藏作品",
            "✅ 支持直播推流地址获取和录制",
            "✅ 自动跳过已下载文件，支持断点续传",
            "✅ 多线程并发下载，速度快",
            "✅ 详细的下载日志和统计信息",
        ]
        
        for feature in features:
            label = QLabel(feature)
            label.setStyleSheet(f"font-size: 14px; color: {ModernColors.TEXT_PRIMARY}; padding: 4px;")
            card.content_layout.addWidget(label)
        
        layout.addWidget(card)
        layout.addStretch()


class SettingsPage(QWidget):
    """设置页面"""
    
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setup_ui()
    
    def setup_ui(self):
        scroll = QScrollArea()
        scroll.setWidgetResizable(True)
        scroll.setFrameShape(QFrame.NoFrame)
        
        content = QWidget()
        layout = QVBoxLayout(content)
        layout.setContentsMargins(32, 32, 32, 32)
        layout.setSpacing(24)
        
        title = QLabel("设置")
        title.setStyleSheet(f"font-size: 28px; font-weight: 700; color: {ModernColors.TEXT_PRIMARY};")
        layout.addWidget(title)
        
        # Cookie设置
        cookie_card = Card("Cookie管理")
        cookie_info = QLabel("⚠️ Cookie用于身份验证，请妥善保管")
        cookie_info.setStyleSheet(f"""
            color: {ModernColors.WARNING};
            padding: 12px;
            background-color: #FFF3E0;
            border-radius: 8px;
            font-weight: 500;
        """)
        cookie_card.content_layout.addWidget(cookie_info)
        
        cookie_btns = QHBoxLayout()
        self.douyin_cookie_btn = QPushButton("设置抖音Cookie")
        self.douyin_cookie_btn.setFixedHeight(44)
        cookie_btns.addWidget(self.douyin_cookie_btn)
        
        self.tiktok_cookie_btn = QPushButton("设置TikTok Cookie")
        self.tiktok_cookie_btn.setFixedHeight(44)
        cookie_btns.addWidget(self.tiktok_cookie_btn)
        
        cookie_card.content_layout.addLayout(cookie_btns)
        layout.addWidget(cookie_card)
        
        # 维护操作
        maintain_card = Card("维护操作")
        maintain_btns = QHBoxLayout()
        
        self.reload_btn = QPushButton("重载配置")
        self.reload_btn.setProperty("class", "secondary")
        self.reload_btn.setFixedHeight(44)
        maintain_btns.addWidget(self.reload_btn)
        
        self.clear_cache_btn = QPushButton("清理缓存")
        self.clear_cache_btn.setProperty("class", "secondary")
        self.clear_cache_btn.setFixedHeight(44)
        maintain_btns.addWidget(self.clear_cache_btn)
        
        self.check_update_btn = QPushButton("检查更新")
        self.check_update_btn.setProperty("class", "secondary")
        self.check_update_btn.setFixedHeight(44)
        maintain_btns.addWidget(self.check_update_btn)
        
        maintain_card.content_layout.addLayout(maintain_btns)
        layout.addWidget(maintain_card)
        
        layout.addStretch()
        scroll.setWidget(content)
        
        main_layout = QVBoxLayout(self)
        main_layout.setContentsMargins(0, 0, 0, 0)
        main_layout.addWidget(scroll)


class LogsPage(QWidget):
    """日志页面"""
    
    def __init__(self, parent=None):
        super().__init__(parent)
        layout = QVBoxLayout(self)
        layout.setContentsMargins(32, 32, 32, 32)
        layout.setSpacing(24)
        
        title = QLabel("运行日志")
        title.setStyleSheet(f"font-size: 28px; font-weight: 700; color: {ModernColors.TEXT_PRIMARY};")
        layout.addWidget(title)
        
        log_card = Card()
        
        self.log_text = QPlainTextEdit()
        self.log_text.setReadOnly(True)
        self.log_text.setMinimumHeight(500)
        self.log_text.setStyleSheet(f"""
            QPlainTextEdit {{
                border: 1px solid {ModernColors.BORDER};
                border-radius: 8px;
                padding: 16px;
                font-family: "Consolas", "Monaco", monospace;
                font-size: 13px;
                background-color: #F8F9FA;
            }}
        """)
        self.log_text.setPlaceholderText("运行日志将显示在这里...")
        log_card.content_layout.addWidget(self.log_text)
        
        layout.addWidget(log_card)


class DownloadPage(QWidget):
    """下载页面"""
    
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setup_ui()
    
    def setup_ui(self):
        scroll = QScrollArea()
        scroll.setWidgetResizable(True)
        scroll.setFrameShape(QFrame.NoFrame)
        
        content = QWidget()
        layout = QVBoxLayout(content)
        layout.setContentsMargins(32, 32, 32, 32)
        layout.setSpacing(24)
        
        title = QLabel("下载管理")
        title.setStyleSheet(f"font-size: 28px; font-weight: 700; color: {ModernColors.TEXT_PRIMARY};")
        layout.addWidget(title)
        
        # 创建标签页
        self.tabs = QTabWidget()
        self.tabs.setStyleSheet(f"""
            QTabBar::tab {{
                background-color: {ModernColors.SURFACE};
                border: 1px solid {ModernColors.BORDER};
                padding: 12px 24px;
                margin-right: 4px;
            }}
            QTabBar::tab:selected {{
                background-color: {ModernColors.PRIMARY};
                color: white;
                border: 1px solid {ModernColors.PRIMARY};
            }}
        """)
        
        # 链接下载标签页
        self.links_tab = self.create_links_download_tab()
        self.tabs.addTab(self.links_tab, "📎 链接下载")
        
        # 账号下载标签页
        self.account_tab = self.create_account_download_tab()
        self.tabs.addTab(self.account_tab, "👤 账号下载")
        
        layout.addWidget(self.tabs)
        layout.addStretch()
        
        scroll.setWidget(content)
        main_layout = QVBoxLayout(self)
        main_layout.setContentsMargins(0, 0, 0, 0)
        main_layout.addWidget(scroll)
    
    def create_links_download_tab(self):
        """创建链接下载标签页"""
        widget = QWidget()
        layout = QVBoxLayout(widget)
        layout.setSpacing(16)
        
        # 平台选择
        platform_card = Card("平台选择")
        platform_layout = QHBoxLayout()
        
        self.platform_group = {}
        for platform, label in [("douyin", "🔥 抖音"), ("tiktok", "🎵 TikTok")]:
            btn = QPushButton(label)
            btn.setCheckable(True)
            btn.setProperty("class", "secondary")
            btn.setFixedHeight(44)
            if platform == "douyin":
                btn.setChecked(True)
            btn.clicked.connect(partial(self.on_platform_changed, platform))
            self.platform_group[platform] = btn
            platform_layout.addWidget(btn)
        
        platform_card.content_layout.addLayout(platform_layout)
        layout.addWidget(platform_card)
        
        # 链接输入
        input_card = Card("输入链接")
        input_label = QLabel("请输入作品链接（每行一个）：")
        input_label.setStyleSheet(f"color: {ModernColors.TEXT_SECONDARY};")
        input_card.content_layout.addWidget(input_label)
        
        self.links_input = QPlainTextEdit()
        self.links_input.setPlaceholderText("粘贴链接，每行一个...")
        self.links_input.setMinimumHeight(150)
        self.links_input.setStyleSheet(f"""
            QPlainTextEdit {{
                border: 2px solid {ModernColors.BORDER};
                border-radius: 8px;
                padding: 12px;
                font-family: "Courier New", monospace;
                font-size: 12px;
            }}
        """)
        input_card.content_layout.addWidget(self.links_input)
        layout.addWidget(input_card)
        
        # 进度显示
        progress_card = Card("下载进度")
        self.links_progress = QProgressBar()
        self.links_progress.setStyleSheet(f"""
            QProgressBar {{
                border: none;
                border-radius: 8px;
                background-color: {ModernColors.BORDER};
                text-align: center;
                height: 24px;
            }}
            QProgressBar::chunk {{
                background-color: {ModernColors.PRIMARY};
                border-radius: 8px;
            }}
        """)
        self.links_progress.setValue(0)
        progress_card.content_layout.addWidget(self.links_progress)
        
        self.links_status = QLabel("就绪")
        self.links_status.setStyleSheet(f"color: {ModernColors.TEXT_SECONDARY};")
        progress_card.content_layout.addWidget(self.links_status)
        layout.addWidget(progress_card)
        
        # 按钮
        button_card = Card()
        button_layout = QHBoxLayout()
        
        self.links_download_btn = QPushButton("🚀 开始下载链接作品")
        self.links_download_btn.setFixedHeight(48)
        self.links_download_btn.setCursor(Qt.PointingHandCursor)
        button_layout.addWidget(self.links_download_btn)
        
        self.links_clear_btn = QPushButton("🗑️ 清空输入")
        self.links_clear_btn.setProperty("class", "secondary")
        self.links_clear_btn.setFixedHeight(48)
        self.links_clear_btn.setCursor(Qt.PointingHandCursor)
        button_layout.addWidget(self.links_clear_btn)
        
        button_card.content_layout.addLayout(button_layout)
        layout.addWidget(button_card)
        layout.addStretch()
        
        return widget
    
    def create_account_download_tab(self):
        """创建账号下载标签页"""
        widget = QWidget()
        layout = QVBoxLayout(widget)
        layout.setSpacing(16)
        
        # 平台选择
        platform_card = Card("平台选择")
        platform_layout = QHBoxLayout()
        
        self.account_platform_group = {}
        for platform, label in [("douyin", "🔥 抖音"), ("tiktok", "🎵 TikTok")]:
            btn = QPushButton(label)
            btn.setCheckable(True)
            btn.setProperty("class", "secondary")
            btn.setFixedHeight(44)
            if platform == "douyin":
                btn.setChecked(True)
            btn.clicked.connect(partial(self.on_account_platform_changed, platform))
            self.account_platform_group[platform] = btn
            platform_layout.addWidget(btn)
        
        platform_card.content_layout.addLayout(platform_layout)
        layout.addWidget(platform_card)
        
        # 账号链接输入
        account_card = Card("账号信息")
        
        form_layout = QFormLayout()
        form_layout.setSpacing(12)
        
        self.account_url_input = QLineEdit()
        self.account_url_input.setPlaceholderText("请输入账号主页链接...")
        self.account_url_input.setMinimumHeight(40)
        form_layout.addRow("账号链接：", self.account_url_input)
        
        self.account_mark_input = QLineEdit()
        self.account_mark_input.setPlaceholderText("可选，用于标识账号")
        self.account_mark_input.setMinimumHeight(40)
        form_layout.addRow("账号标记：", self.account_mark_input)
        
        account_card.content_layout.addLayout(form_layout)
        layout.addWidget(account_card)
        
        # 下载类型和日期范围
        config_card = Card("配置参数")
        config_layout = QFormLayout()
        config_layout.setSpacing(12)
        
        self.account_tab_combo = QComboBox()
        self.account_tab_combo.addItems(["post (发布)", "like (喜欢)"])
        self.account_tab_combo.setMinimumHeight(40)
        config_layout.addRow("下载类型：", self.account_tab_combo)
        
        date_layout = QHBoxLayout()
        self.earliest_date = QLineEdit()
        self.earliest_date.setPlaceholderText("2020-01-01")
        self.earliest_date.setMinimumHeight(40)
        date_layout.addWidget(QLabel("开始日期："))
        date_layout.addWidget(self.earliest_date)
        config_layout.addRow("", date_layout)
        
        date_layout2 = QHBoxLayout()
        self.latest_date = QLineEdit()
        self.latest_date.setPlaceholderText("2024-12-31")
        self.latest_date.setMinimumHeight(40)
        date_layout2.addWidget(QLabel("结束日期："))
        date_layout2.addWidget(self.latest_date)
        config_layout.addRow("", date_layout2)
        
        pages_layout = QHBoxLayout()
        self.max_pages = QSpinBox()
        self.max_pages.setMinimum(0)
        self.max_pages.setMaximum(1000)
        self.max_pages.setValue(0)
        self.max_pages.setMinimumHeight(40)
        pages_layout.addWidget(QLabel("最大页数（0=不限制）："))
        pages_layout.addWidget(self.max_pages)
        pages_layout.addStretch()
        config_layout.addRow("", pages_layout)
        
        config_card.content_layout.addLayout(config_layout)
        layout.addWidget(config_card)
        
        # 下载进度
        progress_card = Card("下载进度")
        self.account_progress = QProgressBar()
        self.account_progress.setStyleSheet(f"""
            QProgressBar {{
                border: none;
                border-radius: 8px;
                background-color: {ModernColors.BORDER};
                text-align: center;
                height: 24px;
            }}
            QProgressBar::chunk {{
                background-color: {ModernColors.SUCCESS};
                border-radius: 8px;
            }}
        """)
        self.account_progress.setValue(0)
        progress_card.content_layout.addWidget(self.account_progress)
        
        self.account_status = QLabel("就绪")
        self.account_status.setStyleSheet(f"color: {ModernColors.TEXT_SECONDARY};")
        progress_card.content_layout.addWidget(self.account_status)
        layout.addWidget(progress_card)
        
        # 按钮
        button_card = Card()
        button_layout = QHBoxLayout()
        
        self.account_download_btn = QPushButton("🚀 开始下载账号作品")
        self.account_download_btn.setFixedHeight(48)
        self.account_download_btn.setCursor(Qt.PointingHandCursor)
        button_layout.addWidget(self.account_download_btn)
        
        self.account_clear_btn = QPushButton("🗑️ 清空输入")
        self.account_clear_btn.setProperty("class", "secondary")
        self.account_clear_btn.setFixedHeight(48)
        self.account_clear_btn.setCursor(Qt.PointingHandCursor)
        button_layout.addWidget(self.account_clear_btn)
        
        button_card.content_layout.addLayout(button_layout)
        layout.addWidget(button_card)
        layout.addStretch()
        
        return widget
    
    def on_platform_changed(self, platform: str):
        """链接下载平台变化"""
        for p, btn in self.platform_group.items():
            btn.setChecked(p == platform)
    
    def on_account_platform_changed(self, platform: str):
        """账号下载平台变化"""
        for p, btn in self.account_platform_group.items():
            btn.setChecked(p == platform)
    
    def get_selected_platform(self) -> tuple[bool, str]:
        """获取选中的平台"""
        for p, btn in self.platform_group.items():
            if btn.isChecked():
                return p == "tiktok", p
        return False, "douyin"
    
    def get_selected_account_platform(self) -> tuple[bool, str]:
        """获取账号下载的选中平台"""
        for p, btn in self.account_platform_group.items():
            if btn.isChecked():
                return p == "tiktok", p
        return False, "douyin"


# =============================================================================
# 主窗口
# =============================================================================

class ModernIntegratedWindow(QMainWindow):
    """现代化集成主窗口"""
    
    def __init__(self):
        super().__init__()
        self.setWindowTitle("TikTok Downloader - 现代版")
        self.setMinimumSize(1200, 800)
        self.resize(1400, 900)
        self.setStyleSheet(GLOBAL_STYLESHEET)
        
        # 初始化Worker
        self.worker = DownloaderWorker()
        self.thread = QThread(self)
        self.worker.moveToThread(self.thread)
        
        self.setup_ui()
        self.setup_connections()
        
        # 启动线程
        self.thread.start()
    
    def setup_ui(self):
        """设置UI"""
        central = QWidget()
        self.setCentralWidget(central)
        
        main_layout = QHBoxLayout(central)
        main_layout.setContentsMargins(0, 0, 0, 0)
        main_layout.setSpacing(0)
        
        # 侧边栏
        self.sidebar = Sidebar()
        main_layout.addWidget(self.sidebar)
        
        # 内容区
        self.content_stack = QStackedWidget()
        self.content_stack.setStyleSheet(f"background-color: {ModernColors.BACKGROUND};")
        
        self.home_page = HomePage()
        self.download_page = DownloadPage()
        self.settings_page = SettingsPage()
        self.logs_page = LogsPage()
        
        self.content_stack.addWidget(self.home_page)
        self.content_stack.addWidget(self.download_page)
        self.content_stack.addWidget(self.settings_page)
        self.content_stack.addWidget(self.logs_page)
        
        main_layout.addWidget(self.content_stack, 1)
    
    def setup_connections(self):
        """设置连接"""
        # UI信号
        self.sidebar.page_changed.connect(self.switch_page)
        
        # Worker信号
        self.thread.started.connect(self.worker.initialize)
        self.worker.initialized.connect(self.on_initialized)
        self.worker.message.connect(self.append_log)
        self.worker.error.connect(self.show_error)
        self.worker.busyChanged.connect(self.on_busy_changed)
        self.worker.downloadStarted.connect(self.on_download_started)
        self.worker.downloadCompleted.connect(self.on_download_completed)
        self.worker.downloadProgress.connect(self.on_download_progress)
        
        # 按钮信号
        self.settings_page.douyin_cookie_btn.clicked.connect(
            lambda: self.prompt_cookie(False)
        )
        self.settings_page.tiktok_cookie_btn.clicked.connect(
            lambda: self.prompt_cookie(True)
        )
        self.settings_page.check_update_btn.clicked.connect(
            self.worker.check_update
        )
        self.settings_page.clear_cache_btn.clicked.connect(
            self.worker.clear_cache
        )
        self.settings_page.reload_btn.clicked.connect(
            self.worker.reload_config
        )
        self.download_page.links_download_btn.clicked.connect(
            lambda: self.start_download(self.download_page.get_selected_platform()[0])
        )
        self.download_page.account_download_btn.clicked.connect(
            lambda: self.start_account_download(self.download_page.get_selected_account_platform()[0])
        )
        self.download_page.links_clear_btn.clicked.connect(
            self.download_page.links_input.clear
        )
        self.download_page.account_clear_btn.clicked.connect(
            lambda: (self.download_page.account_url_input.clear(),
                    self.download_page.account_mark_input.clear(),
                    self.download_page.account_tab_combo.setCurrentIndex(0),
                    self.download_page.earliest_date.clear(),
                    self.download_page.latest_date.clear(),
                    self.download_page.max_pages.setValue(0))
        )
    
    def switch_page(self, page_id: str):
        """切换页面"""
        page_map = {"home": 0, "download": 1, "settings": 2, "logs": 3}
        if page_id in page_map:
            self.content_stack.setCurrentIndex(page_map[page_id])
    
    def on_initialized(self, success: bool, error: str, config: dict):
        """初始化完成"""
        if success:
            self.append_log("✅ 初始化成功")
        else:
            self.show_error(f"初始化失败: {error}")
    
    def append_log(self, message: str):
        """添加日志"""
        timestamp = datetime.now().strftime("%H:%M:%S")
        self.logs_page.log_text.appendPlainText(f"[{timestamp}] {message}")
    
    def show_error(self, message: str):
        """显示错误"""
        self.append_log(f"❌ {message}")
        QMessageBox.critical(self, "错误", message)
    
    def on_busy_changed(self, busy: bool):
        """忙碌状态变化"""
        self.settings_page.setEnabled(not busy)
        self.download_page.setEnabled(not busy)
    
    def prompt_cookie(self, is_tiktok: bool):
        """Cookie输入对话框"""
        platform = "TikTok" if is_tiktok else "抖音"
        cookie, ok = QInputDialog.getMultiLineText(
            self,
            f"设置{platform} Cookie",
            f"请粘贴完整的{platform} Cookie:",
        )
        if ok and cookie.strip():
            self.worker.set_cookie(cookie.strip(), is_tiktok)
    
    def on_download_started(self):
        """下载开始"""
        current_tab = self.download_page.tabs.currentIndex()
        if current_tab == 0:  # 链接下载
            self.download_page.links_progress.setValue(0)
            self.download_page.links_status.setText("下载中...")
        else:  # 账号下载
            self.download_page.account_progress.setValue(0)
            self.download_page.account_status.setText("下载中...")
        self.append_log("🚀 下载任务已启动")
    
    def on_download_completed(self, success: bool):
        """下载完成"""
        if success:
            self.append_log("✅ 下载任务完成")
        else:
            self.append_log("❌ 下载任务失败")
        current_tab = self.download_page.tabs.currentIndex()
        if current_tab == 0:  # 链接下载
            self.download_page.links_progress.setValue(0)
            self.download_page.links_status.setText("就绪")
        else:  # 账号下载
            self.download_page.account_progress.setValue(0)
            self.download_page.account_status.setText("就绪")
    
    def on_download_progress(self, value: int, message: str):
        """下载进度更新"""
        current_tab = self.download_page.tabs.currentIndex()
        if current_tab == 0:  # 链接下载
            self.download_page.links_progress.setValue(value)
            self.download_page.links_status.setText(message)
        else:  # 账号下载
            self.download_page.account_progress.setValue(value)
            self.download_page.account_status.setText(message)
    
    def start_download(self, is_tiktok: bool):
        """启动链接下载"""
        links_text = self.download_page.links_input.toPlainText()
        self.worker.download_by_links(links_text, is_tiktok)
    
    def start_account_download(self, is_tiktok: bool):
        """启动账号下载"""
        account_url = self.download_page.account_url_input.text()
        
        # 验证URL
        if not account_url.strip():
            self.show_error("请输入账号链接")
            return
        
        tab_text = self.download_page.account_tab_combo.currentText()
        tab = "post" if "post" in tab_text else "like"
        earliest = self.download_page.earliest_date.text().strip()
        latest = self.download_page.latest_date.text().strip()
        
        # 验证日期格式
        if earliest:
            if not self._validate_date(earliest):
                self.show_error("开始日期格式错误，请使用 YYYY-MM-DD 格式（例如：2024-01-01）")
                return
        
        if latest:
            if not self._validate_date(latest):
                self.show_error("结束日期格式错误，请使用 YYYY-MM-DD 格式（例如：2024-12-31）")
                return
        
        pages = self.download_page.max_pages.value()
        mark = self.download_page.account_mark_input.text()
        self.worker.download_by_account(account_url, tab, earliest, latest, pages, mark, is_tiktok)
    
    def _validate_date(self, date_str: str) -> bool:
        """验证日期格式"""
        try:
            from datetime import datetime
            datetime.strptime(date_str, "%Y-%m-%d")
            return True
        except ValueError:
            return False
    
    def closeEvent(self, event: QCloseEvent):
        """关闭事件"""
        QMetaObject.invokeMethod(self.worker, "shutdown", Qt.QueuedConnection)
        self.thread.quit()
        self.thread.wait()
        super().closeEvent(event)


# =============================================================================
# 主函数
# =============================================================================

def main():
    """主函数"""
    import sys
    
    app = QApplication(sys.argv)
    app.setApplicationName("TikTok Downloader")
    app.setApplicationVersion(f"{VERSION_MAJOR}.{VERSION_MINOR}")
    app.setStyle("Fusion")
    
    window = ModernIntegratedWindow()
    window.show()
    
    sys.exit(app.exec())


if __name__ == "__main__":
    main()

