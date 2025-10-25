from __future__ import annotations

import asyncio
from functools import partial
from typing import Any, Dict, List

from PySide6.QtCore import QObject, QThread, Qt, Signal, Slot, QMetaObject, QTimer
from PySide6.QtGui import QCloseEvent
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
    QToolBox,
    QVBoxLayout,
    QWidget,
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


CONFIG_LABELS = {
    "Update": "自动检查更新",
    "Record": "作品下载记录",
    "Logger": "运行日志记录",
}


class NotificationBanner(QFrame):
    def __init__(self, parent: QWidget):
        super().__init__(parent)
        self.setAttribute(Qt.WA_StyledBackground, True)
        self.setWindowFlags(Qt.FramelessWindowHint | Qt.ToolTip)
        self.setVisible(False)
        self.label = QLabel(self)
        self.label.setAlignment(Qt.AlignLeft | Qt.AlignVCenter)
        layout = QHBoxLayout(self)
        layout.setContentsMargins(16, 10, 16, 10)
        layout.addWidget(self.label)
        self.timer = QTimer(self)
        self.timer.setSingleShot(True)
        self.timer.timeout.connect(self.hide)
        self._error_style = (
            "background-color: #f44336; color: white; border-radius: 8px;"
            "font-weight: 500;")
        self._info_style = (
            "background-color: #5c6bc0; color: white; border-radius: 8px;"
            "font-weight: 500;")

    def show_message(self, text: str, error: bool = False, duration: int = 3000):
        if not text:
            return
        self.label.setText(text)
        self.setStyleSheet(self._error_style if error else self._info_style)
        self.adjustSize()
        self._reposition()
        self.show()
        self.raise_()
        self.timer.start(duration)

    def _reposition(self):
        parent = self.parent()
        if not parent:
            return
        margin = 24
        x = parent.width() - self.width() - margin
        y = margin
        self.move(max(margin, x), y)


class PlatformDownloadView(QWidget):
    linksRequested = Signal(str)
    accountRequested = Signal(dict)
    configRequested = Signal(bool)

    def __init__(self, title: str, is_tiktok: bool, parent: QWidget | None = None) -> None:
        super().__init__(parent)
        self.is_tiktok = is_tiktok
        self._title = title

        self.setObjectName("platformView")
        layout = QVBoxLayout(self)
        layout.setContentsMargins(0, 0, 0, 0)
        layout.setSpacing(12)

        self.toolbox = QToolBox(self)
        self.toolbox.setObjectName("inputToolbox")
        layout.addWidget(self.toolbox, 1)

        # 链接下载页面
        link_page = QWidget(self)
        link_layout = QVBoxLayout(link_page)
        link_layout.setContentsMargins(12, 12, 12, 12)
        link_layout.setSpacing(10)
        self.links_editor = QPlainTextEdit(link_page)
        self.links_editor.setPlaceholderText("每行填写一个作品链接，可混合多个链接。")
        self.links_editor.setMinimumHeight(120)
        link_layout.addWidget(self.links_editor)
        self.btn_download_links = QPushButton(f"下载{title}链接作品", link_page)
        self.btn_download_links.setProperty("class", "primaryButton")
        self.btn_download_links.setSizePolicy(QSizePolicy.Fixed, QSizePolicy.Fixed)
        link_layout.addWidget(self.btn_download_links, alignment=Qt.AlignRight)
        link_layout.addStretch(1)
        self.toolbox.addItem(link_page, "批量下载作品链接")

        # 账号下载页面
        account_page = QWidget(self)
        account_layout = QVBoxLayout(account_page)
        account_layout.setContentsMargins(12, 12, 12, 12)
        account_layout.setSpacing(10)

        form = QFormLayout()
        form.setFieldGrowthPolicy(QFormLayout.ExpandingFieldsGrow)
        self.account_urls = QPlainTextEdit(account_page)
        self.account_urls.setPlaceholderText("每行填写一个账号主页链接，可批量处理。")
        self.account_urls.setMinimumHeight(90)
        form.addRow("账号链接：", self.account_urls)

        self.account_mark = QLineEdit(account_page)
        self.account_mark.setPlaceholderText("可选：用于文件命名的账号标识。")
        form.addRow("账号标识：", self.account_mark)

        self.account_tab = QComboBox(account_page)
        self.account_tab.addItem("发布作品", "post")
        self.account_tab.addItem("喜欢作品", "favorite")
        form.addRow("采集类型：", self.account_tab)

        self.account_earliest = QLineEdit(account_page)
        self.account_earliest.setPlaceholderText("可选：最早发布日期，格式 YYYY/MM/DD")
        form.addRow("最早日期：", self.account_earliest)

        self.account_latest = QLineEdit(account_page)
        self.account_latest.setPlaceholderText("可选：最晚发布日期，格式 YYYY/MM/DD")
        form.addRow("最晚日期：", self.account_latest)

        self.account_pages = QLineEdit(account_page)
        self.account_pages.setPlaceholderText("可选：最大翻页次数，整数")
        form.addRow("限制页数：", self.account_pages)

        account_layout.addLayout(form)
        self.btn_download_account = QPushButton(
            f"下载{title}账号作品",
            account_page,
        )
        self.btn_download_account.setProperty("class", "primaryButton")
        self.btn_download_account.setSizePolicy(QSizePolicy.Fixed, QSizePolicy.Fixed)
        buttons_row = QHBoxLayout()
        buttons_row.addStretch(1)
        buttons_row.addWidget(self.btn_download_account)
        self.btn_download_config_accounts = QPushButton(
            f"下载配置中的{title}账号作品",
            account_page,
        )
        self.btn_download_config_accounts.setSizePolicy(QSizePolicy.Fixed, QSizePolicy.Fixed)
        buttons_row.addWidget(self.btn_download_config_accounts)
        account_layout.addLayout(buttons_row)
        account_layout.addStretch(1)
        self.toolbox.addItem(account_page, "批量下载账号作品")

        layout.addStretch(1)

        self.btn_download_links.clicked.connect(self._emit_links)
        self.btn_download_account.clicked.connect(self._emit_account)
        self.btn_download_config_accounts.clicked.connect(self._emit_config)

    def _emit_links(self) -> None:
        self.linksRequested.emit(self.links_editor.toPlainText())

    def _emit_account(self) -> None:
        payload = {
            "tiktok": self.is_tiktok,
            "urls": self.account_urls.toPlainText(),
            "mark": self.account_mark.text().strip(),
            "tab": self.account_tab.currentData(),
            "earliest": self.account_earliest.text().strip(),
            "latest": self.account_latest.text().strip(),
            "pages": self.account_pages.text().strip(),
        }
        self.accountRequested.emit(payload)

    def _emit_config(self) -> None:
        self.configRequested.emit(self.is_tiktok)

    def set_interactive(self, enabled: bool) -> None:
        for widget in (
                self.links_editor,
                self.btn_download_links,
                self.account_urls,
                self.account_mark,
                self.account_tab,
                self.account_earliest,
                self.account_latest,
                self.account_pages,
                self.btn_download_account,
                self.btn_download_config_accounts,
        ):
            widget.setEnabled(enabled)

    def buttons(self) -> list[QPushButton]:
        return [self.btn_download_links, self.btn_download_account, self.btn_download_config_accounts]

    def clear_inputs(self) -> None:
        self.links_editor.clear()
        self.account_urls.clear()
        self.account_mark.clear()
        self.account_earliest.clear()
        self.account_latest.clear()
        self.account_pages.clear()

