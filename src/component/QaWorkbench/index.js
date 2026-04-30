import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  Bot,
  CalendarDays,
  Database,
  ExternalLink,
  FolderKanban,
  MessageSquare,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Workflow,
  X
} from "lucide-react";
import { conversationsApi, evaluationApi, knowledgeBaseApi } from "@/utils/http";
import { useStoredState } from "@/utils/storage";

const sectionIconMap = {
  适用阶段: CalendarDays,
  计算步骤: Workflow,
  结果含义: Sparkles,
  原文依据: FolderKanban,
  域角色: Database,
  直接关系: Workflow,
  设计层关系: ShieldCheck,
  非主要关系: FolderKanban,
  总结: Sparkles,
  输入来源: Database,
  数据整理与预处理: Sparkles,
  主体转换: Workflow,
  时间与阶段计算: CalendarDays,
  特殊处理: ShieldCheck,
  补充数据集: FolderKanban,
  输出结果: Send,
  核心逻辑: Workflow,
  时间与时间点处理: CalendarDays,
  依赖关系: ShieldCheck,
  字段定位: Database,
  "计算/处理规则": Workflow,
  "依赖字段与前置条件": ShieldCheck,
  特殊情况: Sparkles,
  相关输出: Send
};

function buildChunkLink(source) {
  const taskId = source?.task_id || source?.taskId;
  if (!taskId) return "#";

  const chunkIndex = Number(source.chunk_index ?? source.chunkIndex ?? 0);
  const page = Math.max(1, Math.floor(chunkIndex / 10) + 1);
  return `/tasks/${taskId}/chunks?page=${page}#chunk-${chunkIndex}`;
}

function renderStructuredSection(section) {
  if (section.title === "计算步骤") {
    return (
      <ol className="qaStructuredList">
        {section.items.map((item, index) => (
          <li key={`${section.title}-${index}`}>{item.replace(/^\d+\.\s*/, "")}</li>
        ))}
      </ol>
    );
  }

  if (section.title === "原文依据") {
    return (
      <ul className="qaStructuredList evidence">
        {section.items.map((item, index) => (
          <li key={`${section.title}-${index}`}>{item.replace(/^-\s*/, "")}</li>
        ))}
      </ul>
    );
  }

  if ([
    "输入来源",
    "数据整理与预处理",
    "主体转换",
    "时间与阶段计算",
    "特殊处理",
    "补充数据集",
    "输出结果",
    "直接关系",
    "设计层关系",
    "非主要关系"
  ].includes(section.title)) {
    return (
      <ul className="qaStructuredList">
        {section.items.map((item, index) => (
          <li key={`${section.title}-${index}`}>{item}</li>
        ))}
      </ul>
    );
  }

  return (
    <div className="qaStructuredText">
      {section.items.map((item, index) => (
        <p key={`${section.title}-${index}`}>{item}</p>
      ))}
    </div>
  );
}

function buildExplanationSections(payload) {
  if (!payload || typeof payload !== "object") {
    return [];
  }

  const sections = [];
  const applicableStage = String(payload.applicable_stage || "").trim();
  if (applicableStage) {
    sections.push({ title: "适用阶段", items: [applicableStage] });
  }

  const steps = Array.isArray(payload.calculation_steps)
    ? payload.calculation_steps.map((item) => String(item || "").trim()).filter(Boolean)
    : [];
  if (steps.length) {
    sections.push({ title: "计算步骤", items: steps });
  }

  const resultMeaning = String(payload.result_meaning || "").trim();
  if (resultMeaning) {
    sections.push({ title: "结果含义", items: [resultMeaning] });
  }

  const evidence = Array.isArray(payload.evidence)
    ? payload.evidence.map((item) => String(item || "").trim()).filter(Boolean)
    : [];
  if (evidence.length) {
    sections.push({ title: "原文依据", items: evidence });
  }

  return sections;
}

function buildWorkflowSections(payload) {
  if (!payload || typeof payload !== "object") {
    return [];
  }

  const fields = [
    ["input_sources", "输入来源"],
    ["preprocessing", "数据整理与预处理"],
    ["main_conversion", "主体转换"],
    ["time_and_stage_calculation", "时间与阶段计算"],
    ["special_handling", "特殊处理"],
    ["supplemental_outputs", "补充数据集"],
    ["final_outputs", "输出结果"]
  ];

  const sections = [];
  fields.forEach(([key, title]) => {
    const items = Array.isArray(payload[key])
      ? payload[key].map((item) => String(item || "").trim()).filter(Boolean)
      : [];
    if (items.length) {
      sections.push({ title, items });
    }
  });

  return sections;
}

