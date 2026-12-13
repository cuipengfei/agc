---
name: omo-configs
description: 只读盘点 OMO Native/Senpi 设置、OMO 统一配置与 OpenCode 插件声明，解释默认值/配置状态，追踪版本与交互面差异并生成中文 HTML。只覆盖 OMO 自身；OpenCode 主配置与宿主插件加载状态归 opencode-configs。
---

# OMO 配置盘点

## 路由

- 问设置、默认值、当前配置或快捷键/命令/代理/分类/关键词：先采集，再查询 `cache/settings.json`；不要凭历史缓存回答。
- 问升级变化：先保留**确属旧版**的基线，运行来源复核和差异报告。无基线或同版基线不能声称“升级零变化”。
- 要总览页面：报告门禁通过后生成 HTML。Tier-1 缺译、过期译文、缺分组或来源证据过期会阻断发布并保留旧 HTML。
- 要改用户配置：本 skill 默认只读；先说明来源、覆盖关系与影响，取得明确修改授权后再行动。

## 标准命令

从仓库根执行：

```bash
bun .agents/skills/omo-configs/scripts/dump-settings.mjs
bun .agents/skills/omo-configs/scripts/report-gaps.mjs .agents/skills/omo-configs/cache/settings.json
bun .agents/skills/omo-configs/scripts/render-html.mjs
```

可选参数：

```bash
bun .agents/skills/omo-configs/scripts/report-gaps.mjs --old /tmp/old-settings.json --out /tmp/omo-gaps.json .agents/skills/omo-configs/cache/settings.json
bun .agents/skills/omo-configs/scripts/render-html.mjs /tmp/settings.json /tmp/settings.html
bun .agents/skills/omo-configs/scripts/review-evidence.mjs --out /tmp/omo-evidence-review.json
bun .agents/skills/omo-configs/scripts/tests/run-tests.mjs
```

`review-evidence` 的 `--old` 接收旧 evidence JSON；`--roots` 接收包名→本地包根目录的 JSON。输出 changed/missing 与逐键 `affectedKeyMap`，不会自动批准新默认语义。测试只用临时 fixture，不需要 OMO 安装、网络或账号。

## 数据合同

- `settings[]` 使用 `senpi:*`、`omo.native:*`、`omo.opencode:*` 稳定命名空间；嵌套属性以 `/` 分段，读取始终用 `pathSegments`，不拆分属性名里的点。
- `default` 是 `exact(value)`、`behavioral(text)` 或 `unavailable(reason)`，都有版本与证据。未知不替换成 null/false/0；`task.global_concurrency` 的 schema 默认与本机并行度公式分开。
- 状态是 unset / default-explicit / customized / declared；默认未知时允许 `state: null`。`availability` 独立表示 consumed / declared-only / inactive / unknown。
- `runtimeValue` 明确区分 computed 与 unavailable；只读配置不等于已观察到运行会话。
- `[opencode]` 的当前 V2 adapter **只有通知，不启动完整 OMO**；标 inactive，不提供 observed runtimeValue。`pluginLinks` 的 loadedVersion 保持 null，宿主主配置与实际加载核查交给 `opencode-configs`。

## 来源与只读边界

`SENPI_SRC` 指向 Senpi 的 dist；`OMO_SRC` 指向 omo-ai 包根；`OMO_SCHEMA_SRC` 指向 oh-my-opencode 包根；`OMO_PLUGIN_SRC` 指向 oh-my-openagent 包根。默认在 Bun 全局安装目录定位；缺失或解析失败明确返回 unavailable，不当作空集合。

`OMO_CONFIG_HOME`、`OMO_HOME`、`OMO_AGENT_DIR`、`OMO_PROBE_CWD` 可改变采集范围；profile 依次取 OMO_PROFILE、OCX_PROFILE、OPENCODE_CONFIG_DIR 的 profiles 路径。`OMO_CONFIG_ASSETS` 可指定审核资产目录，主要供隔离测试使用。

- Senpi 从声明文件与发行 bundle **静态读数据**，支持 bundle-only 布局。禁止调用 `SettingsManager.create()`，禁止导入执行完整 agent/plugin，禁止加锁、迁移或写回 keybindings/settings。
- OMO 全局配置允许已有 symlink；祖先项目从远到近叠加，拒绝项目 `.omo` 目录/配置文件 symlink；JSONC 优先，拒绝的项目 JSONC symlink 允许回退普通 JSON。
- 视图按 base → harness → profile base → profile harness；disabled_skills / exclude_models 并集，enabled_skills 交集。旧 deep-low/deep-high 归一为 deep；显式 canonical 项优先，并报告丢弃诊断。
- 不读取 models.json、auth.json、Cookie/密码文件或认证状态。所有配置投影递归脱敏；凭据代理整块遮蔽，已知凭据字面量、嵌套认证头、非本机 URL 与带敏感 query/fragment 的本机 URL 不进入产物。
- CLI 元数据只跑 `--help`；发现阶段绝不运行 OMO 根启动器，因为即使 `--help` 也可能初始化状态。继承的 CLI 帮助直接使用 Senpi 入口，在临时 HOME、agent 和 cache 中加 `--no-extensions` / `--offline`；host/daemon 帮助只使用已知的提前返回路径。临时文件随后清理；绝不执行认证、更新、服务启动或其他真实动词。

## 表面分级

| 级别 | 表面 | 规则 |
|---|---|---|
| Tier-1 | slashCommands、keybindings、agents、categories、keywords | 固定内置条目必须同时有中文 label/desc；只表示静态注册，不承诺当前会话暴露 |
| Tier-2 | cliCommands、internalTools | 只追踪结构与差异，无翻译门槛；动态工具暴露须另行运行观测 |

`collection.status` 与每个 surface.status 区分 ok / unavailable / unsupported。默认 roster 与用户自定义名字分开；自定义名字不强制写死翻译。Senpi builtin 与 builtin-extension 命令保留不同 origin。

## 版本维护

1. 保存旧基线；`review-evidence` 定位受影响的来源与键。
2. 阅读对应版本的 schema、默认值消费者和注册点，更新 `defaults.json`、`evidence.json`、`translations.json`。查不到就写 unavailable，不能继承旧默认并改新版本标签。
3. 离线测试 → 真机只读采集 → gaps → HTML → 最终离线测试。采集/渲染先验证后原子替换；失败不覆盖上次可用产物。
4. 只报告实测项、未知项与建议；不顺便修改模型、提供方、凭据或宿主配置。
