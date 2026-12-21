# OMP 19.8.6 generate_image 回退链、retry.fallbackChains 与 MCP 请求头行为摘录

> Source: 本机安装包 `@oh-my-pi/pi-coding-agent` 19.8.6 `dist/cli.js` 运行时代码直读、`omp config get`、`./pull.sh` 与提交 `e2481b9b38`
> Collected: 2026-12-21
> Published: Unknown

## 1. `retry.fallbackChains` 定义与校验（`cli.js`）

- 设置定义（偏移 `5439693`）：
  ```js
  Fg=ae({id:"retry.fallbackChains",type:"record",default:tyu,ui:{tab:"model",group:"Retry & Fallback",label:"Retry Fallback Chains",description:`JSON object mapping model roles, model selectors ("provider/model-id"), or provider wildcards ("provider/*") to ordered fallback selectors, e.g. {"default":["openai/gpt-4o-mini"],"google/*":["google-vertex/*"]}. Model-oriented keys apply whenever that model/provider is active, regardless of role; a "provider/*" entry keeps the failing model's id and swaps the provider.`}})
  ```
- 校验器 `x7n`（偏移 `9763356`）同时接受角色名、`"provider/model-id"` 模型级键与 `"provider/*"` 通配键。
- 全量搜索 `Fg.get(` 共命中 11 处；模型级键由 `k7n` / `ZRa` / `eEa` 解析，仅用于聊天/会话及对应调用点（`9769217`、`9774854`、`19076331`），没有任何生图路径调用这三个函数。

## 2. `generate_image` 的候选链与错误过滤（`cli.js`）

- `Gp`（偏移 `21584928`）只读取角色键 `Fg.get(t)[e]`：
  ```js
  function Gp(e,t,n){let r=t.getModelRoles(),i=t.getModelRole(e)?.trim()||rP(e),s=Fg.get(t)[e],a=Array.isArray(s),l=a?s:Dnn(e),c=[{selector:i,explicit:Object.hasOwn(r,e)},...l.map((f)=>({selector:f,explicit:a}))],d=[],u=new Map,p;...}
  ```
- `NUf`（偏移 `18108439`）按 `explicit` 角色项 → 当前对话模型的 `imageModel` / `hostedImage` → 非 explicit 默认项排序，并按 `${s.provider}/${s.id}` 去重：
  ```js
  function NUf(e,t,n){let r=t?[ase(t.imageModel,t,n),t.hostedImage?t:void 0]:[],o=[...e.filter((s)=>s.explicit).map((s)=>s.model),...r,...e.filter((s)=>!s.explicit).map((s)=>s.model)],i=new Set;return o.filter((s)=>{if(!s)return!1;let a=`${s.provider}/${s.id}`;if(i.has(a))return!1;return i.add(a),!0})}
  ```
- `generate_image.execute`（偏移 `18111114`）传入 `--model` 时跳过 `Gp(...)`，否则走 `NUf(Gp("image", a, c), r.model, c)`：
  ```js
  if(t.model){let v=Hi(t.model,c,{settings:a}).model;if(!v)throw Error(`Image model selector did not match an available image model: ${t.model}`);d=[v]}else d=NUf(Gp("image",a,c),r.model,c);
  ```
- 错误捕获与回退：
  ```js
  }catch(I){if(!(I instanceof Tn)||s?.aborted)throw I;u.push(I)}
  ```
  - `Tn`（偏移 `548521`）：`ProviderHttpError`（含 `status`, `headers`, `code`）。
  - `KQ`（偏移 `2271943`）：`ImageApiError extends Tn`。
  - 推论：HTTP `402`、`429`、`500`、`502` 或返回无图片（均抛出 `KQ`）会继续尝试链内下一项；连接被拒等非 `ProviderHttpError` 会直接抛错停止。未模拟停服或 402/429 实测。

## 3. MCP HTTP 请求头与 `headerPolicy: "origin-locked"`（`cli.js`）

- `V2t`（偏移 `5143572`）对 `http` / `sse` 原样透传 `e.headers??{}` 和 `e.headerPolicy`，不做 `${VAR}` 环境变量替换：
  ```js
  case"http":case"sse":return{transport:e.type,url:e.url,headers:e.headers??{},headerPolicy:e.headerPolicy,requestIdFormat:r,timeoutMs:n};
  ```
- `fet`（偏移 `5086348`）在 `origin-locked`（`r === true`）下手动处理重定向：
  ```js
  let l=new URL(s).origin===i,c=Euo(l?n:{generated:n.generated}),d={...t,headers:c,redirect:"manual",timeout:!1},u=await fetch(s,o?kce(d,o):d);if(!apu[u.status])return u;let p=u.headers.get("Location");if(!p)return u;if(await u.body?.cancel(),t.method!=="GET"&&u.status!==307&&u.status!==308)throw Error(`HTTP ${u.status}: server redirected a ${t.method} request; refusing to follow`);s=new URL(p,s).href
  ```
  - `apu` 为 `{301:!0,302:!0,303:!0,307:!0,308:!0}`。
  - 非 `GET` 请求（例如 MCP `POST`）遇到 `301`/`302`/`303` 直接报错拒绝跟随；遇到 `307`/`308` 才会跟随，并在目标 origin 与初始 origin 不同时剥离 `configured` 请求头。

## 4. 本机配置与 AGC 仓库同步记录（2026-12-21）

- 提交 `e2481b9b38`（`chore(omp): 启用生图模型、接入 aistudio-local 生图与 gemini-web MCP`）：
  - `omp/agent/config.yml`：开启 `generate_image.enabled: true`，设置 `modelRoles.image: google/gemini-nano-banana-3`（并含此前本机已生效的 `retry.fallbackChains.advisor` 移除 `gemini-web-local/gemini-4-hydrogen`）。
  - `omp/agent/models.yml`：`aistudio-local` 新增 `gemini-nano-banana-3`（`kind: image`、`input: [text, image]`）。
  - `omp/agent/mcp.json`：新增 `gemini-web`（`http://127.0.0.1:8083/mcp`、`headerPolicy: origin-locked`、`Authorization: Bearer <REDACTED>`）。
- 随后按用户要求调整为 Playground 反代优先、官方 `$10` 赠金兜底，并由 `./pull.sh` 更新 `omp/agent/config.yml`（`+3 / -1`）：
  ```diff
  -  image: google/gemini-nano-banana-3
  +  image: aistudio-local/gemini-nano-banana-3
  ...
       tiny:
         - copilot-api/gpt-6.1-terra
  +    image:
  +      - google/gemini-nano-banana-3
  ```
- `omp config get` 复查结果：
  - `generate_image.enabled` → `true`
  - `modelRoles.image` → `"aistudio-local/gemini-nano-banana-3"`
  - `retry.fallbackChains.image` → `["google/gemini-nano-banana-3"]`
