import base64
import importlib.util
import io
import json
import os
import shutil
import signal
import socket
import struct
import subprocess
import sys
import tempfile
import time
import unittest
import urllib.request
from contextlib import redirect_stdout, suppress
from pathlib import Path

SCRIPT_PATH = Path(__file__).resolve().parents[1] / "scripts" / "render_shelf.py"
REPO_ROOT = Path(__file__).resolve().parents[4]
REAL_INDEX_PATH = REPO_ROOT / "wiki/software-fundamentals-reading/classified-master-reading-index.md"


def _load_module():
    spec = importlib.util.spec_from_file_location("render_shelf", SCRIPT_PATH)
    if spec is None or spec.loader is None:
        raise ImportError(f"Cannot load {SCRIPT_PATH}")
    module = importlib.util.module_from_spec(spec)
    sys.modules["render_shelf"] = module
    spec.loader.exec_module(module)
    return module


shelf = _load_module()

SAMPLE_INDEX = """# 测试索引

## 1. 系统底层、硬件与操作系统（2 条）

| 原编号 | 完整作品名称 | 辅助主题 | 技术层次 | 载体 | 出版／发布年份 | 原清单位置 |
|---|---|---|---|---|---|---|
| `#28` | *Computer Systems: A Programmer's Perspective* / 《深入理解计算机系统》 | 内存、并发 | 底层 | 纸书 | 2003 / 3版 2015（初版 2002/2003 待版权页消歧） | 老派 95 本书单 #28 |
| `N6` | *AI Systems Performance Engineering* / 《AI 系统性能工程》 | GPU 性能 | 底层 | 纸书 | 2025 | 新时代书单 2A N6 |

## 2. 软件设计、代码结构与系统架构（2 条）

| 原编号 | 完整作品名称 | 辅助主题 | 技术层次 | 载体 | 出版／发布年份 | 原清单位置 |
|---|---|---|---|---|---|---|
| `#1` | *A Philosophy of Software Design* / 《软件设计哲学》 | 模块化 | 中层 | 纸书 | 2018 / 2版 2021 | 老派 95 本书单 #1 |
| `#22` | *Architecture as Code* / 《架构即代码》 | 架构检查 | 中层 | 预览书 | Early Release（计划 2027-03，未正式出版） | 老派 95 本书单 #22 |

## 8. 思维模型、复杂系统与跨界读物（1 条）

| 原编号 | 完整作品名称 | 辅助主题 | 技术层次 | 载体 | 出版／发布年份 | 原清单位置 |
|---|---|---|---|---|---|---|
| `#36` | *Thinking in Systems* / 《系统之美》 | 系统论 | 不适用 | 纸书 | 2008 | 老派 95 本书单 #36 |
"""


def _find_chromium() -> str | None:
    configured = os.environ.get("CHROME_BIN")
    if configured:
        return shutil.which(configured)
    for name in ("google-chrome", "chromium", "chromium-browser"):
        found = shutil.which(name)
        if found:
            return found
    return None


def _free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


