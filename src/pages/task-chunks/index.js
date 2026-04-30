import React, { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, FileText, RotateCw } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { tasksApi } from "@/utils/http";

const PAGE_SIZE = 10;

function normalizeChunkDisplay(content) {
  const raw = content || "";
  const marker = "标题路径:";
  const markerIndex = raw.lastIndexOf(marker);

  if (markerIndex === -1) {
    return {
      titlePath: "",
      content: raw.trim()
    };
  }

  const structuredPart = raw.slice(markerIndex).trim();
  const lines = structuredPart.split("\n");
  const titlePath = lines[0].replace(marker, "").trim();
  const body = lines.slice(1).join("\n").trim();

  return {
    titlePath,
    content: body
  };
}

function TaskChunks() {
  const { taskId } = useParams();
  const [searchParams] = useSearchParams();
  const initialPage = Math.max(1, Number(searchParams.get("page") || 1));
  const targetChunk = searchParams.get("chunk");
  const [task, setTask] = useState(null);
  const [chunks, setChunks] = useState([]);
  const [page, setPage] = useState(initialPage);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [knowledgeCards, setKnowledgeCards] = useState(null);
  const [cardsLoading, setCardsLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadTaskMeta() {
      try {
        setLoading(true);
        setError("");
        const taskData = await tasksApi.getTask(taskId);
        setTask(taskData);
      } catch (err) {
        setError(err.message || "加载 chunks 失败");
      } finally {
        setLoading(false);
      }
    }

    loadTaskMeta();
  }, [taskId]);

  useEffect(() => {
    async function loadSummary() {
      try {
        setSummaryLoading(true);
        const summaryData = await tasksApi.getSummary(taskId);
        setSummary(summaryData);
      } catch (err) {
        setSummary(null);
      } finally {
        setSummaryLoading(false);
      }
    }

    loadSummary();
  }, [taskId]);

  useEffect(() => {
    async function loadKnowledgeCards() {
      try {
        setCardsLoading(true);
        const data = await tasksApi.getKnowledgeCards(taskId);
        setKnowledgeCards(data);
      } catch (err) {
        setKnowledgeCards(null);
      } finally {
        setCardsLoading(false);
      }
    }

    loadKnowledgeCards();
  }, [taskId]);

  useEffect(() => {
    async function loadChunks() {
      try {
        setLoading(true);
        setError("");
        const chunkData = await tasksApi.getChunks(taskId, page, PAGE_SIZE);
        setChunks(Array.isArray(chunkData?.items) ? chunkData.items : []);
        setTotal(Number(chunkData?.total || 0));
      } catch (err) {
        setError(err.message || "加载 chunks 失败");
      } finally {
        setLoading(false);
      }
    }

    loadChunks();
  }, [page, taskId]);

  useEffect(() => {
    if (!chunks.length) return;
    const hash = window.location.hash;
    const elementId = hash ? hash.replace("#", "") : targetChunk ? `chunk-${targetChunk}` : "";
    if (!elementId) return;
    const timer = window.setTimeout(() => {
      document.getElementById(elementId)?.scrollIntoView({ block: "start", behavior: "smooth" });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [chunks, targetChunk]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / PAGE_SIZE)), [total]);

  async function handleRegenerateSummary() {
    try {
      setSummaryLoading(true);
      const summaryData = await tasksApi.regenerateSummary(taskId);
      setSummary(summaryData);
    } catch (err) {
      setError(err.message || "重新生成摘要失败");
    } finally {
      setSummaryLoading(false);
    }
  }

  async function handleRegenerateCards() {
    try {
      setCardsLoading(true);
      const data = await tasksApi.regenerateKnowledgeCards(taskId);
      setKnowledgeCards(data);
    } catch (err) {
      setError(err.message || "重新生成知识卡片失败");
    } finally {
      setCardsLoading(false);
    }
  }

  return (
    <div className="chunksPage">
      <div className="chunksHead">
        <div>
          <Link className="backLink" to="/documents">返回任务列表</Link>
          <h1>{task?.file_name || "任务 Chunks"}</h1>
          <p>{taskId} / {task?.status || "-"} / 共 {total} 个 chunks</p>
        </div>
        {error && <div className="dataStatus"><span>{error}</span></div>}
      </div>

      <section className="panel chunkSummary">
        <div className="detailGrid">
          <div className="detailItem"><span>任务ID</span><strong>{task?.id || taskId}</strong></div>
          <div className="detailItem"><span>文件名</span><strong>{task?.file_name || "-"}</strong></div>
          <div className="detailItem"><span>状态</span><strong>{task?.status || "-"}</strong></div>
          <div className="detailItem detailWide"><span>文件路径</span><strong>{task?.file_path || "-"}</strong></div>
        </div>
      </section>

      <section className="panel chunkSummary">
        <div className="panelHead">
          <h2>文档摘要</h2>
          <button type="button" className="ghostBtn pageBtn" onClick={handleRegenerateSummary} disabled={summaryLoading}>
            <RotateCw size={15} />{summaryLoading ? "生成中..." : "重新生成"}
          </button>
        </div>
        {summary ? (
          <div className="docSummaryBlock">
            <div className="docSummaryText">{summary.summary || "-"}</div>
            <div className="summaryMetaRow">
              <span className={`badge ${summary.status === "success" ? "success" : "failed"}`}>{summary.status}</span>
              {!!summary.keywords?.length && (
                <div className="keywordChips">
                  {summary.keywords.map((item) => <span key={item}>{item}</span>)}
                </div>
              )}
            </div>
            {!!summary.sections?.length && (
              <div className="summarySections">
                {summary.sections.map((section) => (
                  <article className="summarySectionCard" key={section.title}>
                    <strong>{section.title}</strong>
                    <p>{section.desc}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="empty">{summaryLoading ? "正在加载摘要..." : "当前任务还没有文档摘要"}</div>
        )}
      </section>

      <section className="panel chunkSummary">
        <div className="panelHead">
          <h2>知识卡片</h2>
          <button type="button" className="ghostBtn pageBtn" onClick={handleRegenerateCards} disabled={cardsLoading}>
            <RotateCw size={15} />{cardsLoading ? "生成中..." : "重新生成"}
          </button>
        </div>
        {knowledgeCards ? (
          <div className="knowledgeCardsGrid">
            {!!knowledgeCards.cards?.length ? knowledgeCards.cards.map((card) => (
              <article className="knowledgeCardItem" key={`${card.category}-${card.title}`}>
                <div className="knowledgeCardTop">
                  <strong>{card.title}</strong>
                  <span>{card.category}</span>
                </div>
                <p>{card.summary}</p>
                {!!card.details?.length && (
                  <ul>
                    {card.details.map((detail) => <li key={detail}>{detail}</li>)}
                  </ul>
                )}
              </article>
            )) : <div className="empty">当前任务还没有知识卡片</div>}
          </div>
        ) : (
          <div className="empty">{cardsLoading ? "正在加载知识卡片..." : "当前任务还没有知识卡片"}</div>
        )}
      </section>

      <section className="panel">
        <div className="panelHead">
          <h2>Chunks</h2>
          <div className="paginationBar">
            <button type="button" className="ghostBtn pageBtn" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1}>
              <ChevronLeft size={16} />上一页
            </button>
            <span>第 {page} / {totalPages} 页</span>
            <button type="button" className="ghostBtn pageBtn" onClick={() => setPage((value) => Math.min(totalPages, value + 1))} disabled={page === totalPages}>
              下一页<ChevronRight size={16} />
            </button>
          </div>
        </div>

        <div className="chunkList">
          {chunks.map((chunk) => {
            const displayChunk = normalizeChunkDisplay(chunk.content);
            return (
            <article className="chunkCard" id={`chunk-${chunk.chunk_index}`} key={`${chunk.chunk_index}-${chunk.section}`}>
              <div className="chunkMeta">
                <span><FileText size={16} /> Chunk #{chunk.chunk_index}</span>
                <span>Section: {chunk.section || "-"}</span>
                <span>长度: {chunk.length}</span>
                <span>知识库: {chunk.kb_id || "-"}</span>
              </div>
              {displayChunk.titlePath && (
                <div className="chunkPath">标题路径: {displayChunk.titlePath}</div>
              )}
              <div className="chunkContent">{displayChunk.content || "-"}</div>
            </article>
            );
          })}
          {!loading && !chunks.length && <div className="empty">当前任务还没有 chunks</div>}
        </div>
      </section>
    </div>
  );
}

export default TaskChunks;
