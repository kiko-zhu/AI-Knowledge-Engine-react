import React, { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { useStores } from "@/store";
import { knowledgeBaseApi, tasksApi } from "@/utils/http";

const PAGE_SIZE = 20;

function Management() {
  const { setNotice } = useStores();
  const [documents, setDocuments] = useState([]);
  const [knowledgeBases, setKnowledgeBases] = useState([]);
  const [selectedKbId, setSelectedKbId] = useState("all");
  const [keyword, setKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [removingId, setRemovingId] = useState("");
  const [error, setError] = useState("");

  const kbMap = useMemo(
    () => Object.fromEntries(knowledgeBases.map((item) => [item.id, item.name])),
    [knowledgeBases]
  );

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / PAGE_SIZE)), [total]);

  useEffect(() => {
    loadDocuments();
  }, [page, selectedKbId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      loadDocuments({ forceKeyword: keyword, forcePage: 1 });
    }, 300);

    return () => window.clearTimeout(timer);
  }, [keyword]);

  async function loadDocuments({ forceKeyword, forcePage, forceKbId } = {}) {
    try {
      setLoading(true);
      setError("");
      const [documentData, kbData] = await Promise.all([
        tasksApi.getManagedDocuments({
          kbId: (forceKbId ?? selectedKbId) === "all" ? "" : (forceKbId ?? selectedKbId),
          keyword: (forceKeyword ?? keyword).trim(),
          page: forcePage ?? page,
          pageSize: PAGE_SIZE
        }),
        knowledgeBaseApi.getAll()
      ]);
      setDocuments(Array.isArray(documentData?.items) ? documentData.items : []);
      setTotal(Number(documentData?.total || 0));
      setKnowledgeBases(Array.isArray(kbData) ? kbData : []);
    } catch (err) {
      setError(err.message || "文档管理列表加载失败");
    } finally {
      setLoading(false);
    }
  }

  async function removeDocument(taskId) {
    const confirmed = window.confirm("下线后该文档将从任务列表和文档管理中移除，是否继续？");
    if (!confirmed) {
      return;
    }

    try {
      setRemovingId(taskId);
      setError("");
      await tasksApi.deleteTask(taskId);
      setNotice("文档已下线");
      await loadDocuments();
    } catch (err) {
      setError(err.message || "下线文档失败");
    } finally {
      setRemovingId("");
    }
  }

  return (
    <>
      <div className="pageHead">
        <div>
          <h1>文档管理</h1>
          <p>管理已完成解析的文档。</p>
        </div>
      </div>
      {error && <div className="dataStatus"><span>{error}</span></div>}
      <section className="panel">
        <div className="panelHead">
          <h2>已完成文档</h2>
          <div className="managementFilters">
            <input
              className="managementSearch"
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="搜索文件名"
            />
            <select className="managementFilter" value={selectedKbId} onChange={(event) => {
              setSelectedKbId(event.target.value);
              setPage(1);
            }}>
              <option value="all">全部知识库</option>
              {knowledgeBases.map((kb) => (
                <option key={kb.id} value={kb.id}>{kb.name}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="paginationBar managementPagination">
          <button type="button" className="ghostBtn pageBtn" onClick={() => setPage((value) => Math.max(1, value - 1))} disabled={page === 1 || loading}>
            <ChevronLeft size={16} />上一页
          </button>
          <span>第 {page} / {totalPages} 页，共 {total} 条</span>
          <button type="button" className="ghostBtn pageBtn" onClick={() => setPage((value) => Math.min(totalPages, value + 1))} disabled={page === totalPages || loading}>
            下一页<ChevronRight size={16} />
          </button>
        </div>
        <div className="docList">
          {documents.map((doc) => (
            <article className="docItem" key={doc.task_id}>
              <FileText size={20} />
              <div>
                <h3>{doc.file_name}</h3>
                <p>{kbMap[doc.knowledge_base_id] || doc.knowledge_base_id || "-"} / {doc.chunk_count} 个切片 / 进度 {doc.progress}%</p>
                <p>{doc.file_path || "-"}</p>
              </div>
              <div className="managementActions">
                <Link className="ghostBtn docViewBtn" to={`/tasks/${doc.task_id}/chunks`} target="_blank" rel="noreferrer">
                  <ExternalLink size={15} />查看切片
                </Link>
                <button className="dangerBtn" type="button" disabled={removingId === doc.task_id} onClick={() => removeDocument(doc.task_id)}>
                  {removingId === doc.task_id ? "下线中" : "下线"}
                </button>
              </div>
            </article>
          ))}
          {!loading && !documents.length && <div className="empty">当前筛选条件下没有已完成解析的文档</div>}
        </div>
      </section>
    </>
  );
}

export default Management;