class _CdpClient:
    def __init__(self, ws_url: str) -> None:
        rest = ws_url.removeprefix("ws://")
        hostport, path = rest.split("/", 1)
        host, port = hostport.split(":")
        self.sock = socket.create_connection((host, int(port)), timeout=10)
        self.seq = 0
        self.exceptions: list[dict] = []
        key = base64.b64encode(os.urandom(16)).decode()
        req = (
            f"GET /{path} HTTP/1.1\r\n"
            f"Host: {hostport}\r\n"
            f"Upgrade: websocket\r\n"
            f"Connection: Upgrade\r\n"
            f"Sec-WebSocket-Key: {key}\r\n"
            f"Sec-WebSocket-Version: 13\r\n\r\n"
        )
        self.sock.sendall(req.encode())
        buf = b""
        while b"\r\n\r\n" not in buf:
            buf += self.sock.recv(4096)
        if b"101 " not in buf.splitlines()[0]:
            raise RuntimeError(f"WebSocket handshake failed: {buf!r}")

    def _send_text(self, text: str) -> None:
        data = text.encode("utf-8")
        mask = os.urandom(4)
        header = bytearray([0x81])
        n = len(data)
        if n < 126:
            header.append(0x80 | n)
        elif n < 65536:
            header.append(0x80 | 126)
            header.extend(struct.pack("!H", n))
        else:
            header.append(0x80 | 127)
            header.extend(struct.pack("!Q", n))
        header.extend(mask)
        masked = bytes(b ^ mask[i % 4] for i, b in enumerate(data))
        self.sock.sendall(bytes(header) + masked)

    def _recv_exact(self, n: int) -> bytes:
        buf = bytearray()
        while len(buf) < n:
            chunk = self.sock.recv(n - len(buf))
            if not chunk:
                raise EOFError("WebSocket closed")
            buf.extend(chunk)
        return bytes(buf)

    def _recv_text(self) -> str:
        while True:
            b1, b2 = self._recv_exact(2)
            opcode = b1 & 0x0F
            length = b2 & 0x7F
            if length == 126:
                length = struct.unpack("!H", self._recv_exact(2))[0]
            elif length == 127:
                length = struct.unpack("!Q", self._recv_exact(8))[0]
            payload = self._recv_exact(length)
            if opcode == 0x1:
                return payload.decode("utf-8")
            if opcode == 0x9:
                self.sock.sendall(b"\x8a\x80" + os.urandom(4))

    def call(self, method: str, params: dict | None = None) -> dict:
        self.seq += 1
        cid = self.seq
        self._send_text(json.dumps({"id": cid, "method": method, "params": params or {}}))
        while True:
            msg = json.loads(self._recv_text())
            if msg.get("method") == "Runtime.exceptionThrown":
                self.exceptions.append(msg.get("params", {}))
            if msg.get("id") == cid:
                if "error" in msg:
                    raise RuntimeError(f"CDP {method} failed: {msg['error']}")
                return msg.get("result", {})

    def eval_js(self, expr: str):
        res = self.call(
            "Runtime.evaluate",
            {"expression": expr, "returnByValue": True, "awaitPromise": True},
        )
        if "exceptionDetails" in res:
            raise RuntimeError(f"JS error: {res['exceptionDetails']}")
        return res["result"].get("value")

    def click(self, selector: str) -> None:
        box = self.eval_js(
            f"""(() => {{
                const el = document.querySelector({json.dumps(selector)});
                if (!el) throw new Error("Selector not found: " + {json.dumps(selector)});
                el.scrollIntoView({{ block: "center" }});
                const r = el.getBoundingClientRect();
                return {{ x: r.left + r.width / 2, y: r.top + r.height / 2 }};
            }})()"""
        )
        self.call("Input.dispatchMouseEvent", {"type": "mousePressed", "x": box["x"], "y": box["y"], "button": "left", "clickCount": 1})
        self.call("Input.dispatchMouseEvent", {"type": "mouseReleased", "x": box["x"], "y": box["y"], "button": "left", "clickCount": 1})
        time.sleep(0.05)

    def close(self) -> None:
        self.sock.close()


def _close_chromium(proc: subprocess.Popen, cdp: _CdpClient | None) -> None:
    closed = False
    try:
        if cdp is not None:
            # Chrome must close its own profile writers before the test removes the profile.
            with suppress(EOFError, OSError):
                cdp.call("Browser.close")
            with suppress(subprocess.TimeoutExpired):
                closed = proc.wait(timeout=5) == 0
    finally:
        if cdp is not None:
            cdp.close()
        if not closed:
            with suppress(ProcessLookupError):
                os.killpg(proc.pid, signal.SIGKILL)
            proc.wait(timeout=5)


