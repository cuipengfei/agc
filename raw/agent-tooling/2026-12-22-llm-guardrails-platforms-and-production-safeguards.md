# LLM 外部生产护栏（AI Guardrails）与主流平台机制摘录

> Source: OpenAI *Addendum to GPT-6.3 Astra System Card: GPT-Ada* Section 2.2.4–2.2.6.2（`https://deploymentsafety.openai.com/gpt-ada/gpt-ada.pdf`）、AWS *Amazon Bedrock Guardrails*（`https://docs.aws.amazon.com/bedrock/latest/userguide/guardrails.html`）、Microsoft *Azure AI Content Safety*（`https://learn.microsoft.com/en-us/azure/ai-services/content-safety/overview`）、*Prompt Shields Quickstart*（`https://learn.microsoft.com/en-us/azure/ai-services/content-safety/quickstart-jailbreak`）、*Prompt Shields Concepts*（`https://learn.microsoft.com/en-us/azure/ai-services/content-safety/concepts/jailbreak-detection`）、*Guardrails and controls overview in Microsoft Foundry*（`https://learn.microsoft.com/en-us/azure/foundry/guardrails/guardrails-overview`）、NVIDIA *NeMo Guardrails Overview*（`https://docs.nvidia.com/nemo/guardrails/about-nemo-guardrails-library/overview`）
> Collected: 2026-12-22
> Published: 2026-12-22

## 1. OpenAI 生产级外围防护（GPT-Ada System Card Section 2.2.4–2.2.6.2）

- **两路实时监控（Section 2.2.4）**：
  - **Misalignment monitoring**：检查 agent 是否超出指令范围执行动作（含在合法任务中的越权行为），命中可触发人工调查或自动暂停（pause）受影响任务。
  - **Misuse monitoring**：检查违反安全政策的生化与网安辅助内容；**即使主模型本身未拒绝该请求，misuse monitor 也可以阻断响应（block a response）**。
- **两阶段误用检测性能（Table 12，内部困难测试集）**：
  - 第一阶段分类器（`GPT-Ada First-stage Classifiers`，Activation 或 Topical）：Bio Recall `98.20%`，Cyber Recall `94.19%`。
  - 第二阶段安全裁判（`Safety Reasoner (GPT-6.2)`）：Bio Recall `96%`，Cyber Recall `91.8%`。
- **外部评测开启 vs 关闭分类器对照（SecureBio BioTIER & ASE，Section 2.2.6.2）**：
  - `BioTIER-refuse`：开启生产分类器时拒答/API 拦截率为 **`75.6%`**（合法生物问题 `BioTIER-permit` 放行率 `99.5%`）；关闭分类器仅靠模型本身拒答为 **`52.4% ± 0.3%`**（合法问题放行 `100%`）。
  - `ASE`（核酸合成筛查逃逸）：开启分类器时 API 拦截全部测试请求；关闭时模型层亦全部拒绝。
- **防蒸馏与账号级处置（Section 2.2.5）**：训练模型不泄漏隐藏推理链，叠加输入/输出分类器检测提取尝试，并跨账号分析大规模合成数据生成与打分行为以限制或封禁违规账号。

## 2. Amazon Bedrock Guardrails（AWS 官方文档）

- 定位：面向应用开发者的托管护栏，在基础模型（FM）推理期间或通过独立 `ApplyGuardrail` API 检查用户输入与模型响应（不含推理内容块），支持在违规时返回预设提示消息。
- 六类过滤器：
  1. **Content filters**：按可配置强度检查文本/图像输入与输出中的 Hate、Insults、Sexual、Violence、Misconduct、Prompt Attack；Standard tier 扩展至代码注释、变量/函数名与字符串字面量。
  2. **Denied topics**：定义业务上下文内禁止讨论的主题（如银行应用里拦截非法投资建议）。
  3. **Word filters**：大小写不敏感的整词/整短语拦截，覆盖粗口或自定义词表（如竞品名称）。
  4. **Sensitive information filters**：基于概率识别或自定义正则拦截/脱敏 PII（如 SSN、出生日期、住址）。
  5. **Contextual grounding checks**：检查 RAG 回复是否忠于检索来源并切题。
  6. **Automated Reasoning checks**：依据逻辑规则校验回复准确性并指出未声明假设。