function buildDomainRelationSections(payload) {
  if (!payload || typeof payload !== "object") {
    return [];
  }

  const sections = [];
  const domainRole = String(payload.domain_role || "").trim();
  if (domainRole) {
    sections.push({ title: "域角色", items: [domainRole] });
  }

  const fields = [
    ["direct_relations", "直接关系"],
    ["design_relations", "设计层关系"],
    ["non_primary_relations", "非主要关系"]
  ];

  fields.forEach(([key, title]) => {
    const items = Array.isArray(payload[key])
      ? payload[key].map((item) => String(item || "").trim()).filter(Boolean)
      : [];
    if (items.length) {
      sections.push({ title, items });
    }
  });

  const conclusion = String(payload.relation_conclusion || "").trim();
  if (conclusion) {
    sections.push({ title: "总结", items: [conclusion] });
  }

  return sections;
}

function buildDomainLogicSections(payload) {
  if (!payload || typeof payload !== "object") {
    return [];
  }

  const sections = [];
  const domainRole = String(payload.domain_role || "").trim();
  if (domainRole) {
    sections.push({ title: "域角色", items: [domainRole] });
  }

  const fields = [
    ["input_sources", "输入来源"],
    ["core_logic", "核心逻辑"],
    ["time_point_logic", "时间与时间点处理"],
    ["dependencies", "依赖关系"],
    ["outputs", "输出结果"]
  ];

  fields.forEach(([key, title]) => {
    const items = Array.isArray(payload[key])
      ? payload[key].map((item) => String(item || "").trim()).filter(Boolean)
      : [];
    if (items.length) {
      sections.push({ title, items });
    }
  });

  return sections;
}

