"""
TikTokDownloader Pro 主题系统
"""

from typing import Dict, Any


class ThemeManager:
    """主题管理器"""

    def __init__(self):
        self.current_theme = "light"
        self.themes = {
            "light": self.get_light_theme(),
            "dark": self.get_dark_theme(),
            "blue": self.get_blue_theme(),
        }

    def get_theme(self, theme_name: str = None) -> Dict[str, str]:
        """获取主题样式"""
        theme_name = theme_name or self.current_theme
        return self.themes.get(theme_name, self.themes["light"])

    def set_theme(self, theme_name: str):
        """设置当前主题"""
        if theme_name in self.themes:
            self.current_theme = theme_name

    def get_light_theme(self) -> Dict[str, str]:
        """亮色主题"""
        return {
            # 全局样式
            "global": """
                QMainWindow {
                    background-color: #f8f9fa;
                    color: #2c3e50;
                }
                QWidget {
                    background-color: transparent;
                    color: #2c3e50;
                }
            """,

            # 按钮样式
            "primary_button": """
                QPushButton {
                    background-color: #3498db;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 8px;
                    font-size: 14px;
                    font-weight: bold;
                }
                QPushButton:hover {
                    background-color: #2980b9;
                }
                QPushButton:pressed {
                    background-color: #21618c;
                }
                QPushButton:disabled {
                    background-color: #95a5a6;
                    color: white;
                }
            """,

            "secondary_button": """
                QPushButton {
                    background-color: #ecf0f1;
                    color: #2c3e50;
                    border: 2px solid #bdc3c7;
                    padding: 8px 16px;
                    border-radius: 6px;
                    font-size: 14px;
                }
                QPushButton:hover {
                    background-color: #d5dbdd;
                    border-color: #95a5a6;
                }
                QPushButton:pressed {
                    background-color: #bdc3c7;
                }
            """,

            "success_button": """
                QPushButton {
                    background-color: #27ae60;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 8px;
                    font-size: 14px;
                    font-weight: bold;
                }
                QPushButton:hover {
                    background-color: #229954;
                }
                QPushButton:pressed {
                    background-color: #1e8449;
                }
            """,

            "warning_button": """
                QPushButton {
                    background-color: #f39c12;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 8px;
                    font-size: 14px;
                    font-weight: bold;
                }
                QPushButton:hover {
                    background-color: #e67e22;
                }
                QPushButton:pressed {
                    background-color: #d35400;
                }
            """,

            "danger_button": """
                QPushButton {
                    background-color: #e74c3c;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 8px;
                    font-size: 14px;
                    font-weight: bold;
                }
                QPushButton:hover {
                    background-color: #c0392b;
                }
                QPushButton:pressed {
                    background-color: #a93226;
                }
            """,

            # 输入框样式
            "input_field": """
                QLineEdit, QTextEdit, QPlainTextEdit, QSpinBox {
                    border: 2px solid #ecf0f1;
                    border-radius: 8px;
                    padding: 10px 15px;
                    font-size: 14px;
                    background-color: white;
                    color: #2c3e50;
                }
                QLineEdit:focus, QTextEdit:focus, QPlainTextEdit:focus, QSpinBox:focus {
                    border-color: #3498db;
                    outline: none;
                }
                QLineEdit:disabled, QTextEdit:disabled, QPlainTextEdit:disabled, QSpinBox:disabled {
                    background-color: #ecf0f1;
                    color: #95a5a6;
                }
            """,

            # 组合框样式
            "combo_box": """
                QComboBox {
                    border: 2px solid #ecf0f1;
                    border-radius: 8px;
                    padding: 10px 15px;
                    font-size: 14px;
                    background-color: white;
                    color: #2c3e50;
                }
                QComboBox:focus {
                    border-color: #3498db;
                }
                QComboBox::drop-down {
                    border: none;
                    width: 30px;
                }
                QComboBox::down-arrow {
                    image: none;
                    border-left: 5px solid transparent;
                    border-right: 5px solid transparent;
                    border-top: 5px solid #7f8c8d;
                    margin-right: 5px;
                }
                QComboBox QAbstractItemView {
                    border: 2px solid #ecf0f1;
                    border-radius: 8px;
                    background-color: white;
                    selection-background-color: #3498db;
                    selection-color: white;
                }
            """,

            # 复选框样式
            "checkbox": """
                QCheckBox {
                    font-size: 14px;
                    color: #2c3e50;
                    spacing: 10px;
                }
                QCheckBox::indicator {
                    width: 18px;
                    height: 18px;
                    border: 2px solid #bdc3c7;
                    border-radius: 4px;
                    background-color: white;
                }
                QCheckBox::indicator:hover {
                    border-color: #3498db;
                }
                QCheckBox::indicator:checked {
                    background-color: #3498db;
                    border-color: #3498db;
                    image: url(data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAiIGhlaWdodD0iMTAiIHZpZXdCb3g9IjAgMCAxMCAxMCIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4KPHBhdGggZD0iTTggM0w0IDdMMSA0IiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPgo8L3N2Zz4K);
                }
            """,

            # 分组框样式
            "group_box": """
                QGroupBox {
                    font-size: 14px;
                    font-weight: bold;
                    color: #2c3e50;
                    border: 2px solid #ecf0f1;
                    border-radius: 12px;
                    margin-top: 15px;
                    padding-top: 15px;
                    background-color: white;
                }
                QGroupBox::title {
                    subcontrol-origin: margin;
                    left: 20px;
                    padding: 0 10px 0 10px;
                    color: #2c3e50;
                }
            """,

            # 表格样式
            "table": """
                QTableWidget {
                    gridline-color: #ecf0f1;
                    background-color: white;
                    border: 2px solid #ecf0f1;
                    border-radius: 10px;
                    selection-background-color: #3498db;
                    selection-color: white;
                    alternate-background-color: #f8f9fa;
                }
                QTableWidget::item {
                    padding: 10px;
                    border-bottom: 1px solid #ecf0f1;
                }
                QTableWidget::item:selected {
                    background-color: #3498db;
                    color: white;
                }
                QTableWidget::item:hover {
                    background-color: #e3f2fd;
                }
                QHeaderView::section {
                    background-color: #34495e;
                    color: white;
                    padding: 12px;
                    border: none;
                    font-weight: bold;
                }
                QHeaderView::section:horizontal {
                    border-top-left-radius: 8px;
                    border-top-right-radius: 8px;
                }
            """,

            # 进度条样式
            "progress_bar": """
                QProgressBar {
                    border: 2px solid #ecf0f1;
                    border-radius: 10px;
                    text-align: center;
                    font-weight: bold;
                    height: 20px;
                    background-color: white;
                    color: #2c3e50;
                }
                QProgressBar::chunk {
                    background-color: #3498db;
                    border-radius: 8px;
                }
            """,

            # 标签页样式
            "tab_widget": """
                QTabWidget::pane {
                    border: 2px solid #ecf0f1;
                    border-radius: 10px;
                    background-color: white;
                }
                QTabBar::tab {
                    background-color: #e9ecef;
                    padding: 12px 24px;
                    margin-right: 3px;
                    border-top-left-radius: 10px;
                    border-top-right-radius: 10px;
                    font-weight: bold;
                    color: #495057;
                }
                QTabBar::tab:selected {
                    background-color: white;
                    color: #3498db;
                    border-bottom: 2px solid white;
                }
                QTabBar::tab:hover:!selected {
                    background-color: #dee2e6;
                }
            """,

            # 侧边栏样式
            "sidebar": """
                QWidget#sidebar {
                    background-color: #2c3e50;
                    border-right: 2px solid #34495e;
                }
                QPushButton#navButton {
                    text-align: left;
                    padding: 15px 20px;
                    border: none;
                    border-radius: 8px;
                    background-color: transparent;
                    color: #ecf0f1;
                    font-size: 14px;
                    margin: 2px 10px;
                }
                QPushButton#navButton:hover {
                    background-color: #34495e;
                    color: white;
                }
                QPushButton#navButton:pressed {
                    background-color: #2c3e50;
                }
                QPushButton#navButton#active {
                    background-color: #3498db;
                    color: white;
                }
            """,

            # 状态栏样式
            "status_bar": """
                QStatusBar {
                    background-color: #34495e;
                    color: white;
                    border-top: 2px solid #2c3e50;
                    font-size: 12px;
                }
                QStatusBar::item {
                    border: none;
                }
            """,

            # 工具提示样式
            "tooltip": """
                QToolTip {
                    background-color: #34495e;
                    color: white;
                    border: none;
                    border-radius: 6px;
                    padding: 8px 12px;
                    font-size: 12px;
                }
            """,
        }

    def get_dark_theme(self) -> Dict[str, str]:
        """暗色主题"""
        return {
            # 全局样式
            "global": """
                QMainWindow {
                    background-color: #1a1a1a;
                    color: #ecf0f1;
                }
                QWidget {
                    background-color: transparent;
                    color: #ecf0f1;
                }
            """,

            "primary_button": """
                QPushButton {
                    background-color: #3498db;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 8px;
                    font-size: 14px;
                    font-weight: bold;
                }
                QPushButton:hover {
                    background-color: #2980b9;
                }
                QPushButton:pressed {
                    background-color: #21618c;
                }
                QPushButton:disabled {
                    background-color: #555;
                    color: #999;
                }
            """,

            "input_field": """
                QLineEdit, QTextEdit, QPlainTextEdit, QSpinBox {
                    border: 2px solid #444;
                    border-radius: 8px;
                    padding: 10px 15px;
                    font-size: 14px;
                    background-color: #2a2a2a;
                    color: #ecf0f1;
                }
                QLineEdit:focus, QTextEdit:focus, QPlainTextEdit:focus, QSpinBox:focus {
                    border-color: #3498db;
                }
            """,

            "group_box": """
                QGroupBox {
                    font-size: 14px;
                    font-weight: bold;
                    color: #ecf0f1;
                    border: 2px solid #444;
                    border-radius: 12px;
                    margin-top: 15px;
                    padding-top: 15px;
                    background-color: #2a2a2a;
                }
                QGroupBox::title {
                    subcontrol-origin: margin;
                    left: 20px;
                    padding: 0 10px 0 10px;
                    color: #ecf0f1;
                }
            """,

            "sidebar": """
                QWidget#sidebar {
                    background-color: #0f0f0f;
                    border-right: 2px solid #222;
                }
                QPushButton#navButton {
                    text-align: left;
                    padding: 15px 20px;
                    border: none;
                    border-radius: 8px;
                    background-color: transparent;
                    color: #bbb;
                    font-size: 14px;
                    margin: 2px 10px;
                }
                QPushButton#navButton:hover {
                    background-color: #333;
                    color: white;
                }
                QPushButton#navButton#active {
                    background-color: #3498db;
                    color: white;
                }
            """,
        }

    def get_blue_theme(self) -> Dict[str, str]:
        """蓝色主题"""
        return {
            # 全局样式
            "global": """
                QMainWindow {
                    background-color: #f0f8ff;
                    color: #2c3e50;
                }
                QWidget {
                    background-color: transparent;
                    color: #2c3e50;
                }
            """,

            "primary_button": """
                QPushButton {
                    background-color: #2980b9;
                    color: white;
                    border: none;
                    padding: 10px 20px;
                    border-radius: 8px;
                    font-size: 14px;
                    font-weight: bold;
                }
                QPushButton:hover {
                    background-color: #1f618d;
                }
                QPushButton:pressed {
                    background-color: #154360;
                }
            """,

            "group_box": """
                QGroupBox {
                    font-size: 14px;
                    font-weight: bold;
                    color: #1f618d;
                    border: 2px solid #aed6f1;
                    border-radius: 12px;
                    margin-top: 15px;
                    padding-top: 15px;
                    background-color: white;
                }
                QGroupBox::title {
                    subcontrol-origin: margin;
                    left: 20px;
                    padding: 0 10px 0 10px;
                    color: #1f618d;
                }
            """,

            "sidebar": """
                QWidget#sidebar {
                    background-color: #1f618d;
                    border-right: 2px solid #154360;
                }
                QPushButton#navButton {
                    text-align: left;
                    padding: 15px 20px;
                    border: none;
                    border-radius: 8px;
                    background-color: transparent;
                    color: #d6eaf8;
                    font-size: 14px;
                    margin: 2px 10px;
                }
                QPushButton#navButton:hover {
                    background-color: #154360;
                    color: white;
                }
                QPushButton#navButton#active {
                    background-color: #5dade2;
                    color: white;
                }
            """,
        }

    def get_complete_stylesheet(self, theme_name: str = None) -> str:
        """获取完整的样式表"""
        theme = self.get_theme(theme_name)

        # 合并所有样式
        stylesheet_parts = []

        # 按照优先级顺序添加样式
        style_order = [
            "global",
            "sidebar",
            "group_box",
            "input_field",
            "combo_box",
            "checkbox",
            "primary_button",
            "secondary_button",
            "success_button",
            "warning_button",
            "danger_button",
            "table",
            "progress_bar",
            "tab_widget",
            "status_bar",
            "tooltip",
        ]

        for style_name in style_order:
            if style_name in theme:
                stylesheet_parts.append(theme[style_name])

        return "\n\n".join(stylesheet_parts)


# 全局主题管理器实例
theme_manager = ThemeManager()


def apply_theme(widget, theme_name: str = None):
    """为控件应用主题"""
    widget.setStyleSheet(theme_manager.get_complete_stylesheet(theme_name))


def set_current_theme(theme_name: str):
    """设置当前主题"""
    theme_manager.set_theme(theme_name)


def get_current_theme() -> str:
    """获取当前主题名称"""
    return theme_manager.current_theme