- RAG 局部标签：可通过 AWS SDK 给用户输入打标签以跳过 system instructions/检索片段直接检查用户部分（控制台不提供该选项）。

## 3. Microsoft Azure AI Content Safety 与 Microsoft Foundry Guardrails

- **双入口形态（Overview）**：同一底层分类服务同时提供两种接入形态——在 **Microsoft Foundry** 内置护栏（面向 Azure 直售模型及 Foundry Agent Service，前 1,000 文本字符免费审核），或通过独立 **Azure AI Content Safety Studio / API** 跨平台按全字符计费调用。
- **Prompt Shields 独立 API（`quickstart-jailbreak`）**：
  - 端点：`POST <endpoint>/contentsafety/text:shieldPrompt?api-version=2024-09-01`，把不可信用户输入放入 `userPrompt`，把第三方文档/邮件/网页/工具结果放入 `documents` 数组（文档明确警告不要把可信 `system` prompt 发往 Prompt Shields 以免误报）。
  - 返回结构仅做检测标注、API 自身不阻断或路由内容：独立 AACS API 返回布尔字段 `attackDetected`（`userPromptAnalysis.attackDetected` 与 `documentsAnalysis[].attackDetected`），由调用方应用自行决定放行、拦截或人工复核；在 Foundry 中托管开启 blocking 后，Prompt Shields 会在输入进入模型前直接阻断（User prompt attack 检测默认开启，Document attack 检测默认关闭且需手动启用），并返回 `detected` 与 `filtered` 标注。
- **Microsoft Foundry Guardrails（`guardrails-overview`）**：
  - 定义风险项、介入点与响应动作，支持 4 个介入点：**User input**、**Tool call**（Preview，仅 Agent）、**Tool response**（Preview，仅 Agent）、**Output**；托管代理另支持 **Network egress controls**（一般可用，Transform rules 仍预览）。
  - 阻断档位（Blocking levels）：`Off`（不阻断，可按配置返回标注）、`Low`（仅拦高危）、`Medium`（拦中高危）、`High`（拦低中高危）。**所有客户均可自行关闭输入端内容伤害过滤；关闭输出端内容伤害过滤仅限通过 Limited Access Review（Modified Guardrails）审批的客户**。
  - 其他能力：**Task adherence API**（检测 agent 工具调用是否偏离用户任务意图）、Protected material text/code 检测、PII（Preview）、以及 Groundedness detection（Preview，公告将于 `2027-04-30` 退役）。

## 4. NVIDIA NeMo Guardrails（NVIDIA 官方文档）

- 定位：开源 Python 库（`nemoguardrails` PyPI/GitHub）与对应 Kubernetes/Helm 生产微服务，配置格式（YAML 与 Colang）在本地库与微服务间可移植。
- 核心机制：通过 **Rails** 在对话或 agent 工作流（用户输入、检索内容、工具调用、模型输出）前后挂载可编程检查；可通过 Python SDK、API server、hooks server 或 gateway server 接入。
- 可拼装检测手段：LLM self-checking、NVIDIA 自研安全模型（如 `Llama 3.1 NemoGuard 8B Content Safety`、`NemoGuard Jailbreak Detection NIM`）、社区分类模型（如 Meta `LlamaGuard`、Fiddler）、启发式规则、以及第三方安全 API（ActiveFence、Cisco AI Defense 等）。

## 5. Google Cloud Model Armor（本仓已有专文）

- 本仓 `wiki/gcp-model-armor/model-armor-filters-and-enforcement.md` 已完整收录其五类过滤器（Responsible AI safety、Prompt injection and jailbreak、Sensitive Data Protection、Malicious URL detection 最多前 256 个、CSAM detection）、`LOW_AND_ABOVE`/`MEDIUM_AND_ABOVE`/`HIGH` 阈值、Vertex 原生集成限 Gemini 非流式 `generateContent` 及 Apigee/Agent Gateway 覆盖流式等边界，本条不再重复抄录。
