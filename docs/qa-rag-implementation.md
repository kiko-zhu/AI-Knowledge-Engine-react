# 问答测试 RAG 实现说明

本文档说明当前项目的问答测试链路，包括文档入库、Markdown 分段、向量化、检索匹配、问答策略、字段逻辑专用链路、追问图示链路，以及排查问题时应先确认的数据点。

> 前端项目：`D:\Project_text\kiko_document_parsing_ai_studio`  
> 后端项目：`D:\Project_text\video_ai_studio`

## 总体链路

```mermaid
flowchart TD
  A[上传 Markdown 文档] --> B[创建 Task]
  B --> C[MarkdownParser 读取文件]
  C --> D[split_for_rag 分段]
  D --> E[get_embedding 生成向量]
  E --> F[document_chunks 入库]
  F --> G[问答请求]
  G --> H[问题改写与意图分类]
  H --> I[SearchService 检索候选 chunk]
  I --> J[按意图选择上下文]
  J --> K[规则抽取或 LLM 生成答案]
  K --> L[返回 answer_type / answer_payload / sources]
  L --> M[前端按类型渲染]
```

## 入库逻辑

后端入口在 `app/modules/task/service.py` 的 `run_task()`。

入库过程如下：

1. 根据 `task_id` 获取任务。
2. 删除该任务旧的 `document_chunks`。
3. 用 `MarkdownParser` 读取原始 Markdown 文件。
4. 调用 `split_for_rag(content)` 做语义分段。
5. 对每个有效 chunk 调用 `get_embedding(chunk)` 生成向量。
6. 将 chunk 写入 `document_chunks`：
   - `id`
   - `task_id`
   - `content`
   - `embedding`
   - `chunk_index`
   - `created_at`
7. 写入完成后生成摘要和知识卡片。

当前实现不会在入库前硬截断 chunk。长度控制由分段阶段负责，避免把同一条业务规则从中间截断。

## 分段逻辑

分段代码在后端 `app/parsers/chunking.py`。

核心目标是：尽量按 Markdown 的真实结构切分，而不是按固定字符数硬切。

### 1. 标准化换行

`normalize_content()` 会把 `\r\n`、`\r` 统一成 `\n`。

### 2. 按标题切 section

`split_into_sections()` 使用 Markdown 标题正则：

```python
HEADER_RE = re.compile(r"^(#{1,6})\s+(.+?)\s*$")
```

它会维护一个 `header_stack`，保留标题层级路径。

例如：

```markdown
# VS 域 SEND 转换说明
## 主转换流程
### 阶段二
#### 2.3 测量结果与单位
```

生成的标题路径类似：

```text
VS 域 SEND 转换说明 > 主转换流程 > 阶段二 > 2.3 测量结果与单位
```

后续 chunk 会加上：

```text
标题路径: VS 域 SEND 转换说明 > 主转换流程 > 阶段二 > 2.3 测量结果与单位
```

这个标题路径会参与检索打分。

### 3. section 内按 block 切

`split_markdown_blocks()` 会在 section 内优先按这些结构切：

- 代码块
- 顶层列表项
- 普通段落
- 标题

代码块通过 ``` 围栏识别，代码块内部不会按标题或列表拆开。

列表项会尽量单独成块。这样做是为了避免类似下面这种业务规则被拆散：

```markdown
1. 输入来源: ...
2. 关键逻辑: ...
3. 输出列: ...
```

### 4. chunk 长度控制

默认 `max_len=800`。

策略如下：

1. 如果当前 block 加入当前 chunk 后不超过 800，就继续合并。
2. 如果超过 800，先把已有 chunk 落地。
3. 如果当前 block 是列表块，会给更高保留阈值：
   - 有序列表：`800 * 1.9`
   - 普通列表：`800 * 1.6`
4. 如果单个 block 仍然太长，用 `split_long_block()` 在自然边界处分裂。

自然边界包括：

```text
换行、中文句号、问号、感叹号、分号、英文标点、冒号、空格
```

### 5. overlap 逻辑

`add_overlap(chunks, overlap=120)` 会给每个非首个 chunk 前面拼接上一个 chunk 的尾部 120 字符。

目的：

- 保留跨 chunk 的上下文。
- 避免标题、前置条件、公式说明刚好被切到上一段后丢失。

注意：overlap 只是拼接上一块尾部，不会重新解析语义结构。

## Chunk 内容结构

一个典型 chunk 长这样：

```text
标题路径: VS 域 SEND 转换说明(生命体征:体温) > 主转换流程 `vs_csv(...)` > 阶段二: 逐行生成 SEND 变量 > 2.3 测量结果与单位

#### 2.3 测量结果与单位