function DiagramContent({ payload }) {
  const nodes = Array.isArray(payload?.nodes) ? payload.nodes : [];
  const edges = Array.isArray(payload?.edges) ? payload.edges : [];
  const edgeMap = new Map(edges.map((edge) => [edge.from, edge.to]));

  if (!nodes.length) {
    return null;
  }

  return (
    <div className="qaDiagram">
      {payload?.title && <div className="qaDiagramTitle">{payload.title}</div>}
      <div className="qaDiagramFlow">
        {nodes.map((node, index) => {
          const hasNext = edgeMap.has(node.id) || index < nodes.length - 1;
          return (
            <React.Fragment key={node.id || `${node.label}-${index}`}>
              <div className={`qaDiagramNode ${node.kind || "step"}`}>
                <span className="qaDiagramIndex">{index + 1}</span>
                <div>
                  <strong>{node.label}</strong>
                  {node.detail && <p>{node.detail}</p>}
                </div>
              </div>
              {hasNext && index < nodes.length - 1 && (
                <div className="qaDiagramArrow" aria-hidden="true">
                  ↓
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

function MessageContent({ content, answerType, answerPayload }) {
  const structured = useMemo(() => {
    if (answerType === "diagram") {
      return [];
    }
    if (answerType === "explanation") {
      return buildExplanationSections(answerPayload);
    }
    if (answerType === "workflow_summary") {
      return buildWorkflowSections(answerPayload);
    }
  if (answerType === "domain_relation") {
      return buildDomainRelationSections(answerPayload);
    }
    if (answerType === "domain_logic") {
      return buildDomainLogicSections(answerPayload);
    }
    if (answerType === "field_logic") {
      return buildDomainLogicSections({
        domain_role: answerPayload?.field_name,
        input_sources: [],
        core_logic: answerPayload?.calculation_rules || [],
        time_point_logic: answerPayload?.dependencies || [],
        dependencies: answerPayload?.special_cases || [],
        outputs: answerPayload?.related_outputs || []
      }).map((section) => {
        const titleMap = {
          域角色: "字段定位",
          核心逻辑: "计算/处理规则",
          "时间与时间点处理": "依赖字段与前置条件",
          依赖关系: "特殊情况",
          输出结果: "相关输出"
        };
        return { ...section, title: titleMap[section.title] || section.title };
      });
    }
    return [];
  }, [answerPayload, answerType]);

  if (answerType === "diagram") {
    return <DiagramContent payload={answerPayload} />;
  }

  if (!structured.length) {
    return <div className="qaBubbleText">{content}</div>;
  }

  return (
    <div className="qaStructuredAnswer">
      {structured.map((section) => (
        <section className="qaStructuredSection" key={section.title}>
          <div className="qaStructuredHead">
            {(() => {
              const Icon = sectionIconMap[section.title] || Sparkles;
              return (
                <span className="qaStructuredIcon">
                  <Icon size={15} />
                </span>
              );
            })()}
            <h4>{section.title}</h4>
          </div>
          {renderStructuredSection(section)}
        </section>
      ))}
    </div>
  );
}

function QaWorkbench({
  appConfig,
  setNotice,
  title,
  description,
  publicMode = false,
  showTopK = true,
  defaultQuery = ""
}) {
  const [knowledgeBases, setKnowledgeBases] = useState([]);
  const kbStorageKey = publicMode ? "kiko-public-qa-kb-id" : "kiko-qa-kb-id";
  const [kbId, setKbId] = useStoredState(kbStorageKey, "");
  const [query, setQuery] = useState(defaultQuery);
  const [topK, setTopK] = useState(5);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [messages, setMessages] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [conversationId, setConversationId] = useState("");
  const [sourceModal, setSourceModal] = useState(null);
  const [feedbackMap, setFeedbackMap] = useState({});
  const [showScrollToBottom, setShowScrollToBottom] = useState(false);
  const conversationRef = useRef(null);

  useEffect(() => {
    async function loadInitialData() {
      try {
        const [baseData, conversationData] = await Promise.all([
          knowledgeBaseApi.getAll(),
          conversationsApi.list()
        ]);
        const items = Array.isArray(baseData) ? baseData : [];
        const conversationItems = Array.isArray(conversationData) ? conversationData : [];
        setKnowledgeBases(items);
        setConversations(conversationItems);
        if (conversationItems.length) {
          setConversationId(conversationItems[0].id);
        }
      } catch (err) {
        setError(err.message || "知识库加载失败");
      }
    }

    loadInitialData();
  }, []);

  useEffect(() => {
    if (!knowledgeBases.length) return;
    const matched = knowledgeBases.find((item) => item.name === appConfig.base);
    setKbId((current) => {
      const currentExists = knowledgeBases.some((item) => item.id === current);
      if (current && currentExists) {
        return current;
      }
      return matched?.id || knowledgeBases[0].id || "";
    });
  }, [appConfig.base, knowledgeBases]);

  const selectedBaseName = useMemo(
    () => knowledgeBases.find((item) => item.id === kbId)?.name || "-",
    [kbId, knowledgeBases]
  );

  useEffect(() => {
    async function loadConversationMessages() {
      if (!conversationId) {
        setMessages([]);
        return;
      }

      try {
        const response = await conversationsApi.getMessages(conversationId);
        setMessages(Array.isArray(response?.messages) ? response.messages : []);
      } catch (err) {
        setError(err.message || "会话消息加载失败");
      }
    }

    loadConversationMessages();
  }, [conversationId]);

  useEffect(() => {
    if (!conversationRef.current) {
      return;
    }

    conversationRef.current.scrollTop = conversationRef.current.scrollHeight;
    setShowScrollToBottom(false);
  }, [messages]);

  function handleConversationScroll() {
    const element = conversationRef.current;
    if (!element) {
      return;
    }

    const distanceToBottom = element.scrollHeight - element.scrollTop - element.clientHeight;
    setShowScrollToBottom(distanceToBottom > 160);
  }

  function scrollToLatestMessage() {
    const element = conversationRef.current;
    if (!element) {
      return;
    }

    element.scrollTo({
      top: element.scrollHeight,
      behavior: "smooth"
    });
    setShowScrollToBottom(false);
  }

  async function refreshConversations(targetId) {
    const items = await conversationsApi.list();
    const conversationItems = Array.isArray(items) ? items : [];
    setConversations(conversationItems);
    if (targetId) {
      setConversationId(targetId);
    } else if (!conversationId && conversationItems.length) {
      setConversationId(conversationItems[0].id);
    }
  }

  async function handleCreateConversation() {
    try {
      setError("");
      const conversation = await conversationsApi.create({
        title: "",
        kb_id: kbId || null,
        tone: appConfig.tone
      });
      await refreshConversations(conversation.id);
      setMessages([]);
      setNotice?.("已新建会话");
    } catch (err) {
      setError(err.message || "新建会话失败");
    }
  }

  async function handleAsk(event) {
    event.preventDefault();
    if (!query.trim()) {
      setError("请输入问题");
      return;
    }

    const currentQuery = query.trim();
    const requestId = `req-${Date.now()}`;
    let activeConversationId = conversationId;

    setMessages((items) => [
      ...items,
      { id: `${requestId}-user`, role: "user", content: currentQuery, sources: [] },
      { id: `${requestId}-assistant`, role: "assistant", content: "正在检索并生成回答...", sources: [], pending: true }
    ]);
    setQuery("");

    try {
      setLoading(true);
      setError("");
      if (!activeConversationId) {
        const conversation = await conversationsApi.create({
          title: "",
          kb_id: kbId || null,
          tone: appConfig.tone
        });
        activeConversationId = conversation.id;
        setConversationId(conversation.id);
      }

      const response = await conversationsApi.sendMessage(activeConversationId, {
        content: currentQuery,
        kb_id: kbId || null,
        tone: appConfig.tone,
        top_k: Number(topK)
      });

      setMessages((items) => items.map((item) => {
        if (item.id === `${requestId}-user`) {
          return response.user_message || item;
        }
        if (item.id === `${requestId}-assistant`) {
          return response.assistant_message || item;
        }
        return item;
      }));
      await refreshConversations(activeConversationId);
      setNotice?.("问答结果已更新");
    } catch (err) {
      const message = err.message || "问答请求失败";
      setError(message);
      setMessages((items) => items.map((item) => (
        item.id === `${requestId}-assistant`
          ? {
              ...item,
              content: message,
              sources: [],
              pending: false,
              failed: true
            }
          : item
      )));
    } finally {
      setLoading(false);
    }
  }

  function handleComposerKeyDown(event) {
    if (
      event.key !== "Enter" ||
      event.shiftKey ||
      event.nativeEvent.isComposing ||
      loading ||
      !query.trim()
    ) {
      return;
    }

    event.preventDefault();
    handleAsk(event);
  }

  async function handleFeedback(messageId, rating) {
    try {
      await evaluationApi.submitFeedback(messageId, { rating });
      setFeedbackMap((items) => ({ ...items, [messageId]: rating }));
      setNotice?.("反馈已记录");
    } catch (err) {
      setError(err.message || "提交反馈失败");
    }
  }

  return (
    <>
      <div className="pageHead">
        <div>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
      </div>

      <div className={`qaChatLayout${publicMode ? " publicQaLayout" : ""}`}>
        <section className="panel qaChatPanel">
          <div className="qaChatHead">
            <div className="qaMeta">
              <span className="qaMetaPill"><Database size={15} />知识库：{selectedBaseName}</span>
              <span className="qaMetaPill"><ShieldCheck size={15} />风格：{appConfig.tone}</span>
            </div>
          </div>

          {error && <div className="qaError">{error}</div>}

          <div className="qaConversation" ref={conversationRef} onScroll={handleConversationScroll}>
            {!messages.length && (
              <div className="qaPlaceholder">
                <MessageSquare size={20} />
                <span>{appConfig.welcome}</span>
              </div>
            )}

            {messages.map((message) => (
              <article className={`qaBubbleRow ${message.role === "user" ? "user" : "assistant"}`} key={message.id}>
                <div className={`qaBubble ${message.role === "user" ? "user" : "assistant"}${message.failed ? " failed" : ""}`}>
                  <div className={`qaBubbleLabel${message.role === "assistant" ? " assistant" : ""}`}>
                    {message.role === "assistant" && (
                      <span className="qaBubbleLabelIcon" aria-hidden="true">
                        <Bot size={13} />
                      </span>
                    )}
                    <span>{message.role === "user" ? "用户" : appConfig.name}</span>
                  </div>
                  <MessageContent
                    content={message.content}
                    answerType={message.answer_type || message.answerType}
                    answerPayload={message.answer_payload || message.answerPayload}
                  />
                  {message.role === "assistant" && !!message.sources?.length && (
                    <button
                      type="button"
                      className="sourceTrigger"
                      onClick={() => setSourceModal({
                        title: "答案引用来源",
                        appName: appConfig.name,
                        sources: message.sources
                      })}
                    >
                      答案引用来源（{message.sources.length}）
                    </button>
                  )}
                  {message.role === "assistant" && message.id && !message.pending && (
                    <div className="feedbackRow">
                      <button
                        type="button"
                        className={`feedbackBtn${feedbackMap[message.id] === "helpful" ? " active" : ""}`}
                        onClick={() => handleFeedback(message.id, "helpful")}
                      >
                        <ThumbsUp size={14} />有帮助
                      </button>
                      <button
                        type="button"
                        className={`feedbackBtn${feedbackMap[message.id] === "unhelpful" ? " active" : ""}`}
                        onClick={() => handleFeedback(message.id, "unhelpful")}
                      >
                        <ThumbsDown size={14} />没帮助
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>

          {showScrollToBottom && (
            <button
              type="button"
              className="qaScrollToBottom"
              onClick={scrollToLatestMessage}
              aria-label="回到最新消息"
              title="回到最新消息"
            >
              <ArrowDown size={20} />
            </button>
          )}

          <form className="qaComposer" onSubmit={handleAsk}>
            <textarea
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={handleComposerKeyDown}
              placeholder="输入问题，例如：关键逻辑有哪些？"
            />
            <div className="qaComposerFoot">
              <div className="qaComposerHint">Shift + Enter 换行，Enter 发送</div>
              <button className="qaSendBtn" type="submit" disabled={loading}>
                <Send size={16} />{loading ? "生成中..." : "发送"}
              </button>
            </div>
          </form>
        </section>

        <aside className="panel qaConfigPanel">
          <div className="qaConfigCard qaConfigHero">
            <div className="qaConfigHead">
              <div className="qaConfigTitle">
                <span className="qaConfigAvatar">
                  <Bot size={16} />
                </span>
                <strong>{appConfig.name}</strong>
              </div>
              <span className="badge parsing">{appConfig.tone}</span>
            </div>
            <p>{appConfig.welcome}</p>
            <div className="qaHeroBot" aria-hidden="true">
              <Bot size={48} />
            </div>
          </div>
          <div className="panelHead">
            <h2>配置</h2>
            <button type="button" className="ghostBtn qaNewConversationBtn" onClick={handleCreateConversation}>
              <Plus size={16} />新建会话
            </button>
          </div>
          <div className="qaForm">
            <label>
              目标知识库
              <select value={kbId} onChange={(event) => setKbId(event.target.value)}>
                {knowledgeBases.map((base) => (
                  <option key={base.id} value={base.id}>{base.name}</option>
                ))}
              </select>
            </label>
            {showTopK && (
              <label>
                检索数量
                <select value={topK} onChange={(event) => setTopK(Number(event.target.value))}>
                  {[3, 5, 8].map((value) => <option key={value} value={value}>{value}</option>)}
                </select>
              </label>
            )}
            <div className="qaConfigSummary">
              <div className="detailItem">
                <span className="qaSummaryLabel"><Database size={14} />当前知识库</span>
                <strong>{selectedBaseName}</strong>
              </div>
              <div className="detailItem">
                <span className="qaSummaryLabel"><ShieldCheck size={14} />回答风格</span>
                <strong>{appConfig.tone}</strong>
              </div>
            </div>
            <div className="qaSessionList">
              <div className="qaSessionTitle">会话列表</div>
              <div className="qaSessionItems">
                {conversations.map((conversation) => (
                  <button
                    key={conversation.id}
                    type="button"
                    className={`qaSessionItem${conversation.id === conversationId ? " active" : ""}`}
                    onClick={() => setConversationId(conversation.id)}
                  >
                    <strong>{conversation.title || "新会话"}</strong>
                    <span>{conversation.last_message || "暂无消息"}</span>
                  </button>
                ))}
                {!conversations.length && <div className="empty">还没有会话记录</div>}
              </div>
            </div>
          </div>
        </aside>
      </div>

      {sourceModal && (
        <div className="sourceModalOverlay" role="presentation" onClick={() => setSourceModal(null)}>
          <div className="sourceModal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <div className="sourceModalHead">
              <div>
                <h2>{sourceModal.title}</h2>
                <p>{sourceModal.appName} / 共 {sourceModal.sources.length} 条引用</p>
              </div>
              <button type="button" className="iconBtn" onClick={() => setSourceModal(null)} aria-label="关闭来源弹框">
                <X size={18} />
              </button>
            </div>
            <div className="sourceModalBody">
              {sourceModal.sources.map((source, index) => (
                <a
                  className="qaSourceCard"
                  href={buildChunkLink(source)}
                  key={`${source.task_id || "task"}-${source.chunk_index || index}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  <div className="qaSourceTop">
                    <strong>{source.file_name || "未知文件"}</strong>
                    <span><ExternalLink size={14} />查看 chunk</span>
                  </div>
                  <div className="qaSourceMeta">
                    <span>章节：{source.section || "-"}</span>
                    <span>Chunk #{source.chunk_index ?? "-"}</span>
                    <span>Score：{typeof source.score === "number" ? source.score.toFixed(3) : "-"}</span>
                  </div>
                  <p>{source.snippet || "-"}</p>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default QaWorkbench;
