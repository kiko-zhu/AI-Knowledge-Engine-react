import React, { useEffect, useMemo, useState } from "react";
import { CloudUpload, Play, Search, Square, Upload } from "lucide-react";
import { TaskTable } from "@/component";
import { useStores } from "@/store";
import { knowledgeBaseApi, tasksApi } from "@/utils/http";
import { normalizeBackendTask } from "@/utils/task";

const POLL_INTERVAL = 2000;

function Documents() {
  const { setNotice } = useStores();
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("all");
  const [knowledgeBases, setKnowledgeBases] = useState([]);
  const [kbId, setKbId] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [running, setRunning] = useState(false);
  const [queueRunning, setQueueRunning] = useState(false);
  const [error, setError] = useState("");

  const kbMap = useMemo(
    () => Object.fromEntries(knowledgeBases.map((item) => [item.id, item.name])),
    [knowledgeBases]
  );

  async function loadKnowledgeBases() {
    const data = await knowledgeBaseApi.getAll();
    const items = Array.isArray(data) ? data : [];
    setKnowledgeBases(items);
    setKbId((current) => current || items[0]?.id || "");
    return items;
  }

  async function loadTasks(baseMap = kbMap) {
    try {
      setError("");
      const [data, queueStatus] = await Promise.all([
        tasksApi.getTasks(),
        tasksApi.getQueueStatus()
      ]);
      const nextTasks = Array.isArray(data) ? data.map((item) => normalizeBackendTask(item, baseMap)) : [];
      setTasks(nextTasks);
      setQueueRunning(Boolean(queueStatus?.running));
    } catch (err) {
      setError(err.message || "任务列表获取失败");
    }
  }

  useEffect(() => {
    async function bootstrap() {
      try {
        setLoading(true);
        setError("");
        const bases = await loadKnowledgeBases();
        const baseMapData = Object.fromEntries(bases.map((item) => [item.id, item.name]));
        const [tasksData, queueStatus] = await Promise.all([
          tasksApi.getTasks(),
          tasksApi.getQueueStatus()
        ]);
        const nextTasks = Array.isArray(tasksData) ? tasksData.map((item) => normalizeBackendTask(item, baseMapData)) : [];
        setTasks(nextTasks);
        setQueueRunning(Boolean(queueStatus?.running));
      } catch (err) {
        setError(err.message || "初始化任务页面失败");
      } finally {
        setLoading(false);
      }
    }

    bootstrap();
  }, []);

  useEffect(() => {
    const hasActiveTasks = tasks.some((task) => ["pending", "processing"].includes(task.status));
    if (!hasActiveTasks) {
      return undefined;
    }

    const timer = window.setInterval(() => {
      loadTasks();
    }, POLL_INTERVAL);

    return () => window.clearInterval(timer);
  }, [tasks, kbMap]);

  const filtered = useMemo(() => tasks.filter((task) => {
    const matchesStatus = status === "all" || task.status === status;
    const matchesKeyword = task.name.toLowerCase().includes(keyword.toLowerCase());
    return matchesStatus && matchesKeyword;
  }), [keyword, status, tasks]);

  async function submitUpload(event) {
    event.preventDefault();
    const files = selectedFiles.length ? selectedFiles : [];
    if (!files.length) {
      setNotice("请先选择文件");
      return;
    }

    try {
      setLoading(true);
      setError("");
      const uploadedFiles = await Promise.all(files.map((file) => tasksApi.uploadFile(file)));
      await Promise.all(uploadedFiles.map((uploadedFile) => tasksApi.createTask({
        file_name: uploadedFile.file_name,
        file_path: uploadedFile.file_path,
        knowledge_base_id: kbId
      })));
      setSelectedFiles([]);
      setNotice(`已上传并创建 ${files.length} 个任务`);
      await loadTasks();
    } catch (err) {
      setError(err.message || "上传或创建任务失败");
    } finally {
      setLoading(false);
    }
  }

  async function startQueue() {
    try {
      setRunning(true);
      setError("");
      const result = await tasksApi.startQueue();
      setQueueRunning(true);
      setNotice(result?.msg || "队列启动成功");
      await loadTasks();
    } catch (err) {
      setError(err.message || "解析队列启动失败");
    } finally {
      setRunning(false);
    }
  }

  async function stopQueue() {
    try {
      setRunning(true);
      setError("");
      const result = await tasksApi.stopQueue();
      setQueueRunning(false);
      setNotice(result?.msg || "队列已停止");
      await loadTasks();
    } catch (err) {
      setError(err.message || "停止解析队列失败");
    } finally {
      setRunning(false);
    }
  }

  async function retryTask(id) {
    try {
      setRunning(true);
      setError("");
      await tasksApi.runTask(id);
      setNotice("任务已重新提交");
      await loadTasks();
    } catch (err) {
      setError(err.message || "任务重试失败");
    } finally {
      setRunning(false);
    }
  }

  async function removeTask(id) {
    try {
      setRunning(true);
      setError("");
      const result = await tasksApi.deleteTask(id);
      if (result === true) {
        setNotice("任务已删除");
      } else {
        setNotice("删除请求已提交");
      }
      await loadTasks();
    } catch (err) {
      setError(err.message || "删除任务失败");
    } finally {
      setRunning(false);
    }
  }

  return (
    <>
      <div className="pageHead">
        <div>
          <h1>文档中心</h1>
        </div>
        <div className="queueActions">
          <button className="primaryBtn" type="button" onClick={startQueue} disabled={running || loading || queueRunning}>
            <Play size={17} />{running && !queueRunning ? "启动中..." : "开始解析队列"}
          </button>
          <button className="ghostBtn stopBtn" type="button" onClick={stopQueue} disabled={running || loading || !queueRunning}>
            <Square size={15} />{running && queueRunning ? "停止中..." : "停止解析"}
          </button>
        </div>
      </div>
      {error && <div className="dataStatus"><span>{error}</span></div>}

      <section className="panel uploadPanel">
        <form onSubmit={submitUpload}>
          <label className="dropZone">
            <Upload size={24} />
            <strong>{selectedFiles.length ? `已选择 ${selectedFiles.length} 个文件` : "选择或拖入文档"}</strong>
            <span>支持 PDF、Word、Excel、TXT；提交时会先调用 `/upload` 上传文件，再创建解析任务。</span>
            <input
              type="file"
              multiple
              onChange={(event) => setSelectedFiles(Array.from(event.target.files || []))}
            />
          </label>
          <div className="formRow">
            <label>
              目标知识库
              <select value={kbId} onChange={(event) => setKbId(event.target.value)}>
                {knowledgeBases.map((base) => <option key={base.id} value={base.id}>{base.name}</option>)}
              </select>
            </label>
            <button className="primaryBtn" type="submit" disabled={loading || running || !kbId}>
              <CloudUpload size={17} />加入解析队列
            </button>
          </div>
        </form>
      </section>

      <section className="panel">
        <div className="toolbar">
          <label className="searchBox">
            <Search size={17} />
            <input value={keyword} onChange={(event) => setKeyword(event.target.value)} placeholder="搜索文件名" />
          </label>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            <option value="all">全部状态</option>
            <option value="pending">排队中</option>
            <option value="processing">解析中</option>
            <option value="success">已完成</option>
            <option value="failed">失败</option>
          </select>
        </div>
        <TaskTable
          tasks={filtered}
          retryTask={retryTask}
          removeTask={removeTask}
          onSelectTask={(task) => window.open(`/tasks/${task.id}/chunks`, "_blank", "noopener,noreferrer")}
        />
      </section>
    </>
  );
}

export default Documents;
