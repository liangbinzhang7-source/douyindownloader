"""
TikTok Downloader - 现代化简洁GUI界面
采用Material Design风格，左侧导航+右侧内容区域的经典布局
"""

from __future__ import annotations

import asyncio
from functools import partial
from typing import Any, Dict, List, Optional
from datetime import datetime

from PySide6.QtCore import QObject, QThread, Qt, Signal, Slot, QMetaObject, QTimer, QSize
from PySide6.QtGui import QCloseEvent, QIcon, QFont, QPalette, QColor
from PySide6.QtWidgets import (
    QApplication,
    QComboBox,
    QCheckBox,
    QFormLayout,
    QFrame,
    QGroupBox,
    QHBoxLayout,
    QInputDialog,
    QLabel,
    QLineEdit,
    QMainWindow,
    QMessageBox,
    QPlainTextEdit,
    QPushButton,
    QProgressBar,
    QSizePolicy,
    QTabWidget,
    QVBoxLayout,
    QWidget,
    QScrollArea,
    QStackedWidget,
    QSplitter,
    QGridLayout,
    QSpinBox,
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
# 现代化配色方案
# =============================================================================

class ModernColors:
    """现代化配色方案"""
    # 主色调 - 优雅蓝紫色
    PRIMARY = "#5C6BC0"
    PRIMARY_LIGHT = "#8E99F3"
    PRIMARY_DARK = "#26418F"
    
    # 辅助色
    SECONDARY = "#42A5F5"
    SUCCESS = "#66BB6A"
    WARNING = "#FFA726"
    DANGER = "#EF5350"
    
    # 中性色
    BACKGROUND = "#F5F7FA"
    SURFACE = "#FFFFFF"
    BORDER = "#E1E8ED"
    TEXT_PRIMARY = "#2C3E50"
    TEXT_SECONDARY = "#6C757D"
    TEXT_MUTED = "#95A5A6"
    
    # 侧边栏
    SIDEBAR_BG = "#2C3E50"
    SIDEBAR_HOVER = "#34495E"
    SIDEBAR_ACTIVE = PRIMARY
    SIDEBAR_TEXT = "#BDC3C7"
    SIDEBAR_TEXT_ACTIVE = "#FFFFFF"


# =============================================================================
# 全局样式表
# =============================================================================

GLOBAL_STYLESHEET = f"""
/* 全局样式 */
QMainWindow {{
    background-color: {ModernColors.BACKGROUND};
}}

QWidget {{
    font-family: "Segoe UI", "Microsoft YaHei UI", sans-serif;
    font-size: 14px;
}}

/* 滚动条样式 */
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

QScrollBar::add-line:vertical,
QScrollBar::sub-line:vertical {{
    height: 0px;
}}

QScrollBar:horizontal {{
    background: {ModernColors.BACKGROUND};
    height: 12px;
    border-radius: 6px;
}}

QScrollBar::handle:horizontal {{
    background: {ModernColors.BORDER};
    border-radius: 6px;
    min-width: 30px;
}}

QScrollBar::handle:horizontal:hover {{
    background: {ModernColors.TEXT_MUTED};
}}

/* 主按钮样式 */
QPushButton {{
    background-color: {ModernColors.PRIMARY};
    color: white;
    border: none;
    border-radius: 8px;
    padding: 10px 20px;
    font-weight: 500;
    min-height: 20px;
}}

QPushButton:hover {{
    background-color: {ModernColors.PRIMARY_LIGHT};
}}

QPushButton:pressed {{
    background-color: {ModernColors.PRIMARY_DARK};
}}

QPushButton:disabled {{
    background-color: {ModernColors.TEXT_MUTED};
    color: #FFFFFF;
}}

/* 次要按钮样式 */
QPushButton[class="secondary"] {{
    background-color: {ModernColors.SURFACE};
    color: {ModernColors.TEXT_PRIMARY};
    border: 2px solid {ModernColors.BORDER};
}}

QPushButton[class="secondary"]:hover {{
    border-color: {ModernColors.PRIMARY};
    color: {ModernColors.PRIMARY};
}}

/* 输入框样式 */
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

/* 下拉框样式 */
QComboBox {{
    border: 2px solid {ModernColors.BORDER};
    border-radius: 8px;
    padding: 10px 15px;
    background-color: {ModernColors.SURFACE};
    color: {ModernColors.TEXT_PRIMARY};
    min-height: 20px;
}}

QComboBox:focus {{
    border-color: {ModernColors.PRIMARY};
}}

QComboBox::drop-down {{
    border: none;
    width: 30px;
}}

QComboBox::down-arrow {{
    image: none;
    border-left: 5px solid transparent;
    border-right: 5px solid transparent;
    border-top: 6px solid {ModernColors.TEXT_SECONDARY};
}}

QComboBox QAbstractItemView {{
    border: 2px solid {ModernColors.BORDER};
    border-radius: 8px;
    background-color: {ModernColors.SURFACE};
    selection-background-color: {ModernColors.PRIMARY};
    selection-color: white;
}}

/* 数字输入框样式 */
QSpinBox {{
    border: 2px solid {ModernColors.BORDER};
    border-radius: 8px;
    padding: 10px 15px;
    background-color: {ModernColors.SURFACE};
    color: {ModernColors.TEXT_PRIMARY};
    min-height: 20px;
}}

QSpinBox:focus {{
    border-color: {ModernColors.PRIMARY};
}}

/* 复选框样式 */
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

QCheckBox::indicator:hover {{
    border-color: {ModernColors.PRIMARY};
}}

QCheckBox::indicator:checked {{
    background-color: {ModernColors.PRIMARY};
    border-color: {ModernColors.PRIMARY};
}}

/* 分组框样式 */
QGroupBox {{
    font-weight: 600;
    font-size: 15px;
    color: {ModernColors.TEXT_PRIMARY};
    border: 2px solid {ModernColors.BORDER};
    border-radius: 12px;
    margin-top: 12px;
    padding-top: 20px;
    background-color: {ModernColors.SURFACE};
}}

QGroupBox::title {{
    subcontrol-origin: margin;
    left: 20px;
    padding: 0 8px;
    color: {ModernColors.PRIMARY};
}}

/* 进度条样式 */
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

/* 标签页样式 */
QTabWidget::pane {{
    border: none;
    background-color: transparent;
}}

QTabBar::tab {{
    background-color: transparent;
    color: {ModernColors.TEXT_SECONDARY};
    padding: 12px 24px;
    margin-right: 4px;
    border: none;
    border-bottom: 3px solid transparent;
    font-weight: 500;
}}

QTabBar::tab:selected {{
    color: {ModernColors.PRIMARY};
    border-bottom: 3px solid {ModernColors.PRIMARY};
}}

QTabBar::tab:hover:!selected {{
    color: {ModernColors.TEXT_PRIMARY};
}}
"""


# =============================================================================
# 自定义卡片组件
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
                padding: 0px;
            }}
        """)
        
        # 主布局
        self.main_layout = QVBoxLayout(self)
        self.main_layout.setContentsMargins(24, 20, 24, 20)
        self.main_layout.setSpacing(16)
        
        # 标题
        if title:
            self.title_label = QLabel(title)
            self.title_label.setStyleSheet(f"""
                font-size: 18px;
                font-weight: 600;
                color: {ModernColors.TEXT_PRIMARY};
                padding-bottom: 8px;
            """)
            self.main_layout.addWidget(self.title_label)
            
        # 内容区域
        self.content_widget = QWidget()
        self.content_layout = QVBoxLayout(self.content_widget)
        self.content_layout.setContentsMargins(0, 0, 0, 0)
        self.content_layout.setSpacing(12)
        self.main_layout.addWidget(self.content_widget)


# =============================================================================
# 侧边栏导航
# =============================================================================

class NavigationButton(QPushButton):
    """导航按钮"""
    
    def __init__(self, text: str, icon: str = "", parent=None):
        super().__init__(text, parent)
        self.setCheckable(True)
        self.setCursor(Qt.PointingHandCursor)
        self.setFixedHeight(48)
        
        # 如果有图标文字（emoji），添加到按钮文本前
        if icon:
            self.setText(f"{icon}  {text}")
        
        self.update_style()
        
    def update_style(self, active=False):
        """更新按钮样式"""
        if active or self.isChecked():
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
    """侧边栏导航"""
    
    page_changed = Signal(str)
    
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setFixedWidth(240)
        self.setStyleSheet(f"""
            QWidget {{
                background-color: {ModernColors.SIDEBAR_BG};
            }}
        """)
        
        layout = QVBoxLayout(self)
        layout.setContentsMargins(16, 24, 16, 24)
        layout.setSpacing(8)
        
        # Logo和标题
        header = QWidget()
        header_layout = QVBoxLayout(header)
        header_layout.setContentsMargins(12, 0, 12, 0)
        header_layout.setSpacing(4)
        
        logo_label = QLabel("🎬")
        logo_label.setStyleSheet(f"""
            font-size: 36px;
            color: {ModernColors.PRIMARY_LIGHT};
        """)
        logo_label.setAlignment(Qt.AlignCenter)
        
        title_label = QLabel("TikTok Downloader")
        title_label.setStyleSheet(f"""
            font-size: 16px;
            font-weight: 700;
            color: {ModernColors.SIDEBAR_TEXT_ACTIVE};
        """)
        title_label.setAlignment(Qt.AlignCenter)
        
        version_label = QLabel(f"v{VERSION_MAJOR}.{VERSION_MINOR}")
        version_label.setStyleSheet(f"""
            font-size: 12px;
            color: {ModernColors.SIDEBAR_TEXT};
        """)
        version_label.setAlignment(Qt.AlignCenter)
        
        header_layout.addWidget(logo_label)
        header_layout.addWidget(title_label)
        header_layout.addWidget(version_label)
        
        layout.addWidget(header)
        layout.addSpacing(24)
        
        # 分隔线
        separator = QFrame()
        separator.setFrameShape(QFrame.HLine)
        separator.setStyleSheet(f"""
            background-color: {ModernColors.SIDEBAR_HOVER};
            max-height: 1px;
        """)
        layout.addWidget(separator)
        layout.addSpacing(16)
        
        # 导航按钮
        self.buttons = {}
        nav_items = [
            ("home", "🏠", "首页"),
            ("download", "⬇️", "下载"),
            ("settings", "⚙️", "设置"),
            ("logs", "📋", "日志"),
        ]
        
        for page_id, icon, text in nav_items:
            btn = NavigationButton(text, icon)
            btn.clicked.connect(lambda checked, pid=page_id: self.on_button_clicked(pid))
            layout.addWidget(btn)
            self.buttons[page_id] = btn
        
        layout.addStretch()
        
        # 底部信息
        info_label = QLabel("© 2024 TikTokDownloader")
        info_label.setStyleSheet(f"""
            font-size: 11px;
            color: {ModernColors.SIDEBAR_TEXT};
            padding: 8px;
        """)
        info_label.setAlignment(Qt.AlignCenter)
        layout.addWidget(info_label)
        
        # 默认选中首页
        self.set_active_page("home")
    
    def on_button_clicked(self, page_id: str):
        """按钮点击事件"""
        self.set_active_page(page_id)
        self.page_changed.emit(page_id)
    
    def set_active_page(self, page_id: str):
        """设置当前活动页面"""
        for pid, btn in self.buttons.items():
            btn.update_style(active=(pid == page_id))
            btn.setChecked(pid == page_id)


# =============================================================================
# 首页
# =============================================================================

class HomePage(QWidget):
    """首页 - 仪表板"""
    
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setup_ui()
    
    def setup_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(32, 32, 32, 32)
        layout.setSpacing(24)
        
        # 欢迎标题
        title = QLabel("欢迎使用 TikTok Downloader")
        title.setStyleSheet(f"""
            font-size: 32px;
            font-weight: 700;
            color: {ModernColors.TEXT_PRIMARY};
        """)
        layout.addWidget(title)
        
        subtitle = QLabel("快速、安全、无水印下载抖音和TikTok视频")
        subtitle.setStyleSheet(f"""
            font-size: 16px;
            color: {ModernColors.TEXT_SECONDARY};
            margin-bottom: 16px;
        """)
        layout.addWidget(subtitle)
        
        # 统计卡片
        stats_container = QWidget()
        stats_layout = QGridLayout(stats_container)
        stats_layout.setSpacing(16)
        
        stats = [
            ("📥", "今日下载", "0", ModernColors.PRIMARY),
            ("📊", "总计下载", "0", ModernColors.SUCCESS),
            ("⚡", "运行中任务", "0", ModernColors.WARNING),
            ("💾", "已用空间", "0 MB", ModernColors.SECONDARY),
        ]
        
        for idx, (icon, label, value, color) in enumerate(stats):
            stat_card = self.create_stat_card(icon, label, value, color)
            stats_layout.addWidget(stat_card, idx // 2, idx % 2)
        
        layout.addWidget(stats_container)
        
        # 快速操作卡片
        actions_card = Card("快速操作")
        
        actions = [
            ("开始下载", "跳转到下载页面开始下载作品", ModernColors.PRIMARY),
            ("配置设置", "管理Cookie、代理等配置项", ModernColors.SECONDARY),
            ("查看日志", "查看运行日志和下载历史", ModernColors.SUCCESS),
            ("清理缓存", "清理临时文件释放空间", ModernColors.WARNING),
        ]
        
        for text, desc, color in actions:
            action_btn = QPushButton(text)
            action_btn.setFixedHeight(56)
            action_btn.setStyleSheet(f"""
                QPushButton {{
                    background-color: {color};
                    color: white;
                    border: none;
                    border-radius: 12px;
                    padding: 16px;
                    font-size: 15px;
                    font-weight: 600;
                    text-align: left;
                }}
                QPushButton:hover {{
                    opacity: 0.9;
                }}
            """)
            actions_card.content_layout.addWidget(action_btn)
        
        layout.addWidget(actions_card)
        layout.addStretch()
    
    def create_stat_card(self, icon: str, label: str, value: str, color: str) -> QFrame:
        """创建统计卡片"""
        card = QFrame()
        card.setStyleSheet(f"""
            QFrame {{
                background-color: {ModernColors.SURFACE};
                border: 1px solid {ModernColors.BORDER};
                border-radius: 16px;
                padding: 20px;
            }}
        """)
        
        layout = QVBoxLayout(card)
        layout.setSpacing(8)
        
        # 图标和标签
        header = QHBoxLayout()
        icon_label = QLabel(icon)
        icon_label.setStyleSheet("font-size: 28px;")
        
        text_label = QLabel(label)
        text_label.setStyleSheet(f"""
            font-size: 13px;
            color: {ModernColors.TEXT_SECONDARY};
            font-weight: 500;
        """)
        
        header.addWidget(icon_label)
        header.addWidget(text_label)
        header.addStretch()
        layout.addLayout(header)
        
        # 数值
        value_label = QLabel(value)
        value_label.setStyleSheet(f"""
            font-size: 28px;
            font-weight: 700;
            color: {color};
        """)
        layout.addWidget(value_label)
        
        return card


# =============================================================================
# 下载页面
# =============================================================================

class DownloadPage(QWidget):
    """下载页面"""
    
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setup_ui()
    
    def setup_ui(self):
        # 创建滚动区域
        scroll = QScrollArea()
        scroll.setWidgetResizable(True)
        scroll.setFrameShape(QFrame.NoFrame)
        
        # 内容容器
        content = QWidget()
        layout = QVBoxLayout(content)
        layout.setContentsMargins(32, 32, 32, 32)
        layout.setSpacing(24)
        
        # 页面标题
        title = QLabel("下载管理")
        title.setStyleSheet(f"""
            font-size: 28px;
            font-weight: 700;
            color: {ModernColors.TEXT_PRIMARY};
        """)
        layout.addWidget(title)
        
        # 平台选择标签页
        self.platform_tabs = QTabWidget()
        
        # 抖音页面
        douyin_widget = self.create_platform_widget("抖音", False)
        self.platform_tabs.addTab(douyin_widget, "抖音下载")
        
        # TikTok页面
        tiktok_widget = self.create_platform_widget("TikTok", True)
        self.platform_tabs.addTab(tiktok_widget, "TikTok下载")
        
        layout.addWidget(self.platform_tabs)
        
        # 下载进度卡片
        progress_card = Card("下载进度")
        
        self.progress_bar = QProgressBar()
        self.progress_bar.setTextVisible(True)
        self.progress_bar.setFormat("%p% - %v/%m")
        progress_card.content_layout.addWidget(self.progress_bar)
        
        self.status_label = QLabel("准备就绪")
        self.status_label.setStyleSheet(f"""
            color: {ModernColors.TEXT_SECONDARY};
            font-size: 13px;
            padding: 8px;
            background-color: {ModernColors.BACKGROUND};
            border-radius: 6px;
        """)
        progress_card.content_layout.addWidget(self.status_label)
        
        layout.addWidget(progress_card)
        
        scroll.setWidget(content)
        
        # 主布局
        main_layout = QVBoxLayout(self)
        main_layout.setContentsMargins(0, 0, 0, 0)
        main_layout.addWidget(scroll)
    
    def create_platform_widget(self, platform_name: str, is_tiktok: bool) -> QWidget:
        """创建平台下载组件"""
        widget = QWidget()
        layout = QVBoxLayout(widget)
        layout.setContentsMargins(0, 16, 0, 0)
        layout.setSpacing(20)
        
        # 链接下载
        link_card = Card("批量下载链接")
        
        self.links_input = QPlainTextEdit()
        self.links_input.setPlaceholderText(f"在此输入{platform_name}作品链接，每行一个\n支持视频、图集、直播等多种类型")
        self.links_input.setMinimumHeight(120)
        link_card.content_layout.addWidget(self.links_input)
        
        link_btn = QPushButton(f"开始下载链接作品")
        link_btn.setFixedHeight(44)
        link_card.content_layout.addWidget(link_btn)
        
        layout.addWidget(link_card)
        
        # 账号下载
        account_card = Card("账号作品批量下载")
        
        form_layout = QFormLayout()
        form_layout.setSpacing(16)
        form_layout.setLabelAlignment(Qt.AlignRight | Qt.AlignVCenter)
        
        self.account_url = QLineEdit()
        self.account_url.setPlaceholderText(f"输入{platform_name}账号主页链接")
        form_layout.addRow("账号链接:", self.account_url)
        
        self.account_mark = QLineEdit()
        self.account_mark.setPlaceholderText("可选，用于文件命名")
        form_layout.addRow("账号标识:", self.account_mark)
        
        self.account_type = QComboBox()
        self.account_type.addItems(["发布作品", "喜欢作品"])
        form_layout.addRow("下载类型:", self.account_type)
        
        date_layout = QHBoxLayout()
        self.date_start = QLineEdit()
        self.date_start.setPlaceholderText("YYYY/MM/DD")
        self.date_end = QLineEdit()
        self.date_end.setPlaceholderText("YYYY/MM/DD")
        date_layout.addWidget(QLabel("从"))
        date_layout.addWidget(self.date_start)
        date_layout.addWidget(QLabel("到"))
        date_layout.addWidget(self.date_end)
        form_layout.addRow("日期范围:", date_layout)
        
        self.max_pages = QSpinBox()
        self.max_pages.setRange(1, 9999)
        self.max_pages.setValue(999)
        self.max_pages.setSuffix(" 页")
        form_layout.addRow("最大页数:", self.max_pages)
        
        account_card.content_layout.addLayout(form_layout)
        
        btn_layout = QHBoxLayout()
        btn_layout.addStretch()
        
        account_btn = QPushButton("下载此账号")
        account_btn.setFixedHeight(44)
        btn_layout.addWidget(account_btn)
        
        config_btn = QPushButton("下载配置中的账号")
        config_btn.setProperty("class", "secondary")
        config_btn.setFixedHeight(44)
        btn_layout.addWidget(config_btn)
        
        account_card.content_layout.addLayout(btn_layout)
        layout.addWidget(account_card)
        
        layout.addStretch()
        return widget


# =============================================================================
# 设置页面
# =============================================================================

class SettingsPage(QWidget):
    """设置页面"""
    
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setup_ui()
    
    def setup_ui(self):
        # 创建滚动区域
        scroll = QScrollArea()
        scroll.setWidgetResizable(True)
        scroll.setFrameShape(QFrame.NoFrame)
        
        # 内容容器
        content = QWidget()
        layout = QVBoxLayout(content)
        layout.setContentsMargins(32, 32, 32, 32)
        layout.setSpacing(24)
        
        # 页面标题
        title = QLabel("设置")
        title.setStyleSheet(f"""
            font-size: 28px;
            font-weight: 700;
            color: {ModernColors.TEXT_PRIMARY};
        """)
        layout.addWidget(title)
        
        # 基础设置
        basic_card = Card("基础设置")
        
        self.check_update = QCheckBox("自动检查更新")
        self.check_update.setChecked(True)
        basic_card.content_layout.addWidget(self.check_update)
        
        self.save_record = QCheckBox("记录下载历史")
        self.save_record.setChecked(True)
        basic_card.content_layout.addWidget(self.save_record)
        
        self.save_log = QCheckBox("保存运行日志")
        self.save_log.setChecked(True)
        basic_card.content_layout.addWidget(self.save_log)
        
        self.mutate_md5 = QCheckBox("图集下载后修改MD5（防止重复）")
        self.mutate_md5.setChecked(False)
        basic_card.content_layout.addWidget(self.mutate_md5)
        
        layout.addWidget(basic_card)
        
        # Cookie管理
        cookie_card = Card("Cookie管理")
        
        cookie_info = QLabel("⚠️ Cookie用于身份验证，请妥善保管")
        cookie_info.setStyleSheet(f"""
            color: {ModernColors.WARNING};
            font-size: 14px;
            padding: 12px;
            background-color: #FFF3E0;
            border-radius: 8px;
            font-weight: 500;
        """)
        cookie_card.content_layout.addWidget(cookie_info)
        
        cookie_btn_layout = QHBoxLayout()
        
        self.douyin_cookie_btn = QPushButton("设置抖音Cookie")
        self.douyin_cookie_btn.setFixedHeight(44)
        cookie_btn_layout.addWidget(self.douyin_cookie_btn)
        
        self.tiktok_cookie_btn = QPushButton("设置TikTok Cookie")
        self.tiktok_cookie_btn.setFixedHeight(44)
        cookie_btn_layout.addWidget(self.tiktok_cookie_btn)
        
        cookie_card.content_layout.addLayout(cookie_btn_layout)
        layout.addWidget(cookie_card)
        
        # 下载设置
        download_card = Card("下载设置")
        
        form = QFormLayout()
        form.setSpacing(16)
        form.setLabelAlignment(Qt.AlignRight | Qt.AlignVCenter)
        
        self.max_workers = QSpinBox()
        self.max_workers.setRange(1, 16)
        self.max_workers.setValue(4)
        self.max_workers.setSuffix(" 个线程")
        form.addRow("并发数:", self.max_workers)
        
        self.timeout = QSpinBox()
        self.timeout.setRange(5, 120)
        self.timeout.setValue(10)
        self.timeout.setSuffix(" 秒")
        form.addRow("超时时间:", self.timeout)
        
        self.retry = QSpinBox()
        self.retry.setRange(0, 10)
        self.retry.setValue(3)
        self.retry.setSuffix(" 次")
        form.addRow("重试次数:", self.retry)
        
        download_card.content_layout.addLayout(form)
        layout.addWidget(download_card)
        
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
        
        # 主布局
        main_layout = QVBoxLayout(self)
        main_layout.setContentsMargins(0, 0, 0, 0)
        main_layout.addWidget(scroll)


# =============================================================================
# 日志页面
# =============================================================================

class LogsPage(QWidget):
    """日志页面"""
    
    def __init__(self, parent=None):
        super().__init__(parent)
        self.setup_ui()
    
    def setup_ui(self):
        layout = QVBoxLayout(self)
        layout.setContentsMargins(32, 32, 32, 32)
        layout.setSpacing(24)
        
        # 页面标题
        title = QLabel("运行日志")
        title.setStyleSheet(f"""
            font-size: 28px;
            font-weight: 700;
            color: {ModernColors.TEXT_PRIMARY};
        """)
        layout.addWidget(title)
        
        # 日志显示卡片
        log_card = Card()
        
        # 工具栏
        toolbar = QHBoxLayout()
        
        filter_label = QLabel("日志级别:")
        filter_label.setStyleSheet(f"color: {ModernColors.TEXT_SECONDARY};")
        toolbar.addWidget(filter_label)
        
        self.log_level = QComboBox()
        self.log_level.addItems(["全部", "信息", "警告", "错误"])
        self.log_level.setFixedWidth(120)
        toolbar.addWidget(self.log_level)
        
        toolbar.addStretch()
        
        self.clear_btn = QPushButton("清空日志")
        self.clear_btn.setProperty("class", "secondary")
        self.clear_btn.setFixedHeight(36)
        toolbar.addWidget(self.clear_btn)
        
        self.export_btn = QPushButton("导出日志")
        self.export_btn.setFixedHeight(36)
        toolbar.addWidget(self.export_btn)
        
        log_card.content_layout.addLayout(toolbar)
        
        # 日志文本区
        self.log_text = QPlainTextEdit()
        self.log_text.setReadOnly(True)
        self.log_text.setMinimumHeight(400)
        self.log_text.setStyleSheet(f"""
            QPlainTextEdit {{
                border: 1px solid {ModernColors.BORDER};
                border-radius: 8px;
                padding: 16px;
                font-family: "Consolas", "Monaco", "Courier New", monospace;
                font-size: 13px;
                background-color: #F8F9FA;
                color: {ModernColors.TEXT_PRIMARY};
                line-height: 1.6;
            }}
        """)
        self.log_text.setPlaceholderText("运行日志将显示在这里...")
        log_card.content_layout.addWidget(self.log_text)
        
        # 统计信息
        stats = QHBoxLayout()
        stats.setSpacing(20)
        
        self.info_count = QLabel("信息: 0")
        self.info_count.setStyleSheet(f"color: {ModernColors.SUCCESS}; font-weight: 500;")
        stats.addWidget(self.info_count)
        
        self.warning_count = QLabel("警告: 0")
        self.warning_count.setStyleSheet(f"color: {ModernColors.WARNING}; font-weight: 500;")
        stats.addWidget(self.warning_count)
        
        self.error_count = QLabel("错误: 0")
        self.error_count.setStyleSheet(f"color: {ModernColors.DANGER}; font-weight: 500;")
        stats.addWidget(self.error_count)
        
        stats.addStretch()
        
        log_card.content_layout.addLayout(stats)
        
        layout.addWidget(log_card)


# =============================================================================
# 主窗口
# =============================================================================

class ModernMainWindow(QMainWindow):
    """现代化主窗口"""
    
    def __init__(self):
        super().__init__()
        self.setWindowTitle("TikTok Downloader - 现代版")
        self.setMinimumSize(1200, 800)
        self.resize(1400, 900)
        
        # 应用全局样式
        self.setStyleSheet(GLOBAL_STYLESHEET)
        
        self.setup_ui()
        self.setup_connections()
    
    def setup_ui(self):
        """设置UI"""
        # 中心部件
        central = QWidget()
        self.setCentralWidget(central)
        
        # 主布局 - 水平分割
        main_layout = QHBoxLayout(central)
        main_layout.setContentsMargins(0, 0, 0, 0)
        main_layout.setSpacing(0)
        
        # 侧边栏
        self.sidebar = Sidebar()
        main_layout.addWidget(self.sidebar)
        
        # 内容区域
        self.content_stack = QStackedWidget()
        self.content_stack.setStyleSheet(f"""
            QStackedWidget {{
                background-color: {ModernColors.BACKGROUND};
            }}
        """)
        
        # 创建各个页面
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
        """设置信号连接"""
        self.sidebar.page_changed.connect(self.switch_page)
    
    def switch_page(self, page_id: str):
        """切换页面"""
        page_map = {
            "home": 0,
            "download": 1,
            "settings": 2,
            "logs": 3,
        }
        
        if page_id in page_map:
            self.content_stack.setCurrentIndex(page_map[page_id])
    
    def closeEvent(self, event: QCloseEvent):
        """关闭事件"""
        # 这里可以添加清理逻辑
        super().closeEvent(event)


# =============================================================================
# 主函数
# =============================================================================

def main():
    """主函数"""
    import sys
    
    app = QApplication(sys.argv)
    
    # 设置应用信息
    app.setApplicationName("TikTok Downloader")
    app.setApplicationVersion(f"{VERSION_MAJOR}.{VERSION_MINOR}")
    app.setOrganizationName("TikTok Downloader Team")
    
    # 设置应用样式
    app.setStyle("Fusion")
    
    # 创建并显示主窗口
    window = ModernMainWindow()
    window.show()
    
    sys.exit(app.exec())


if __name__ == "__main__":
    main()