class DownloaderWorker(QObject):
    initialized = Signal(bool, str, dict)
    message = Signal(str)
    error = Signal(str)
    configChanged = Signal(dict)
    busyChanged = Signal(bool)
    progressEvent = Signal(str, dict)

    def __init__(self) -> None:
        super().__init__()
        self.downloader: TikTokDownloader | None = None

    @Slot()
    def initialize(self) -> None:
        self.busyChanged.emit(True)
        try:
            self._execute_coro(self._initialize())
            config = dict(self.downloader.config) if self.downloader else {}
            if self.downloader:
                config["mutate_md5"] = self.downloader.parameter.mutate_md5
            self.initialized.emit(True, "", config)
            self.message.emit("初始化完成，已加载配置文件。")
        except Exception as exc:  # pragma: no cover - GUI surface
            self.initialized.emit(False, str(exc), {})
        finally:
            self.busyChanged.emit(False)

    async def _initialize(self) -> None:
        self.downloader = TikTokDownloader()
        await self.downloader.__aenter__()
        self.downloader.check_config()
        await self.downloader.check_settings(False)

    def _build_runner(self) -> TikTok:
        downloader = self._ensure_ready()
        runner = TikTok(downloader.parameter, downloader.database)
        runner.downloader.set_progress_callback(self._progress_callback)
        return runner

    def _progress_callback(self, event: str, **info) -> None:
        self.progressEvent.emit(event, info)

    def _ensure_ready(self) -> TikTokDownloader:
        if not self.downloader:
            raise RuntimeError("TikTokDownloader 尚未初始化完成。")
        return self.downloader

    @staticmethod
    def _execute_coro(coro):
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
    def shutdown(self) -> None:
        if not self.downloader:
            return
        self.busyChanged.emit(True)
        try:
            self._execute_coro(self._shutdown())
            self.downloader = None
        finally:
            self.busyChanged.emit(False)

    async def _shutdown(self) -> None:
        if not self.downloader:
            return
        await self.downloader.__aexit__(None, None, None)

    def _run_sync(self, func, success_msg: str | None = None) -> Any:
        self._ensure_ready()
        self.busyChanged.emit(True)
        try:
            result = func()
            if success_msg:
                self.message.emit(success_msg)
            return result
        except Exception as exc:  # pragma: no cover - GUI surface
            self.error.emit(str(exc))
        finally:
            self.busyChanged.emit(False)

    def _run_coro(self, coro, success_msg: str | None = None, post_action=None) -> Any:
        self._ensure_ready()
        self.busyChanged.emit(True)
        try:
            result = self._execute_coro(coro)
            if success_msg:
                self.message.emit(success_msg)
            if post_action:
                post_action(result)
            return result
        except Exception as exc:  # pragma: no cover - GUI surface
            self.error.emit(str(exc))
        finally:
            self.busyChanged.emit(False)
            self.progressEvent.emit("operation_complete", {})

    @Slot()
    def check_update(self) -> None:
        downloader = self._ensure_ready()

        def task() -> str:
            if not downloader.config.get("Update", 0):
                return "自动检查更新已禁用，可在界面中启用后再尝试。"
            try:
                response = get(RELEASES, timeout=5, follow_redirects=True)
                version_text = str(response.url).split("/")[-1]
                parts = version_text.split(".", 1)
                if len(parts) != 2:
                    return f"无法解析最新版本号：{version_text}"
                latest_major, latest_minor = map(int, parts)
                if latest_major > VERSION_MAJOR or latest_minor > VERSION_MINOR:
                    return f"检测到新版本 {latest_major}.{latest_minor}，前往 {RELEASES} 查看。"
                if latest_minor == VERSION_MINOR and VERSION_BETA:
                    return "当前为开发版，可更新至正式版。"
                if VERSION_BETA:
                    return "当前已是最新开发版。"
                return "当前已是最新正式版。"
            except RequestError as exc:
                return f"检测新版本失败：{exc}"

        result = self._run_sync(task)
        if result:
            self.message.emit(result)

    @Slot(str, bool)
    def set_config(self, key: str, enabled: bool) -> None:
        downloader = self._ensure_ready()
        desired = 1 if enabled else 0
        if downloader.config.get(key) == desired:
            return

        async def task():
            await downloader.change_config(key)
            return dict(downloader.config)

        label = CONFIG_LABELS.get(key, key)
        self._run_coro(
            task(),
            f"{label}已{'启用' if enabled else '禁用'}。",
            post_action=lambda cfg: self.configChanged.emit(
                dict(cfg, mutate_md5=self.downloader.parameter.mutate_md5)
            ),
        )

    @Slot(bool)
    def set_mutate_md5(self, enabled: bool) -> None:
        downloader = self._ensure_ready()
        if downloader.parameter.mutate_md5 == enabled:
            return

        async def task():
            data = downloader.settings.read()
            data["mutate_md5"] = enabled
            downloader.settings.update(data)
            await downloader.check_settings()
            return enabled

        def after(_):
            cfg = dict(downloader.config)
            cfg["mutate_md5"] = downloader.parameter.mutate_md5
            self.configChanged.emit(cfg)

        self._run_coro(
            task(),
            "已{}图集 MD5 修改功能。".format("启用" if enabled else "关闭"),
            post_action=after,
        )

    @Slot(str, bool)
    def set_cookie(self, cookie: str, is_tiktok: bool) -> None:
        downloader = self._ensure_ready()
        platform_key = downloader.PLATFORM[1 if is_tiktok else 0]

        async def task():
            downloader.cookie.extract(cookie, key=platform_key)
            await downloader.check_settings()

        name = "TikTok" if is_tiktok else "抖音"
        self._run_coro(task(), f"{name} Cookie 写入成功，参数已刷新。")

    @Slot(str)
    def delete_record(self, work_id: str) -> None:
        downloader = self._ensure_ready()
        if not work_id.strip():
            self.error.emit("请输入有效的作品 ID。")
            return

        def task() -> None:
            downloader.recorder.delete_ids(work_id.strip())

        self._run_sync(task, "指定作品 ID 已从下载记录中移除。")

    @Slot()
    def clear_cache(self) -> None:

        def task() -> None:
            downloader = self._ensure_ready()
            downloader.delete_cache()

        self._run_sync(task, "缓存目录已清理。")

    @Slot()
    def reload_parameters(self) -> None:
        downloader = self._ensure_ready()
        async def task():
            await downloader.check_settings()
        def after(_):
            self.configChanged.emit(
                dict(downloader.config, mutate_md5=downloader.parameter.mutate_md5)
            )

        self._run_coro(task(), "已重新加载配置文件 settings.json 。", post_action=after)

    @Slot(str, bool)
    def download_links(self, text: str, is_tiktok: bool) -> None:
        content = text.strip()
        if not content:
            self.error.emit("请粘贴至少一个作品链接。")
            return

        self.progressEvent.emit("operation_start", {"platform": "tiktok" if is_tiktok else "douyin", "mode": "links"})
        self._run_coro(
            self._download_links(content, is_tiktok),
            f"{'TikTok' if is_tiktok else '抖音'} 链接作品下载完成。",
        )

    async def _download_links(self, text: str, is_tiktok: bool) -> None:
        runner = self._build_runner()
        extractor = runner.links_tiktok if is_tiktok else runner.links
        try:
            ids = await extractor.run(text)
            if not ids:
                raise ValueError("未能从链接中提取作品 ID，请检查链接是否正确。")
            root, params, logger_factory = runner.record.run(runner.parameter)
            async with logger_factory(
                    root,
                    console=runner.console,
                    **params) as record:
                await runner.input_links_acquisition(is_tiktok, ids, record)
        finally:
            runner.downloader.clear_progress_callback()

    @Slot(dict)
    def download_account(self, payload: dict) -> None:
        try:
            urls = payload.get("urls", "").strip()
            if not urls:
                raise ValueError("请填写至少一个账号链接。")
        except AttributeError:
            self.error.emit("账号链接参数无效。")
            return

        self.progressEvent.emit(
            "operation_start",
            {
                "platform": "tiktok" if payload.get("tiktok") else "douyin",
                "mode": "account",
                "total_urls": len([u for u in payload.get("urls", "").splitlines() if u.strip()]),
            },
        )
        self._run_coro(
            self._download_account(payload),
            f"{'TikTok' if payload.get('tiktok') else '抖音'} 账号作品下载完成。",
        )

    async def _download_account(self, payload: dict) -> None:
        runner = self._build_runner()
        is_tiktok = bool(payload.get("tiktok"))
        urls = [line.strip() for line in payload.get("urls", "").splitlines() if line.strip()]
        extractor = runner.links_tiktok if is_tiktok else runner.links
        sec_user_ids: List[str] = []
        for url in urls:
            ids = await extractor.run(url, "user")
            if ids:
                sec_user_ids.extend(ids)
        if not sec_user_ids:
            raise ValueError("未能提取到有效的账号 sec_user_id，请检查链接。")
        mark = payload.get("mark", "")
        tab = payload.get("tab") or "post"
        earliest = payload.get("earliest") or ""
        latest = payload.get("latest") or ""
        pages_raw = payload.get("pages")
        pages = None
        if isinstance(pages_raw, str) and pages_raw.strip():
            try:
                pages = int(pages_raw.strip())
            except ValueError:
                raise ValueError("页数应当为整数。") from None
        elif isinstance(pages_raw, int):
            pages = pages_raw

        root, params, logger_factory = runner.record.run(runner.parameter)
        try:
            for index, sec in enumerate(sec_user_ids, start=1):
                await runner.deal_account_detail(
                    index,
                    root=root,
                    params=params,
                    logger=logger_factory,
                    sec_user_id=sec,
                    mark=mark,
                    tab=tab,
                    earliest=earliest,
                    latest=latest,
                    pages=pages,
                    tiktok=is_tiktok,
                )
        finally:
            runner.downloader.clear_progress_callback()

    @Slot(bool)
    def download_config_accounts(self, is_tiktok: bool) -> None:
        downloader = self._ensure_ready()
        configured_accounts = (
            downloader.parameter.accounts_urls_tiktok
            if is_tiktok
            else downloader.parameter.accounts_urls
        )
        active_accounts = [
            acc for acc in configured_accounts if getattr(acc, "enable", True)
        ]
        if not active_accounts:
            platform = "TikTok" if is_tiktok else "抖音"
            self.message.emit(f"{platform} 配置中未找到可用的账号链接。")
            return

        platform_key = "tiktok" if is_tiktok else "douyin"
        self.progressEvent.emit(
            "operation_start",
            {
                "platform": platform_key,
                "mode": "account_config",
                "total_urls": len(active_accounts),
            },
        )

        async def task():
            runner = self._build_runner()
            try:
                root, params, logger_factory = runner.record.run(runner.parameter)
                if is_tiktok:
                    await runner.account_detail_batch_tiktok(root, params, logger_factory)
                else:
                    await runner.account_detail_batch(root, params, logger_factory)
            finally:
                runner.downloader.clear_progress_callback()

        self._run_coro(
            task(),
            f"配置中的{'TikTok' if is_tiktok else '抖音'}账号作品下载完成。",
        )