**原始单位(VSORRESU)**:
- 从 `df_terminology` 中获取对应测试的 `unit` 字段
```

前端 chunk 页面展示时，会从正文中提取：

- `section`：第一个 Markdown 标题
- `title_path`：`标题路径:` 后面的路径
- `content`：完整 chunk 内容

## 匹配 / 检索逻辑

检索代码在后端 `app/modules/search/service.py`。

### 检索范围

`SearchService.search(query, session, kb_id=None, task_id=None, top_k=5)` 的范围规则：

1. 如果传了 `task_id`：只检索该任务所属文档。
2. 否则如果传了 `kb_id`：只检索该知识库。
3. 否则：检索所有 `enabled=True` 的知识库。

无论哪种方式，知识库必须启用。

### 向量相似度

每个 query 会调用 `get_embedding(query)` 生成 query 向量。

每个 chunk 的向量从 `document_chunks.embedding` 读取。

向量相似度使用：

```python
cosine_similarity([query_vec], [chunk_embedding])
```

### 词法加权

除了 embedding，相似度还会叠加词法分数。

关键词来源：

- 原始 query
- jieba 分词
- 大写字段名，例如 `VSTPT`、`VSORRESU`
- 英文标识符

匹配位置不同，加权不同：

- query 整句命中正文：`+0.28`
- query 整句命中 section：`+0.35`
- query 整句命中 title_path：`+0.35`
- 单个关键词命中 title_path：`+0.18`
- 单个关键词命中 section：`+0.16`
- 单个关键词命中正文：`+0.08`
- 命中比例奖励：最多 `+0.12`

结构化问题还会额外加权，例如：

```text
关键逻辑、输出列、结果字段、字段、输出文件、文件路径、文件格式
```

最终分数：

```python
final_score = embedding_score * 0.72 + lexical_score
```

这意味着 embedding 仍是主干，但标题、章节、字段名命中可以显著影响排序。

## 问答策略

问答主入口在后端 `app/modules/qa/service.py` 的 `answer_query()`。

### 基础流程

```mermaid
flowchart TD
  A[用户问题] --> B{是否图示追问}
  B -- 是 --> C[读取上一轮 assistant payload 和 sources]
  C --> D[生成 diagram payload]
  B -- 否 --> E[按历史改写 query]
  E --> F[意图分类]
  F --> G[检索 top-k chunks]
  G --> H[按意图选择上下文]
  H --> I{是否有专用规则答案}
  I -- 是 --> J[后端模板渲染]
  I -- 否 --> K[LLM 基于上下文生成]
  J --> L[返回 answer_type / payload / sources]
  K --> L
