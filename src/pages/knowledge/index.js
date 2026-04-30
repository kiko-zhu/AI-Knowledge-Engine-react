import React, { useEffect, useState } from "react";
import { Database, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useStores } from "@/store";
import { knowledgeBaseApi } from "@/utils/http";

function Knowledge() {
  const { setNotice } = useStores();
  const [bases, setBases] = useState([]);
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadStats();
  }, []);

  async function loadStats() {
    try {
      setLoading(true);
      setError("");
      const data = await knowledgeBaseApi.getStats();
      const items = Array.isArray(data) ? data : [];
      setBases(items);
    } catch (err) {
      setError(err.message || "知识库统计加载失败");
    } finally {
      setLoading(false);
    }
  }

  async function toggleBaseEnabled(base) {
    try {
      setTogglingId(base.id);
      setError("");
      const nextEnabled = !base.enabled;
      await knowledgeBaseApi.updateEnabled(base.id, nextEnabled);
      setBases((items) => items.map((item) => (
        item.id === base.id ? { ...item, enabled: nextEnabled } : item
      )));
      setNotice(nextEnabled ? "知识库已启用" : "知识库已停用");
    } catch (err) {
      setError(err.message || "知识库状态更新失败");
    } finally {
      setTogglingId("");
    }
  }

  async function addBase(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError("请输入知识库名称");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      await knowledgeBaseApi.create({
        name: name.trim(),
        description: desc.trim() || "未填写描述"
      });
      setName("");
      setDesc("");
      setNotice("知识库已创建");
      await loadStats();
    } catch (err) {
      setError(err.message || "创建知识库失败");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <div className="pageHead">
        <div>
          <h1>知识库</h1>
        </div>
      </div>
      {error && <div className="dataStatus"><span>{error}</span></div>}
      <section className="workGrid">
        <form className="panel sideForm" onSubmit={addBase}>
          <h2>新建知识库</h2>
          <label>名称<input value={name} onChange={(event) => setName(event.target.value)} placeholder="例如：客户资料库" /></label>
          <label>描述<textarea value={desc} onChange={(event) => setDesc(event.target.value)} placeholder="这个知识库保存哪些资料" /></label>
          <button className="primaryBtn" type="submit" disabled={loading || submitting}>
            <Plus size={17} />{submitting ? "创建中..." : "创建"}
          </button>
        </form>
        <section className="cardsGrid">
          {bases.map((base) => (
            <article className="kbCard" key={base.id}>
              <div className="cardTop">
                <Database size={20} />
                <label className="switch">
                  <input
                    type="checkbox"
                    checked={base.enabled ?? true}
                    disabled={togglingId === base.id}
                    onChange={() => toggleBaseEnabled(base)}
                  />
                  <span />
                </label>
              </div>
              <h3>{base.name}</h3>
              <p>{base.description || "未填写描述"}</p>
              <div className="cardStats">
                <Link className="cardStatLink" to={`/knowledge/${base.id}/documents`}>{base.document_count} 文档</Link>
                <Link className="cardStatLink" to={`/knowledge/${base.id}/chunks`}>{base.chunk_count} 切片</Link>
              </div>
            </article>
          ))}
          {!loading && bases.length === 0 && <div className="empty">还没有知识库</div>}
        </section>
      </section>
    </>
  );
}

export default Knowledge;