class RenderShelfTests(unittest.TestCase):
    def test_real_master_index_matches_documented_counts(self) -> None:
        themes, items = shelf.parse_index(REAL_INDEX_PATH)
        self.assertEqual(len(themes), 8)
        self.assertEqual(len(items), 240)
        self.assertEqual(len({i.id for i in items}), 240)

        era_counts: dict[str, int] = {}
        layer_counts: dict[str, int] = {}
        medium_counts: dict[str, int] = {}
        for item in items:
            era_counts[item.era] = era_counts.get(item.era, 0) + 1
            layer_counts[item.layer] = layer_counts.get(item.layer, 0) + 1
            medium_counts[item.medium] = medium_counts.get(item.medium, 0) + 1

        self.assertEqual(
            era_counts,
            {
                "2014 及以前": 91,
                "2015–2022": 81,
                "2023–2026": 66,
                "未正式出版": 1,
                "年份未单列": 1,
            },
        )
        self.assertEqual(
            layer_counts,
            {
                "底层": 41,
                "底层 / 中层": 35,
                "中层": 57,
                "中层 / 上层": 25,
                "上层": 45,
                "不适用": 37,
            },
        )
        self.assertEqual(
            medium_counts,
            {
                "纸书": 191,
                "纸书 / 在线书": 8,
                "在线书": 8,
                "预览书": 1,
                "付费专栏": 4,
                "文章": 24,
                "源码与仓库": 4,
            },
        )
        self.assertEqual(sum(1 for i in items if i.year_uncertain), 14)

    def test_parse_index_fails_on_count_mismatch_or_bad_schema(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            idx = Path(tmp) / "bad_count.md"
            idx.write_text(SAMPLE_INDEX.replace("（2 条）", "（9 条）", 1), encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "declared 9 rows, parsed 2"):
                shelf.parse_index(idx)

            bad_layer = Path(tmp) / "bad_layer.md"
            bad_layer.write_text(SAMPLE_INDEX.replace("| 底层 |", "| 深层 |", 1), encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "invalid layer"):
                shelf.parse_index(bad_layer)

            bad_row = Path(tmp) / "bad_row.md"
            bad_row.write_text(SAMPLE_INDEX + "\n| broken row |\n", encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "malformed index table row"):
                shelf.parse_index(bad_row)

            dup_id = Path(tmp) / "dup_id.md"
            dup_id.write_text(SAMPLE_INDEX.replace("`N6`", "`#28`"), encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "duplicate catalog id"):
                shelf.parse_index(dup_id)

    def test_queue_set_validate_sort_and_remove(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            idx = root / "index.md"
            queue = root / "queue.md"
            idx.write_text(SAMPLE_INDEX, encoding="utf-8")

            shelf.update_queue_entry(
                item_id="#36",
                status="想读",
                mode="速览",
                note="系统思维补课",
                updated="2026-12-21",
                index_path=idx,
                queue_path=queue,
            )
            shelf.update_queue_entry(
                item_id="#28",
                status="在读",
                mode="精读",
                note="第 1 章开始",
                updated="2026-12-21",
                index_path=idx,
                queue_path=queue,
            )
            # Updating note alone preserves status and mode
            updated = shelf.update_queue_entry(
                item_id="#28",
                status=None,
                mode=None,
                note="第 2 章进行中",
                updated="2026-12-21",
                index_path=idx,
                queue_path=queue,
            )
            self.assertEqual(updated.status, "在读")
            self.assertEqual(updated.mode, "精读")
            self.assertEqual(updated.note, "第 2 章进行中")

            queue_text = queue.read_text(encoding="utf-8")
            self.assertLess(queue_text.index("`#28`"), queue_text.index("`#36`"))
            self.assertIn("《深入理解计算机系统》", queue_text)

            with self.assertRaisesRegex(ValueError, "Unknown catalog id"):
                shelf.update_queue_entry(
                    item_id="#999",
                    status="想读",
                    mode=None,
                    note=None,
                    index_path=idx,
                    queue_path=queue,
                )

            with self.assertRaisesRegex(ValueError, "without '\\|'"):
                shelf.update_queue_entry(
                    item_id="#28",
                    status="在读",
                    mode=None,
                    note="bad | pipe",
                    index_path=idx,
                    queue_path=queue,
                )

            shelf.remove_queue_entry(item_id="#36", index_path=idx, queue_path=queue)
            _, items = shelf.parse_index(idx)
            entries = shelf.parse_queue(queue, {i.id: i for i in items})
            self.assertEqual(list(entries.keys()), ["#28"])

            with self.assertRaisesRegex(ValueError, "not in"):
                shelf.remove_queue_entry(item_id="#36", index_path=idx, queue_path=queue)

    def test_parse_queue_fails_on_invalid_id_or_enum(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            idx = root / "index.md"
            queue = root / "queue.md"
            idx.write_text(SAMPLE_INDEX, encoding="utf-8")
            _, items = shelf.parse_index(idx)
            items_by_id = {i.id: i for i in items}

            queue.write_text(
                "| 原编号 | 完整作品名称 | 状态 | 读法 | 备注 | 更新日期 |\n"
                "|---|---|---|---|---|---|\n"
                "| `#28` | CSAPP | 瞎写状态 | 精读 | | 2026-12-21 |\n",
                encoding="utf-8",
            )
            with self.assertRaisesRegex(ValueError, "invalid status"):
                shelf.parse_queue(queue, items_by_id)

            queue.write_text(
                "| 原编号 | 完整作品名称 | 状态 | 读法 | 备注 | 更新日期 |\n"
                "|---|---|---|---|---|---|\n"
                "| `NOPE` | Unknown | 想读 | 精读 | | 2026-12-21 |\n",
                encoding="utf-8",
            )
            with self.assertRaisesRegex(ValueError, "unknown catalog id"):
                shelf.parse_queue(queue, items_by_id)

    def test_scan_reading_maps_links_by_catalog_id_and_title_and_merges_status(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            idx = root / "index.md"
            queue = root / "queue.md"
            reading_dir = root / "reading"
            idx.write_text(SAMPLE_INDEX, encoding="utf-8")

            book1 = reading_dir / "csapp"
            book1.mkdir(parents=True)
            (book1 / "map.md").write_text(
                "# CSAPP — Reading Map\n\n"
                "- **Catalog ID**: `#28`\n\n"
                "## Chapter Triage\n\n"
                "| # | Chapter | File | 篇幅 | 核心概念清单 | 与已熟/备查重叠处 | 档位与理由 | 状态 |\n"
                "|---|---|---|---|---|---|---|---|\n"
                "| 01 | Tour | `01.md` | 5% | cpu | 无 | **A** — core | done |\n"
                "| 02 | Bits | `02.md` | 10% | int | 无 | **A** — core | todo |\n"
                "| 03 | Extra | `03.md` | 4% | misc | 熟 | **C** — skip | skipped |\n",
                encoding="utf-8",
            )

            book2 = reading_dir / "posd"
            book2.mkdir(parents=True)
            (book2 / "map.md").write_text(
                "# A Philosophy of Software Design — Reading Map\n\n"
                "## Chapter Triage\n\n"
                "| # | Chapter | File | 篇幅 | 核心概念清单 | 与已熟/备查重叠处 | 档位与理由 | 状态 |\n"
                "|---|---|---|---|---|---|---|---|\n"
                "| 01 | Complexity | `01.md` | 8% | deep | 无 | **A** — core | done |\n",
                encoding="utf-8",
            )

            shelf.update_queue_entry(
                item_id="#1",
                status="读完",
                mode="精读",
                note="已读完",
                updated="2026-12-21",
                index_path=idx,
                queue_path=queue,
            )

            _, items = shelf.parse_index(idx)
            items_by_id = {i.id: i for i in items}
            prog = shelf.scan_reading_maps(reading_dir, items_by_id)
            self.assertEqual(prog["#28"].a_done, 1)
            self.assertEqual(prog["#28"].a_total, 2)
            self.assertEqual(prog["#28"].done, 1)
            self.assertEqual(prog["#28"].total, 3)
            self.assertEqual(prog["#1"].slug, "posd")

            records = shelf.build_shelf_records(
                items,
                shelf.parse_queue(queue, items_by_id),
                prog,
            )
            by_id = {r["id"]: r for r in records}
            self.assertEqual(by_id["#28"]["status"], "在读")
            self.assertEqual(by_id["#28"]["status_source"], "map")
            self.assertEqual(by_id["#1"]["status"], "读完")
            self.assertEqual(by_id["#1"]["status_source"], "queue")

            # Unknown explicit Catalog ID fails fast
            bad_book = reading_dir / "bad"
            bad_book.mkdir(parents=True)
            (bad_book / "map.md").write_text("# X\n- **Catalog ID**: `MISSING`\n", encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "unknown Catalog ID"):
                shelf.scan_reading_maps(reading_dir, items_by_id)

    def test_render_html_and_cli_query_escape_script_close(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            idx = root / "index.md"
            queue = root / "queue.md"
            out_html = root / "out" / "shelf.html"
            idx.write_text(SAMPLE_INDEX, encoding="utf-8")

            shelf.update_queue_entry(
                item_id="N6",
                status="想读",
                mode="精读",
                note="test </script><img src=x>",
                updated="2026-12-21",
                index_path=idx,
                queue_path=queue,
            )

            buf = io.StringIO()
            with redirect_stdout(buf):
                rc = shelf.main(
                    [
                        "render",
                        "--index",
                        str(idx),
                        "--queue",
                        str(queue),
                        "--reading-dir",
                        str(root / "no-reading"),
                        "--out",
                        str(out_html),
                    ]
                )
            self.assertEqual(rc, 0)
            summary = json.loads(buf.getvalue())
            self.assertEqual(summary["total"], 5)
            self.assertEqual(summary["queued"], 1)

            html_text = out_html.read_text(encoding="utf-8")
            self.assertNotIn("test </script>", html_text)
            self.assertIn(r"test <\/script>", html_text)

            qbuf = io.StringIO()
            with redirect_stdout(qbuf):
                rc = shelf.main(
                    [
                        "query",
                        "--index",
                        str(idx),
                        "--queue",
                        str(queue),
                        "--reading-dir",
                        str(root / "no-reading"),
                        "--status",
                        "想读",
                        "--json",
                    ]
                )
            self.assertEqual(rc, 0)
            matched = json.loads(qbuf.getvalue())
            self.assertEqual([m["id"] for m in matched], ["N6"])

            # Bad CLI id returns exit code 2
            rc_bad = shelf.main(
                [
                    "set",
                    "BAD-ID",
                    "--status",
                    "想读",
                    "--index",
                    str(idx),
                    "--queue",
                    str(queue),
                ]
            )
            self.assertEqual(rc_bad, 2)


    def test_tag_membership_filtering_includes_cross_layer_and_dual_medium_items(self) -> None:
        buf_layer = io.StringIO()
        with redirect_stdout(buf_layer):
            rc = shelf.main(
                [
                    "query",
                    "--index",
                    str(REAL_INDEX_PATH),
                    "--queue",
                    str(REPO_ROOT / "reading/__nonexistent_queue__.md"),
                    "--reading-dir",
                    str(REPO_ROOT / "reading/__nonexistent_dir__"),
                    "--layer",
                    "底层",
                    "--json",
                ]
            )
        self.assertEqual(rc, 0)
        layer_ids = {item["id"] for item in json.loads(buf_layer.getvalue())}
        self.assertEqual(len(layer_ids), 76)  # 41 底层 + 35 底层 / 中层
        self.assertIn("#5", layer_ids)
        self.assertIn("#28", layer_ids)
        self.assertIn("W2", layer_ids)

        buf_medium = io.StringIO()
        with redirect_stdout(buf_medium):
            rc = shelf.main(
                [
                    "query",
                    "--index",
                    str(REAL_INDEX_PATH),
                    "--queue",
                    str(REPO_ROOT / "reading/__nonexistent_queue__.md"),
                    "--reading-dir",
                    str(REPO_ROOT / "reading/__nonexistent_dir__"),
                    "--medium",
                    "纸书",
                    "--json",
                ]
            )
        self.assertEqual(rc, 0)
        paper_ids = {item["id"] for item in json.loads(buf_medium.getvalue())}
        self.assertEqual(len(paper_ids), 199)  # 191 纸书 + 8 纸书 / 在线书
        self.assertIn("#32", paper_ids)
        self.assertIn("W2", paper_ids)

        buf_online = io.StringIO()
        with redirect_stdout(buf_online):
            rc = shelf.main(
                [
                    "query",
                    "--index",
                    str(REAL_INDEX_PATH),
                    "--queue",
                    str(REPO_ROOT / "reading/__nonexistent_queue__.md"),
                    "--reading-dir",
                    str(REPO_ROOT / "reading/__nonexistent_dir__"),
                    "--medium",
                    "在线书",
                    "--json",
                ]
            )
        self.assertEqual(rc, 0)
        online_ids = {item["id"] for item in json.loads(buf_online.getvalue())}
        self.assertEqual(len(online_ids), 16)  # 8 在线书 + 8 纸书 / 在线书
        self.assertIn("#32", online_ids)
        self.assertIn("W2", online_ids)

        # Compound filter still narrows to exact cross-layer intersection
        buf_cross = io.StringIO()
        with redirect_stdout(buf_cross):
            rc = shelf.main(
                [
                    "query",
                    "--index",
                    str(REAL_INDEX_PATH),
                    "--queue",
                    str(REPO_ROOT / "reading/__nonexistent_queue__.md"),
                    "--reading-dir",
                    str(REPO_ROOT / "reading/__nonexistent_dir__"),
                    "--layer",
                    "底层 / 中层",
                    "--json",
                ]
            )
        self.assertEqual(rc, 0)
        cross_ids = {item["id"] for item in json.loads(buf_cross.getvalue())}
        self.assertEqual(len(cross_ids), 35)
        self.assertIn("#5", cross_ids)
        self.assertIn("W2", cross_ids)
        self.assertNotIn("#28", cross_ids)


    def test_browser_tag_filters_open_state_and_clipboard_copy_roundtrip(self) -> None:
        browser = _find_chromium()
        if not browser:
            if os.environ.get("CI"):
                self.fail("Chrome/Chromium is required in CI")
            self.skipTest("chromium/google-chrome not installed")

        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            out_html = root / "shelf.html"
            profile_dir = root / "chrome-profile"
            shelf.render_shelf_html(
                index_path=REAL_INDEX_PATH,
                queue_path=root / "no-queue.md",
                reading_dir=root / "no-reading",
                out_path=out_html,
            )

            port = _free_port()
            proc = subprocess.Popen(
                [
                    browser,
                    "--headless=new",
                    "--disable-gpu",
                    "--no-sandbox",
                    "--window-size=1280,900",
                    f"--user-data-dir={profile_dir}",
                    f"--remote-debugging-port={port}",
                    out_html.resolve().as_uri(),
                ],
                stdout=subprocess.DEVNULL,
                stderr=None,
                start_new_session=True,
            )
            cdp: _CdpClient | None = None
            try:
                target = None
                # CI Chrome can expose DevTools before the initial page target is ready.
                deadline = time.monotonic() + 20
                while time.monotonic() < deadline:
                    if proc.poll() is not None:
                        break
                    try:
                        with urllib.request.urlopen(f"http://127.0.0.1:{port}/json/list", timeout=1) as resp:
                            pages = json.loads(resp.read().decode())
                        target = next(
                            (p for p in pages if p.get("type") == "page" and "shelf.html" in p.get("url", "")),
                            None,
                        )
                        if target:
                            break
                    except Exception:
                        pass
                    time.sleep(0.1)
                if target is None:
                    self.fail(
                        f"Chromium page target did not start: "
                        f"browser={browser}, returncode={proc.poll()}"
                    )
                cdp = _CdpClient(target["webSocketDebuggerUrl"])
                cdp.call("Runtime.enable")
                for _ in range(40):
                    if cdp.eval_js('Boolean(document.querySelector("#chips-layer .chip"))'):
                        break
                    time.sleep(0.05)
                cdp.eval_js("window.__prompts = 0; window.prompt = () => { window.__prompts++; return null; };")

                # 1. Tag-membership filters include cross-layer #5 and dual-medium #32
                filter_res = cdp.eval_js(
                    """(() => {
                        const clickChip = (boxId, text) => {
                            const btn = [...document.querySelectorAll("#" + boxId + " .chip")].find((b) => b.textContent.trim() === text);
                            if (!btn) throw new Error("Missing chip: " + boxId + "/" + text);
                            btn.click();
                        };
                        const rowIds = () => [...document.querySelectorAll("#shelf-container input[data-pick-id]")].map((el) => el.getAttribute("data-pick-id"));
                        const reset = () => document.getElementById("btn-reset").click();

                        clickChip("chips-layer", "底层");
                        const lowIds = rowIds();
                        document.getElementById("btn-view-quad").click();
                        const quadIds = [...document.querySelectorAll("#quad-svg .dot-node")].map((g) => g.getAttribute("data-dot-id"));
                        document.getElementById("btn-view-shelf").click();

                        reset();
                        clickChip("chips-medium", "纸书");
                        const paperIds = rowIds();

                        reset();
                        clickChip("chips-medium", "在线书");
                        const onlineIds = rowIds();
                        reset();
                        return {
                            lowCount: lowIds.length,
                            has5Low: lowIds.includes("#5"),
                            quadLowCount: quadIds.length,
                            has5Quad: quadIds.includes("#5"),
                            paperCount: paperIds.length,
                            has32Paper: paperIds.includes("#32"),
                            onlineCount: onlineIds.length,
                            has32Online: onlineIds.includes("#32"),
                        };
                    })()"""
                )
                self.assertEqual(filter_res["lowCount"], 76)
                self.assertTrue(filter_res["has5Low"])
                self.assertEqual(filter_res["quadLowCount"], 75)
                self.assertTrue(filter_res["has5Quad"])
                self.assertEqual(filter_res["paperCount"], 199)
                self.assertTrue(filter_res["has32Paper"])
                self.assertEqual(filter_res["onlineCount"], 16)
                self.assertTrue(filter_res["has32Online"])

                # 2. Manually expanded themes stay open across checkbox pick and shortlist unpick
                cdp.click('details[data-theme-num="1"] > summary')
                cdp.click('input[data-pick-id="#28"]')
                self.assertTrue(cdp.eval_js('document.querySelector(\'details[data-theme-num="1"]\').open'))
                self.assertTrue(cdp.eval_js('document.querySelector(\'input[data-pick-id="#28"]\').checked'))

                cdp.click('[data-unpick="#28"]')
                self.assertTrue(cdp.eval_js('document.querySelector(\'details[data-theme-num="1"]\').open'))
                self.assertFalse(cdp.eval_js('document.querySelector(\'input[data-pick-id="#28"]\').checked'))

                # 3. Copy shortlist on file:// writes real multi-line text to clipboard without prompt
                cdp.click('input[data-pick-id="#28"]')
                cdp.click('details[data-theme-num="3"] > summary')
                cdp.click('input[data-pick-id="#5"]')
                self.assertTrue(cdp.eval_js('document.querySelector(\'details[data-theme-num="1"]\').open'))
                self.assertTrue(cdp.eval_js('document.querySelector(\'details[data-theme-num="3"]\').open'))

                cdp.click("#btn-copy-picked")
                self.assertEqual(cdp.eval_js("window.__prompts"), 0)
                self.assertEqual(cdp.eval_js('document.getElementById("btn-copy-picked").textContent'), "已复制 (2 条)")

                cdp.eval_js(
                    """(() => {
                        const ta = document.createElement("textarea");
                        ta.id = "__paste_probe";
                        document.body.appendChild(ta);
                        ta.focus();
                    })()"""
                )
                cdp.call(
                    "Input.dispatchKeyEvent",
                    {
                        "type": "keyDown",
                        "modifiers": 2,
                        "key": "v",
                        "code": "KeyV",
                        "windowsVirtualKeyCode": 86,
                        "commands": ["paste"],
                    },
                )
                cdp.call(
                    "Input.dispatchKeyEvent",
                    {
                        "type": "keyUp",
                        "modifiers": 2,
                        "key": "v",
                        "code": "KeyV",
                        "windowsVirtualKeyCode": 86,
                    },
                )
                time.sleep(0.05)
                pasted = cdp.eval_js('document.getElementById("__paste_probe").value')
                expected = (
                    "以下是我从全量书架挑出的候选：\n\n"
                    "- `#28` *Computer Systems: A Programmer's Perspective* / 《深入理解计算机系统》"
                    "（底层 · 纸书 · 2003 / 3版 2015（初版 2002/2003 待版权页消歧））\n"
                    "- `#5` *Designing Data-Intensive Applications* / 《数据密集型应用系统设计》"
                    "（底层 / 中层 · 纸书 · 2017 / 2版 2026）"
                )
                self.assertEqual(pasted, expected)
                self.assertEqual(cdp.exceptions, [])
            finally:
                _close_chromium(proc, cdp)


    def test_status_reports_progress_next_a_chapter_and_carry_forward(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            root = Path(tmpdir)
            reading_dir = root / "reading"
            local_dir = root / "local_reading"
            book_dir = reading_dir / "sample-book"
            chapters_dir = local_dir / "sample-book" / "chapters"
            book_dir.mkdir(parents=True)
            chapters_dir.mkdir(parents=True)

            (book_dir / "map.md").write_text(
                "# Sample Book — Reading Map\n\n"
                "- **Catalog ID**: `#28`\n\n"
                "## Chapter Triage\n\n"
                "| # | Chapter | File | 篇幅 | 核心概念清单 | 与已熟/备查重叠处 | 档位与理由 | 状态 |\n"
                "|---|---|---|---|---|---|---|---|\n"
                "| 01 | Ch 1 | `01-ch1.md` | 10% | basics | 无 | **A** — core | done |\n"
                "| 02 | Ch 2 | `02-ch2.md` | 20% | depth | 无 | **A** — core | todo |\n"
                "| 03 | Ch 3 | `03-ch3.md` | 5% | ref | 无 | **B** — ref | skipped |\n",
                encoding="utf-8",
            )
            (chapters_dir / "02-ch2.md").write_text("line1\nline2\nline3\n", encoding="utf-8")
            (book_dir / "memo.md").write_text(
                "# Sample Book — Session Memo\n\n"
                "## 01: Ch 1 (2026-12-27)\n\n"
                "- **澄清盲区**：test\n"
                "- **带去下一章的未决问题**：如何衡量模块深度？\n",
                encoding="utf-8",
            )

            buf = io.StringIO()
            with redirect_stdout(buf):
                rc = shelf.main(
                    [
                        "status",
                        "sample-book",
                        "--reading-dir",
                        str(reading_dir),
                        "--local-reading-dir",
                        str(local_dir),
                    ]
                )
            self.assertEqual(rc, 0)
            out = buf.getvalue()
            self.assertIn("Book: Sample Book (#28) [sample-book]", out)
            self.assertIn("Progress: 1/3 done (A-tier: 1/2, skipped: 1)", out)
            self.assertIn("Next A: #02 Ch 2 (20%)", out)
            self.assertIn("(3 lines)", out)
            self.assertIn("Carry-forward: 如何衡量模块深度？", out)

            # Missing slug fast-fails with exit code 2
            rc_missing = shelf.main(
                [
                    "status",
                    "no-such-book",
                    "--reading-dir",
                    str(reading_dir),
                    "--local-reading-dir",
                    str(local_dir),
                ]
            )
            self.assertEqual(rc_missing, 2)

    def test_extract_last_carry_forward_supports_heading_section(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            memo = Path(tmpdir) / "memo.md"
            first_chapter = (
                "# Sample Book — Session Memo\n\n"
                "## 01: Ch 1 (2026-12-27)\n\n"
                "### 带去下一章的问题\n\n"
                "旧问题？\n\n"
                "---\n\n"
            )
            last_section = "02: Ch 2 (2026-12-28)"
            memo.write_text(
                first_chapter
                + f"## {last_section}\n\n"
                + "### 带去下一章的问题\n\n"
                + "如何衡量模块深度？\n\n"
                + "---\n",
                encoding="utf-8",
            )
            self.assertEqual(
                shelf._extract_last_carry_forward(memo),
                (last_section, "如何衡量模块深度？"),
            )

            memo.write_text(
                first_chapter + f"## {last_section}\n\n### 其他笔记\n\n无。\n",
                encoding="utf-8",
            )
            self.assertEqual(shelf._extract_last_carry_forward(memo), (last_section, None))


if __name__ == "__main__":
    unittest.main()