```

### 问题改写

`rewrite_query()` 只在需要时改写追问。

不会改写的情况：

- 没有历史消息。
- 原问题已经明确包含目标域和字段，例如 `VS域的VSTPT字段`。

改写后的保护规则：

- 如果原问题有域代码，改写后不能丢域。
- 如果原问题有字段名，改写后必须保留字段名。
- 如果改写过长，回退原问题。

### 意图类型

当前主要 `answer_type`：

| 类型 | 用途 |
|---|---|
| `text` | 普通问答 |
| `list` | “有哪些 / 列出 / 包含哪些” |
| `file_spec` | 文件路径、文件格式、输出文件 |
| `explanation` | 解释逻辑、中文说明 |
| `teaching` | 换种更容易理解的说法 |
| `workflow_summary` | 整体流程、完整流程 |
| `domain_relation` | 域之间关系、依赖关系 |
| `domain_logic` | 某个域整体逻辑 |
| `field_logic` | 某域某字段怎么计算 / 怎么处理 |
| `diagram` | 把上一轮答案画成图示 |

## 字段逻辑策略

字段逻辑是当前最重要的专用链路。

识别条件：

1. 能提取目标域，例如 `VS域`。
2. 能提取字段名，例如 `VSTPT`、`VSORRESU`。
3. 问题包含字段逻辑触发词，例如：
   - 怎么计算
   - 如何计算
   - 怎么处理
   - 如何生成
   - 计算逻辑
   - 处理逻辑
   - 生成逻辑
   - 来源逻辑

### 域和字段提取

提取逻辑在 `app/modules/qa/intent.py`。

字段名不能用普通 `\b` 判断，因为中文后缀会破坏边界判断。

例如：

```text
VSTPT字段
VSORRESU怎么计算
```

都会正确提取为：

```text
VSTPT
VSORRESU
```

### 字段上下文选择

`select_field_logic_contexts()` 会强制锁定目标域文档。

例如用户问：

```text
VS域的VSTPT字段怎么计算
```

只允许查：

```text
VS.md
```

不会让 `TE.md`、`RE.md`、`CL.md` 的相似内容混进来。

选择逻辑：

1. 从当前知识库或任务中过滤 `file_name == VS.md`。
2. 只保留正文中包含目标字段的 chunk。
3. 按字段在 section、title_path、正文中的命中情况打分。
4. 合并相邻 chunk。
5. 最多返回 6 个上下文。

如果数据库 chunk 没命中，会做保守兜底：

- 只读取目标域原始 Markdown，例如 `app/uploads/VS.md`。
- 仍然必须包含目标字段。
- 不做跨域通用检索。

这个兜底用于避免 SQLite 工作目录、索引刷新、chunk 入库状态不一致时误判“没有数据”。

### 字段答案生成

字段答案优先让 LLM 按 JSON 输出：

```json
{
  "field_name": "VSTPT",
  "calculation_rules": ["规则1"],
  "dependencies": ["依赖1"],
  "special_cases": ["特殊情况"],
  "related_outputs": ["相关输出"]
}
```

如果 LLM 只返回字段名，后端不会把它当成有效答案。

此时会调用 `app/modules/qa/field_logic.py` 从原文上下文里做规则兜底抽取。

例如 `VSORRESU` 会抽到：

- 规则：从 `df_terminology` 获取对应测试的 `unit` 字段。
- 依赖：`df_terminology` 需要包含 `test` 和 `unit` 映射。
- 相关输出：`VSSTRESU` 与 `VSORRESU` 相同。

## 图示追问策略

图示追问是为了处理这种问题：

```text
能不能用画图的方式展示一下
画个流程图
图示一下
```

这种问题本质上不是问新事实，而是要求把上一轮答案换一种表达形式。

当前策略：

1. 先判断是否包含图示触发词。
2. 如果有历史消息，读取上一轮 assistant 的：
   - `answer_type`
   - `answer_payload`
   - `sources`
3. 不重新检索。
4. 根据上一轮 payload 生成 `diagram` 类型。
5. sources 沿用上一轮来源。

这样可以避免“画图”追问被重新检索到其他相似域，例如 RE 域的 TimePoint FAQ。

### 图示 payload

图示返回结构：

```json
{
  "diagram_type": "flow",
  "title": "VSTPT 字段逻辑图",
  "source_answer_type": "field_logic",
  "nodes": [
    {
      "id": "field",
      "label": "字段: VSTPT",
      "detail": "上一轮字段逻辑答案",
      "kind": "target"
    }
  ],
  "edges": [
    {
      "from": "field",
      "to": "rule1"
    }
  ]
}
```

前端根据 `nodes` 和 `edges` 渲染节点和箭头。

## 前端渲染策略

前端组件在：

```text
src/component/QaWorkbench/index.js
```

根据 `answer_type` 渲染不同结构：

- `explanation`：适用阶段、计算步骤、结果含义、原文依据
- `workflow_summary`：输入来源、预处理、主体转换、时间计算、输出
- `domain_relation`：域角色、直接关系、设计层关系、非主要关系、总结
- `domain_logic`：输入来源、核心逻辑、时间处理、依赖、输出
- `field_logic`：字段定位、计算规则、依赖前置条件、特殊情况、相关输出
- `diagram`：流程图节点和箭头

引用来源通过 `sources` 展示。

## 常见问题排查顺序

以后遇到“答案引用错文档 / 答案跑偏 / 没有检索到”的问题，先按这个顺序查数据，再判断是否改代码。

### 1. 查会话和知识库

确认请求使用的：

- `conversation_id`
- `kb_id`
- `task_id`
- 当前知识库是否 `enabled=True`

### 2. 查目标文档是否存在

例如用户问 `VS域`，要确认当前知识库里有：

```text
VS.md
```

### 3. 查字段是否在 chunk 中

例如：

```sql
select t.file_name, c.chunk_index, substr(c.content, 1, 300)
from document_chunks c
join tasks t on c.task_id = t.id
where upper(t.file_name) = 'VS.MD'
  and upper(c.content) like '%VSORRESU%'
order by c.chunk_index;
```

如果这里没有数据，优先判断：

- 文档是否上传错。
- 是否未运行解析任务。
- 是否入库失败。
- 是否 chunk 切分把字段遗漏了。

### 4. 查引用来源

看 `conversation_messages.sources` 或 `qa_logs.sources_json`。

如果问的是 VS，sources 却来自 RE/TE，通常是：

- 没有进入 `field_logic`。
- 追问被当成新问题重新检索。
- query 改写丢失了域或字段。
- 通用检索没有锁定目标域。

### 5. 决定是否改代码

只有确认数据存在、chunk 存在、知识库选择正确，但答案仍然错，才优先判断代码问题。

## 当前设计边界

1. 检索仍是内存遍历所有候选 chunk，再逐个算相似度。数据量大后需要换成向量数据库或至少加索引。
2. field_logic 目前适合 SEND 域字段规则类问题，不适合开放式业务咨询。
3. diagram 是前端简化流程图，不是复杂拓扑图引擎。
4. 图示追问只复用上一轮答案，不主动补新事实。如果上一轮答案本身不完整，应先重新问清楚字段逻辑。
5. 当前 SQLite 配置存在历史遗留：`app/core/db.py` 使用相对路径 `sqlite:///./test.db`，启动工作目录不同可能导致实际使用不同数据库。正式环境建议改成统一使用 `settings.db_url` 的绝对路径。

## 推荐后续优化

1. 将 `db.py` 改成统一使用 `settings.db_url`，避免工作目录影响数据库路径。
2. 为 `document_chunks` 增加字段级元数据，例如：
   - `domain_code`
   - `field_tokens`
   - `title_path`
   - `section`
3. 入库时提前抽取字段索引，字段问答直接查结构化索引，而不是全文扫描。
4. 增加检索调试接口，返回：
   - 改写 query
   - intent
   - top-k 候选
   - 过滤前后结果
   - 最终 sources
5. diagram 前端后续可以升级成更正式的节点布局，例如 React Flow。
