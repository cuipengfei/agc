# Matklad 历史随笔的网页、静态图与交互图取证

> Source: [Matklad, A Brief History of Human Condition](https://matklad.github.io/2026/12/30/history-of-human-condition.html)；原文嵌入的 Our World in Data 图表存档；本机会话工具输出摘录
> Collected: 2026-12-30
> Published: 2026-12-30（文章）

## 正文完整性

首次抓取 Markdown 返回 `Output truncated: 49.9KB of 78.9KB shown (50.0KB limit)`，止于 `Technology` 标题。另取原文 HTML，按章节读完后半篇，覆盖 `The Industrial Revolution`、`Why Britain?`、`Wrapping up` 和 `Reading List`。HTML 中识别到 13 个 `<img>`、2 个 `<iframe>`，未发现 `<aside>`、`<figcaption>` 或脚注标记。工具截断影响的是首次返回的文本，原网页仍可完整访问。

## 静态人口图

- 原文件：[pop.png](https://matklad.github.io/assets/2026-12-30-history-of-human-condition/pop.png)。
- 缩小图片后，图像附件返回提示当前模型无法直接查看；另调 `look_at` 得到 HTTP `401`、`invalid_api_key`。本机改用 Pillow 缩放，再把图片送给 `tesseract stdin stdout --psm 11`，退出码 `0`。
- OCR 结果摘录：`Humanity today and humanity’s past`；`About half the people who ever lived lived in the last 2000 years.`；`Only about 9 billion people lived before the Agricultural Revolution.`。这些是图里展示的估计，不是本机重新估算的历史人口。
- Python eval 用 `/usr/bin/python3`。`dpkg-query -S` 确认 `/usr/lib/python3/dist-packages/PIL/__init__.py` 属于 `python3-pil:amd64`，导入版本为 `12.1.1`；`/usr/bin/tesseract` 属于 `tesseract-ocr`，可执行程序自报 `5.5.0`。本次使用的是系统包。

## 两张交互图

原文图表链接：

- [England's economy over the long run: GDP per capita vs. population](https://archive.ourworldindata.org/20261211-132346/grapher/englands-economy-over-the-long-run-gdp-per-capita-vs-population.html?time=earliest..2016&tab=chart)
- [Yields of key staple crops](https://archive.ourworldindata.org/20261211-132346/grapher/yields-key-staple-crops.html?stackMode=relative&time=2000..latest&facet=none&tab=line)

两个归档页面的 `.html` 可访问，但将扩展名直接替为 `.csv` 得到 `404`。从页面的 `window._OWID_ARCHIVE_CONTEXT` 找到存档实际引用的 `.data.json` 与 `.metadata.json`，六份序列数据均返回 `200`。序列有 `values`、`years`、`entities` 三组对应字段；实体 ID 要从元数据确认。作物图配置指定 `World`，四项元数据将 `World` 标为 ID `355`；一次按未核验 ID 计算的结果弃用。

英格兰图：元数据的两个指标名是 `Population (England)` 和 `Real GDP per capita`，后者短单位为 `£`，来源均为 `A Millennium of Macroeconomic Data`。

| 年份 | 人口 | 实际人均 GDP |
|---|---:|---:|
| 1750 | 5888000 | 1897.72 |
| 1850 | 16622000 | 2913.64 |

按两个端点相除，人口为原来的 `2.82` 倍，实际人均 GDP 为 `1.54` 倍，后者约增长 `54%`。

作物图以 `tonnes per hectare` 计量，用 `(末值 / 初值 - 1) × 100%` 算各作物相对增幅：

| 作物 | World，2000 | World，2024 | 增幅 |
|---|---:|---:|---:|
| Wheat | 2.7217002 | 3.6374002 | 33.6% |
| Maize | 4.3216004 | 5.8022003 | 34.3% |
| Rice | 3.8783002 | 4.7573 | 22.7% |
| Soybeans | 2.1709 | 2.7775002 | 27.9% |

文章用约 `30%` 概括单产改善；图表配置列的是四条单产序列，没有全部谷物合并项。Pillow 缩图加 OCR 用于读静态图可辨认的文字，交互图的数值来自数据文件，均未声称由当前会话模型直接看图取得。