class MainWindow(QMainWindow):
    requestCheckUpdate = Signal()
    requestSetConfig = Signal(str, bool)
    requestSetCookie = Signal(str, bool)
    requestDeleteRecord = Signal(str)
    requestClearCache = Signal()
    requestReloadParameters = Signal()
    requestDownloadLinks = Signal(str, bool)
    requestDownloadAccount = Signal(dict)
    requestSetMutateMd5 = Signal(bool)
    requestDownloadConfiguredAccounts = Signal(bool)

    def __init__(self) -> None:
        super().__init__()
        self.worker = DownloaderWorker()
        self.thread = QThread(self)
        self.worker.moveToThread(self.thread)

        self.current_config: Dict[str, int] = {}
        self._has_initialized = False
        self._progress_total = 0
        self._progress_completed = 0
        self._operation_active = False
        self._last_progress_message = ""
        self._current_item_text = ""

        self._build_ui()
        self.banner = NotificationBanner(self)
        self._wire_worker()

        self.thread.start()

    def _build_ui(self) -> None:
        self.setWindowTitle(f"{PROJECT_NAME} - 图形界面")
        self.resize(1024, 600)

        self.setStyleSheet(
            """
            #overviewCard {
                background: #ffffff;
                border: 1px solid #dfe3fb;
                border-radius: 16px;
            }
            #sidebar {
                background: #ffffff;
                border: 1px solid #dfe3fb;
                border-radius: 16px;
            }
            #messageLog {
                background: #f8f9ff;
                border: 1px solid #e5e9ff;
                border-radius: 10px;
                padding: 8px;
                font-family: "Menlo", "SFMono-Regular", Consolas, monospace;
                font-size: 12px;
            }
            #messageBar {
                background: #f0f2ff;
                border: 1px solid #d9ddf7;
                border-radius: 12px;
                padding: 10px 14px;
                color: #4750b3;
            }
            QLabel#statusLabel {
                font-size: 16px;
                font-weight: 600;
                color: #333a73;
            }
            QLabel#currentItemDisplay,
            QLabel#progressOverviewDisplay {
                color: #5057a6;
                font-weight: 500;
            }
            QGroupBox#switchGroup,
            QGroupBox#actionGroup {
                border: 1px solid #e6e9f8;
                border-radius: 14px;
                margin-top: 0;
                padding: 14px 16px 12px 16px;
                background: #fbfbff;
            }
            QGroupBox#switchGroup::title,
            QGroupBox#actionGroup::title {
                subcontrol-origin: margin;
                left: 18px;
                padding: 0 6px;
                font-weight: 600;
                color: #4b53b8;
            }
            QPushButton[class~="primaryButton"] {
                background: #5c6bc0;
                color: #ffffff;
                border: none;
                border-radius: 8px;
                padding: 10px 18px;
                font-weight: 600;
            }
            QPushButton[class~="primaryButton"]:hover {
                background: #6c7bd6;
            }
            QPushButton[class~="primaryButton"]:disabled {
                background: #c5cae9;
                color: #f5f6ff;
            }
            QPushButton {
                border: 1px solid #dfe2f7;
                border-radius: 8px;
                padding: 9px 16px;
                background: #f7f8ff;
                font-weight: 500;
                color: #404679;
            }
            QPushButton:hover {
                background: #eef1ff;
            }
            QPushButton:disabled {
                color: #9aa0c9;
                background: #f2f3fb;
                border-color: #e4e6f5;
            }
            #platformTabs::pane {
                border: 1px solid #dee3fb;
                border-radius: 14px;
                background: #ffffff;
            }
            QTabBar::tab {
                padding: 10px 20px;
                margin: 0 4px;
                border-radius: 10px 10px 0 0;
                background: #eaeefe;
                color: #4a529b;
                min-width: 120px;
            }
            QTabBar::tab:selected {
                background: #5c6bc0;
                color: #ffffff;
            }
            QToolBox::tab {
                background: #eef1ff;
                border: 1px solid #d5dcff;
                border-radius: 8px;
                margin-top: 6px;
                padding: 8px 12px;
                color: #434dbd;
                font-weight: 600;
            }
            QToolBox::tab:selected {
                background: #5c6bc0;
                color: #ffffff;
            }
            QPlainTextEdit,
            QLineEdit,
            QComboBox {
                border: 1px solid #dee3fb;
                border-radius: 8px;
                padding: 8px;
                background: #ffffff;
            }
            QPlainTextEdit:focus,
            QLineEdit:focus,
            QComboBox:focus {
                border-color: #5c6bc0;
            }
            """
        )

        central = QWidget(self)
        main_layout = QVBoxLayout(central)
        main_layout.setContentsMargins(20, 20, 20, 16)
        main_layout.setSpacing(18)

        # 任务概览
        self.overview_card = QFrame(self)
        self.overview_card.setObjectName("overviewCard")
        overview_layout = QVBoxLayout(self.overview_card)
        overview_layout.setContentsMargins(18, 18, 18, 18)
        overview_layout.setSpacing(12)

        self.status_label = QLabel("正在初始化...", self.overview_card)
        self.status_label.setObjectName("statusLabel")
        self.status_label.setAlignment(Qt.AlignLeft | Qt.AlignVCenter)
        overview_layout.addWidget(self.status_label)

        info_row = QHBoxLayout()
        info_row.setSpacing(12)
        self.current_item_display = QLabel("当前：待命", self.overview_card)
        self.current_item_display.setObjectName("currentItemDisplay")
        self.current_item_display.setAlignment(Qt.AlignLeft | Qt.AlignVCenter)
        info_row.addWidget(self.current_item_display, 1)

        self.progress_overview_display = QLabel("总进度：准备中", self.overview_card)
        self.progress_overview_display.setObjectName("progressOverviewDisplay")
        self.progress_overview_display.setAlignment(Qt.AlignRight | Qt.AlignVCenter)
        info_row.addWidget(self.progress_overview_display)

        overview_layout.addLayout(info_row)

        self.progress_bar = QProgressBar(self.overview_card)
        self.progress_bar.setMinimum(0)
        self.progress_bar.setMaximum(0)
        self.progress_bar.setVisible(False)
        overview_layout.addWidget(self.progress_bar)

        self.message_log = QPlainTextEdit(self.overview_card)
        self.message_log.setObjectName("messageLog")
        self.message_log.setReadOnly(True)
        self.message_log.setMaximumBlockCount(200)
        self.message_log.setPlaceholderText("运行消息将显示在此处。")
        self.message_log.setMinimumHeight(120)
        overview_layout.addWidget(self.message_log)

        main_layout.addWidget(self.overview_card)

        content_layout = QHBoxLayout()
        content_layout.setSpacing(18)
        main_layout.addLayout(content_layout, 1)

        # 侧边配置
        self.sidebar = QFrame(self)
        self.sidebar.setObjectName("sidebar")
        sidebar_layout = QVBoxLayout(self.sidebar)
        sidebar_layout.setContentsMargins(16, 16, 16, 16)
        sidebar_layout.setSpacing(16)

        self.switch_group = QGroupBox("功能开关", self.sidebar)
        self.switch_group.setObjectName("switchGroup")
        switch_layout = QFormLayout()
        switch_layout.setContentsMargins(0, 0, 0, 0)
        switch_layout.setSpacing(12)
        self.switch_group.setLayout(switch_layout)

        # 功能开关
        self.checkbox_update = QCheckBox(CONFIG_LABELS["Update"], self)
        self.checkbox_record = QCheckBox(CONFIG_LABELS["Record"], self)
        self.checkbox_logger = QCheckBox(CONFIG_LABELS["Logger"], self)
        self.checkbox_mutate_md5 = QCheckBox("图集下载后修改 MD5", self)

        for checkbox, key in [
            (self.checkbox_update, "Update"),
            (self.checkbox_record, "Record"),
            (self.checkbox_logger, "Logger"),
        ]:
            switch_layout.addRow(checkbox)
            checkbox.setEnabled(False)
            checkbox.stateChanged.connect(
                partial(self._handle_config_change, key)
            )

        switch_layout.addRow(self.checkbox_mutate_md5)
        self.checkbox_mutate_md5.setEnabled(False)
        self.checkbox_mutate_md5.stateChanged.connect(self._handle_mutate_md5_change)

        # 操作按钮
        self.action_group = QGroupBox("常用操作", self.sidebar)
        self.action_group.setObjectName("actionGroup")
        action_layout = QVBoxLayout()
        action_layout.setContentsMargins(0, 0, 0, 0)
        action_layout.setSpacing(10)
        self.action_group.setLayout(action_layout)

        self.btn_check_update = QPushButton("手动检查更新", self)
        self.btn_reload_params = QPushButton("重新加载配置", self)
        self.btn_clear_cache = QPushButton("清理缓存目录", self)
        self.btn_cookie_douyin = QPushButton("写入抖音 Cookie", self)
        self.btn_cookie_tiktok = QPushButton("写入 TikTok Cookie", self)
        self.btn_delete_record = QPushButton("删除下载记录中的作品 ID", self)

        for btn in [
            self.btn_check_update,
            self.btn_reload_params,
            self.btn_clear_cache,
            self.btn_cookie_douyin,
            self.btn_cookie_tiktok,
            self.btn_delete_record,
        ]:
            btn.setEnabled(False)
            action_layout.addWidget(btn)

        sidebar_layout.addWidget(self.switch_group)
        sidebar_layout.addWidget(self.action_group)
        sidebar_layout.addStretch(1)
        content_layout.addWidget(self.sidebar, 0)

        # 平台切换标签
        self.platform_tabs = QTabWidget(self)
        self.platform_tabs.setObjectName("platformTabs")
        self.platform_tabs.setDocumentMode(True)
        content_layout.addWidget(self.platform_tabs, 1)

        self.douyin_view = PlatformDownloadView("抖音", False, self.platform_tabs)
        self.tiktok_view = PlatformDownloadView("TikTok", True, self.platform_tabs)
        self.platform_tabs.addTab(self.douyin_view, "抖音下载")
        self.platform_tabs.addTab(self.tiktok_view, "TikTok 下载")

        main_layout.addSpacing(6)

        self.message_bar = QLabel("正在初始化界面...", self)
        self.message_bar.setObjectName("messageBar")
        self.message_bar.setAlignment(Qt.AlignLeft | Qt.AlignVCenter)
        main_layout.addWidget(self.message_bar)

        self.setCentralWidget(central)

        self.config_controls = [
            self.checkbox_update,
            self.checkbox_record,
            self.checkbox_logger,
            self.checkbox_mutate_md5,
            self.btn_check_update,
            self.btn_reload_params,
            self.btn_clear_cache,
            self.btn_cookie_douyin,
            self.btn_cookie_tiktok,
            self.btn_delete_record,
        ]
        self.download_views = [self.douyin_view, self.tiktok_view]

    def _wire_worker(self) -> None:
        self.thread.started.connect(self.worker.initialize)
        self.worker.initialized.connect(self._on_initialized)
        self.worker.message.connect(self._append_message)
        self.worker.error.connect(self._show_error)
        self.worker.configChanged.connect(self._apply_config_state)
        self.worker.busyChanged.connect(self._set_busy_state)
        self.worker.progressEvent.connect(self._handle_progress_event)

        self.requestCheckUpdate.connect(self.worker.check_update)
        self.requestSetConfig.connect(self.worker.set_config)
        self.requestSetCookie.connect(self.worker.set_cookie)
        self.requestDeleteRecord.connect(self.worker.delete_record)
        self.requestClearCache.connect(self.worker.clear_cache)
        self.requestReloadParameters.connect(self.worker.reload_parameters)
        self.requestDownloadLinks.connect(self.worker.download_links)
        self.requestDownloadAccount.connect(self.worker.download_account)
        self.requestSetMutateMd5.connect(self.worker.set_mutate_md5)
        self.requestDownloadConfiguredAccounts.connect(
            self.worker.download_config_accounts)

        self.btn_check_update.clicked.connect(self.requestCheckUpdate.emit)
        self.btn_reload_params.clicked.connect(self.requestReloadParameters.emit)
        self.btn_clear_cache.clicked.connect(self.requestClearCache.emit)
        self.btn_cookie_douyin.clicked.connect(
            partial(self._prompt_cookie_input, False)
        )
        self.btn_cookie_tiktok.clicked.connect(
            partial(self._prompt_cookie_input, True)
        )
        self.btn_delete_record.clicked.connect(self._prompt_delete_record)

        self.douyin_view.linksRequested.connect(
            lambda text: self._handle_download_links(False, text))
        self.tiktok_view.linksRequested.connect(
            lambda text: self._handle_download_links(True, text))
        self.douyin_view.accountRequested.connect(self._handle_download_account)
        self.tiktok_view.accountRequested.connect(self._handle_download_account)
        self.douyin_view.configRequested.connect(
            self.requestDownloadConfiguredAccounts.emit)
        self.tiktok_view.configRequested.connect(
            self.requestDownloadConfiguredAccounts.emit)

    def _set_controls_enabled(self, enabled: bool) -> None:
        for widget in self.config_controls:
            widget.setEnabled(enabled)
        for view in self.download_views:
            view.set_interactive(enabled)

    def _on_initialized(self, success: bool, error: str, config: dict) -> None:
        if success:
            version = f"{VERSION_MAJOR}.{VERSION_MINOR}"
            if VERSION_BETA:
                version += " (Beta)"
            self.status_label.setText(f"初始化成功，当前版本：{version}")
            self._has_initialized = True
            mutate = config.get("mutate_md5", True)
            self.current_config = {k: v for k, v in config.items() if k != "mutate_md5"}
            self._apply_config_state(dict(self.current_config, mutate_md5=mutate))
            self._set_controls_enabled(True)
            self._append_message("欢迎使用图形界面，可通过按钮执行常用操作。")
        else:
            self.status_label.setText("初始化失败，请查看错误信息。")
            self._set_controls_enabled(False)
            if error:
                self._show_error(error)

    def _apply_config_state(self, config: dict) -> None:
        config = dict(config)
        mutate = config.pop("mutate_md5", None)
        self.current_config.update(config)
        for checkbox, key in [
            (self.checkbox_update, "Update"),
            (self.checkbox_record, "Record"),
            (self.checkbox_logger, "Logger"),
        ]:
            checkbox.blockSignals(True)
            checkbox.setChecked(bool(self.current_config.get(key, 0)))
            checkbox.blockSignals(False)
        if mutate is not None:
            self.checkbox_mutate_md5.blockSignals(True)
            self.checkbox_mutate_md5.setChecked(bool(mutate))
            self.checkbox_mutate_md5.blockSignals(False)

    def _set_busy_state(self, busy: bool) -> None:
        self._set_controls_enabled(self._has_initialized and not busy)
        if busy:
            if not self._operation_active:
                self.status_label.setText("正在执行操作，请稍候...")
        elif self._has_initialized:
            if not self._operation_active:
                version = f"{VERSION_MAJOR}.{VERSION_MINOR}"
                if VERSION_BETA:
                    version += " (Beta)"
                self.status_label.setText(f"待命中 · 当前版本：{version}")
        else:
            self.status_label.setText("正在初始化...")

    def resizeEvent(self, event):  # pragma: no cover - GUI surface
        super().resizeEvent(event)
        if hasattr(self, "banner"):
            self.banner._reposition()

    def _show_banner(self, text: str, error: bool = False):
        self.banner.show_message(text, error)

    def _append_message(self, text: str) -> None:
        if not text:
            return
        self.message_log.appendPlainText(text)
        self.message_bar.setText(text)
        self._show_banner(text, error=False)

    def _show_error(self, text: str) -> None:
        if not text:
            return
        entry = f"[错误] {text}"
        self.message_log.appendPlainText(entry)
        self.message_bar.setText(entry)
        self._show_banner(text, error=True)
        QMessageBox.critical(self, "发生错误", text)

    def _handle_config_change(self, key: str, state: int) -> None:
        desired = state == Qt.Checked
        self.requestSetConfig.emit(key, desired)

    def _handle_mutate_md5_change(self, state: int) -> None:
        desired = state == Qt.Checked
        self.requestSetMutateMd5.emit(desired)

    def _prompt_cookie_input(self, is_tiktok: bool) -> None:
        title = "写入 TikTok Cookie" if is_tiktok else "写入抖音 Cookie"
        description = "请在下方粘贴完整的 Cookie 内容："
        cookie, ok = QInputDialog.getMultiLineText(self, title, description)
        if ok and cookie.strip():
            self.requestSetCookie.emit(cookie.strip(), is_tiktok)
        elif ok:
            QMessageBox.information(self, "提示", "未输入 Cookie 内容。")

    def _prompt_delete_record(self) -> None:
        work_id, ok = QInputDialog.getText(
            self,
            "删除下载记录",
            "请输入需要删除的作品 ID：",
        )
        if ok:
            self.requestDeleteRecord.emit(work_id.strip())

    def _handle_download_links(self, is_tiktok: bool, text: str) -> None:
        self.requestDownloadLinks.emit(text, is_tiktok)

    def _handle_download_account(self, payload: dict) -> None:
        self.requestDownloadAccount.emit(payload)

    def shutdown(self) -> None:
        if self.thread.isRunning():
            QMetaObject.invokeMethod(self.worker, "shutdown", Qt.QueuedConnection)
            self.thread.quit()
            self.thread.wait()

    def closeEvent(self, event: QCloseEvent) -> None:  # pragma: no cover - GUI surface
        self.shutdown()
        super().closeEvent(event)

    def _handle_progress_event(self, event: str, info: dict) -> None:
        if event == "operation_start":
            self._operation_active = True
            self._progress_total = 0
            self._progress_completed = 0
            self._last_progress_message = ""
            self._current_item_text = ""
            self.progress_bar.setVisible(True)
            self.progress_bar.setRange(0, 0)
            platform = info.get("platform", "")
            mode = info.get("mode", "")
            platform_text = "TikTok" if platform == "tiktok" else "抖音"
            mode_text = {
                "account": "账号",
                "links": "链接",
                "account_config": "账号（配置）",
            }.get(mode, "任务")
            self.status_label.setText(f"正在准备下载 {platform_text}{mode_text}...")
            self._show_banner(f"开始下载 {platform_text}{mode_text}")
            self.message_bar.setText(f"开始下载 {platform_text}{mode_text}")
            self._refresh_progress_display()
            return

        if not self._operation_active:
            return

        if event == "batch_start":
            # 重置进度显示，等待后续调度的文件数量
            self._progress_total = info.get("total_items", 0) or 0
            self._progress_completed = 0
            if self._progress_total:
                self.progress_bar.setRange(0, self._progress_total)
                self.progress_bar.setValue(0)
            else:
                self.progress_bar.setRange(0, 0)
                self.progress_bar.setValue(0)
            self._last_progress_message = ""
            total_items = info.get("total_items") or 0
            if total_items:
                self._current_item_text = f"准备下载，共 {total_items} 个作品"
            else:
                self._current_item_text = "准备下载..."
            self._refresh_progress_display()
            return

        if event == "file_scheduled":
            self._progress_total += 1
            self._refresh_progress_display()
            return

        if event == "item_start":
            index = info.get("index")
            total_items = info.get("total_items")
            desc = info.get("desc") or ""
            work_id = info.get("work_id") or ""
            self._current_item_text = self._build_item_label(index, total_items, desc, work_id)
            self._last_progress_message = ""
            self._refresh_progress_display()
            return

        if event in {"file_complete", "file_skipped", "file_failed"}:
            self._progress_completed += 1
            message = info.get("show", "")
            if event == "file_failed":
                message = f"{message} 下载失败"
                self._show_banner(message, error=True)
            elif event == "file_skipped":
                reason = info.get("reason")
                if reason == "record":
                    message = f"{message} 已在下载记录中，跳过"
                elif reason == "exists":
                    message = f"{message} 文件已存在，跳过"
                elif reason == "max_size":
                    message = f"{message} 超出大小限制，跳过"
                else:
                    message = f"{message} 已跳过"
                if reason in {"record", "exists"}:
                    self._show_banner(message)
            self._refresh_progress_display(message)
            if message:
                self.message_bar.setText(message)
            return

        if event == "file_progress":
            total = info.get("total") or 0
            downloaded = info.get("downloaded") or 0
            show = info.get("show", "")
            if total > 0:
                percent = int(downloaded * 100 / total)
                message = f"{show} {percent}%"
            else:
                message = f"{show} 正在下载..."
            self._refresh_progress_display(message)
            if message:
                self.message_bar.setText(message)
            return

        if event == "file_mutated":
            show = info.get("show", "图集")
            self._show_banner(f"{show} 已修改 MD5")
            return

        if event == "batch_finished":
            self._current_item_text = ""
            self._refresh_progress_display("批次下载完成")
            self._show_banner("批次下载完成")
            self.message_bar.setText("批次下载完成")
            return

        if event == "operation_complete":
            self._operation_active = False
            self.progress_bar.setVisible(False)
            self.progress_bar.setRange(0, 0)
            self.progress_bar.setValue(0)
            self._last_progress_message = ""
            self._current_item_text = ""
            self._progress_total = 0
            self._progress_completed = 0
            self._refresh_progress_display()
            if not self._has_initialized:
                return
            version = f"{VERSION_MAJOR}.{VERSION_MINOR}"
            if VERSION_BETA:
                version += " (Beta)"
            self.status_label.setText(f"待命中 · 当前版本：{version}")
            self._show_banner("下载任务已完成")
            self.message_bar.setText("下载任务已完成")
            return

    def _refresh_progress_display(self, message: str | None = None) -> None:
        if message is not None:
            self._last_progress_message = message
        if self._progress_total > 0:
            self.progress_bar.setRange(0, self._progress_total)
            self.progress_bar.setValue(min(self._progress_completed, self._progress_total))
            summary = f"总进度：{self._progress_completed}/{self._progress_total}"
        else:
            self.progress_bar.setRange(0, 0)
            self.progress_bar.setValue(0)
            summary = "总进度：准备中"
        self.progress_overview_display.setText(summary)

        details = [part for part in (self._current_item_text, self._last_progress_message) if part]
        if details:
            detail_text = " · ".join(details)
        else:
            detail_text = "待命"
        self.current_item_display.setText(f"当前：{detail_text}")

    @staticmethod
    def _build_item_label(index: int | None,
                          total: int | None,
                          desc: str,
                          work_id: str) -> str:
        parts: List[str] = []
        if index and total:
            parts.append(f"第 {index}/{total} 个")
        elif index:
            parts.append(f"第 {index} 个")
        elif total:
            parts.append(f"共 {total} 个")
        label = (desc or "").strip() or (work_id or "").strip()
        if label:
            if len(label) > 28:
                label = f"{label[:25]}..."
            parts.append(label)
        if not parts:
            return "正在下载"
        return f"正在下载 {' · '.join(parts)}"


def main() -> int:
    app = QApplication([])
    window = MainWindow()
    app.aboutToQuit.connect(window.shutdown)
    window.show()
    return app.exec()


if __name__ == "__main__":  # pragma: no cover - GUI entry
    raise SystemExit(main())
