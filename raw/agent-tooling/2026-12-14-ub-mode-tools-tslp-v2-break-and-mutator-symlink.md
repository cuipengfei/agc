# ub-mode 配套三工具在 tree-sitter-language-pack 2.2.0 下的 ImportError 与 mutator 符号链接穿透实测

> Source: 本机 `~/.local/share/uv/tools/{crapper,dryer,mutator}` 源码与 `METADATA`、临时 `uv run` 版本实测、本仓库 `crapper`/`dryer`/`mutator` 运行输出与提交 `cb017f8`，2026-12-14
> Collected: 2026-12-14
> Published: 2026-12-14

## 1. 上游版本与依赖声明

2026-12-14 核对 `git ls-remote` 与本机 `direct_url.json`，三个工具均处在上游默认分支最新提交：

- `crapper` (`https://github.com/unclebob/crapper.git`): `fdd0c01387e4211c74b23c2cdd11c06d90883838`（`crapper 0.1.0`）
- `dryer` (`https://github.com/unclebob/dryer.git`): `ad371d460854b937039410d2c3889a4da94a753a`（`dryer 0.1.0`）
- `mutator` (`https://github.com/unclebob/mutator.git`): `264dc965fa79b60942018143e7e323b517635a69`（`mutator 0.1.0`）

`crapper-0.1.0.dist-info/METADATA` 与 `dryer-0.1.0.dist-info/METADATA` 均声明无上限依赖：`Requires-Dist: tree-sitter>=0.24` 与 `Requires-Dist: tree-sitter-language-pack>=0.7`。三个独立 uv 工具环境因此都解析安装了 `tree-sitter==0.27.0` 与 `tree-sitter-language-pack==2.2.0`。

## 2. 报错源码位置与三版本实测

三个工具的 `treesitter.py`（`crapper/languages/treesitter.py` 第 9 行、`dryer/treesitter.py` 第 8 行，`mutator` 通过导入 `crapper.languages.treesitter` 触发）均在 `parser_for(language)` 内执行：

```python
from tree_sitter_language_pack import download, get_parser

download([language])
return get_parser(language)
```

在 `tree-sitter-language-pack 2.2.0` 中，`__init__.py` 未导出顶层 `download` 函数；`_native.pyi` 第 417 行将其定义为 `Pack` 实例方法 `def download(self, names: list[str]) -> int: ...`。运行三工具分析 Python 文件均报：

`ImportError: cannot import name 'download' from 'tree_sitter_language_pack'`

使用隔离 `uv run --no-project --python 3.13 --with <spec>` 实测 `hasattr(tree_sitter_language_pack, "download")`：

- `tree-sitter-language-pack==0.11.0`：无 `__version__` 属性，`hasattr(..., 'download')` 为 `False`
- `tree-sitter-language-pack<2`：解析为 `1.29.0`，`hasattr(..., 'download')` 为 `True`
- `tree-sitter-language-pack==2.2.0`（重装前本机版本）：`__version__ == "2.2.0"`，顶层导入 `download` 抛 `ImportError`

## 3. 重装修复与 `uv-receipt.toml` 同步

通过附加约束 `--with 'tree-sitter-language-pack<2'` 重装三个工具（`mutator` 保留 `--with git+https://github.com/unclebob/crapper.git`）：

```bash
uv tool install --force --with 'tree-sitter-language-pack<2' git+https://github.com/unclebob/crapper.git
uv tool install --force --with 'tree-sitter-language-pack<2' git+https://github.com/unclebob/dryer.git
uv tool install --force --with git+https://github.com/unclebob/crapper.git --with 'tree-sitter-language-pack<2' git+https://github.com/unclebob/mutator.git
```

三者均解析并安装 `tree-sitter==0.27.0` 与 `tree-sitter-language-pack==1.29.0`，对应 `~/.local/share/uv/tools/{crapper,dryer,mutator}/uv-receipt.toml` 写入 `{ name = "tree-sitter-language-pack", specifier = "<2" }`，随后经 `./pull.sh` 同步至仓库 `uv/tools/{crapper,dryer,mutator}/uv-receipt.toml`（提交 `cb017f8`）。

## 4. `crapper` 与 `dryer` 扫描隐藏目录的路径行为

以相对路径对隐藏目录 `.agents/skills/info-tracker/scripts`（或其中单文件）执行 `crapper --root /tmp/agc_probe --no-coverage .agents/skills/info-tracker/scripts/release.py` 与 `dryer --root /tmp/agc_probe .agents/skills/info-tracker/scripts`，均输出 `No source files to analyze.`。

改用 `-s <绝对路径>`（指向 `.agents/skills/info-tracker/scripts`）后正常扫描：

- `crapper --no-coverage` 输出 22 个 Python 函数（如 `_collect_repo` CC 34、`collect` CC 27、`_fetch_articles` CC 22、release `collect` CC 13、`main` CC 4），并写入 `.metrics/crap.edn`。
- `crapper --no-coverage agents/vsc.py` 输出 `agents.vsc:main` CC 4。
- `dryer` 在 `info-tracker/scripts` 与 `agents/vsc.py` 均输出 `No duplicate candidates found.`，写入 `.metrics/dry.edn`。

## 5. `mutator` 符号链接目录与 `Path(__file__).resolve()` 实测对照

`mutator` 在 `target/mutation-workers/run-<uuid>/worker-N` 下创建符号链接目录覆写，只为当前被测文件放置独立变异副本，其余目录（包括 `tests/`）以符号链接指向原仓库。

三个目标的实测结果：

- `.agents/skills/info-tracker/scripts/release.py`（`--lines 186,189,204`，`test_info_tracker*.py`）：9 个位点（含第 186 行 `state_dir / "state.json"` 的 `/ -> *`）全部 `SURVIVED`，Killed 0、Survived 9、Score 0.0%。
- `agents/vsc.py`（全部 6 个位点，`python3 -m unittest tests.test_vsc`）：Killed 0、Survived 6、Score 0.0%。
- `src/agc_sync/transfer.py`（`--lines 18`，实际击中第 22 行 `== -> !=`，`python3 -m unittest tests.test_sync`）：`KILLED src/agc_sync/transfer.py:22 == -> !=`，Killed 1、Survived 0、Score 100.0%。

路径源码对照：`tests/test_vsc.py` 第 11 行写 `Path(__file__).resolve().parents[1] / "agents" / "vsc.py"`，`tests/test_info_tracker_copilot_changelog.py` 第 17 行写 `Path(__file__).resolve().parent.parent / ".agents" / "skills" / "info-tracker" / "scripts"`。`Path(__file__).resolve()` 会解引用符号链接回到真实仓库路径；而 `tests/test_sync.py` 按常规模块路径从工作目录导入 `agc_sync.transfer`。
