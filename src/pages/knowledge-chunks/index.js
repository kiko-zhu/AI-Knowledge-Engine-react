import React, { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, FileText } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { knowledgeBaseApi } from "@/utils/http";

const PAGE_SIZE = 20;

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

function KnowledgeChunks() {
  const { kbId } = useParams();
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadChunks() {
      try {
        setLoading(true);
        setError("");
        const data = await knowledgeBaseApi.getChunks(kbId, page, PAGE_SIZE);
        setResult(data);
      } catch (err) {
        setError(err.message || "知识库切片加载失败");
      } finally {
        setLoading(false);
      }
    }

    loadChunks();
  }, [kbId, page]);

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(Number(result?.total || 0) / PAGE_SIZE)),
    [result]
  );

  return (
    <div className="chunksPage">
      <div className="chunksHead">
        <div>
          <Link className="backLink" to="/knowledge">返回知识库</Link>
          <h1>{result?.kb_name || "知识库切片审查"}</h1>
          <p>{kbId} / 共 {result?.total || 0} 个切片</p>
        </div>
        {error && <div className="dataStatus"><span>{error}</span></div>}
      </div>

      <section className="panel chunkSummary">
        <div className="detailGrid">
          <div className="detailItem"><span>知识库ID</span><strong>{result?.kb_id || kbId}</strong></div>
          <div className="detailItem"><span>知识库名称</span><strong>{result?.kb_name || "-"}</strong></div>
          <div className="detailItem"><span>切片总数</span><strong>{result?.total || 0}</strong></div>
        </div>
      </section>

      <section className="panel">
        <div className="panelHead">
          <h2>知识库切片</h2>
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
          {(result?.items || []).map((chunk) => {
            const displayChunk = normalizeChunkDisplay(chunk.content);
            return (
              <article className="chunkCard" key={`${chunk.task_id}-${chunk.chunk_index}`}>
                <div className="chunkMeta">
                  <span><FileText size={16} /> {chunk.file_name || "-"}</span>
                  <span>Task: {chunk.task_id}</span>
                  <span>Chunk #{chunk.chunk_index}</span>
                  <span>Section: {chunk.section || "-"}</span>
                  <span>长度: {chunk.length}</span>
                </div>
                <div className="chunkPath">文件路径: {chunk.file_path || "-"}</div>
                {displayChunk.titlePath && (
                  <div className="chunkPath">标题路径: {displayChunk.titlePath}</div>
                )}
                <div className="chunkContent">{displayChunk.content || "-"}</div>
              </article>
            );
          })}
          {!loading && !(result?.items || []).length && <div className="empty">当前知识库还没有切片</div>}
        </div>
      </section>
    </div>
  );
}

export default KnowledgeChunks;
