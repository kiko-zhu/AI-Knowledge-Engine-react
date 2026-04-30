import React, { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, FileText } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { knowledgeBaseApi } from "@/utils/http";
import { statusMap } from "@/utils/task";

const PAGE_SIZE = 20;

function KnowledgeDocuments() {
  const { kbId } = useParams();
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDocuments() {
      try {
        setLoading(true);
        setError("");
        const data = await knowledgeBaseApi.getDocuments(kbId, page, PAGE_SIZE);
        setResult(data);
      } catch (err) {
        setError(err.message || "知识库文档加载失败");
      } finally {
        setLoading(false);
      }
    }

    loadDocuments();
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
          <h1>{result?.kb_name || "知识库文档"}</h1>
          <p>{kbId} / 共 {result?.total || 0} 个文档</p>
        </div>
        {error && <div className="dataStatus"><span>{error}</span></div>}
      </div>

      <section className="panel chunkSummary">
        <div className="detailGrid">
          <div className="detailItem"><span>知识库ID</span><strong>{result?.kb_id || kbId}</strong></div>
          <div className="detailItem"><span>知识库名称</span><strong>{result?.kb_name || "-"}</strong></div>
          <div className="detailItem"><span>文档总数</span><strong>{result?.total || 0}</strong></div>
        </div>
      </section>

      <section className="panel">
        <div className="panelHead">
          <h2>知识库文档</h2>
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

        <div className="docList">
          {(result?.items || []).map((doc) => (
            <article className="docItem" key={doc.task_id}>
              <FileText size={20} />
              <div>
                <h3>{doc.file_name || "-"}</h3>
                <p>{doc.file_path || "-"}</p>
                <p>{doc.chunk_count} 个切片 / 进度 {doc.progress}%</p>
              </div>
              <span className={`badge ${statusMap[doc.status]?.tone || "queued"}`}>{statusMap[doc.status]?.label || doc.status}</span>
            </article>
          ))}
          {!loading && !(result?.items || []).length && <div className="empty">当前知识库还没有文档</div>}
        </div>
      </section>
    </div>
  );
}

export default KnowledgeDocuments;
