import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  BarChart3,
  CheckCircle2,
  FileText,
  Loader2,
  Plus,
  RefreshCw,
  Settings,
  Upload
} from "lucide-react";
import { MetricCard, TaskTable, TrendChart } from "@/component";
import { dashboardApi, knowledgeBaseApi, tasksApi } from "@/utils/http";
import { normalizeBackendTask } from "@/utils/task";

function Dashboard() {
  const navigate = useNavigate();
  const [overview, setOverview] = useState(null);
  const [trend, setTrend] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;

    async function loadDashboard() {
      try {
        setLoading(true);
        setError("");
        const [overviewData, trendData, taskData, kbData] = await Promise.all([
          dashboardApi.getOverview(),
          dashboardApi.getTrend(),
          tasksApi.getTasks(),
          knowledgeBaseApi.getAll()
        ]);

        if (!ignore) {
          const kbMap = Object.fromEntries((Array.isArray(kbData) ? kbData : []).map((item) => [item.id, item.name]));
          setOverview(overviewData);
          setTrend(Array.isArray(trendData) ? trendData : []);
          setRecentTasks(
            Array.isArray(taskData)
              ? taskData.slice(0, 5).map((item) => normalizeBackendTask(item, kbMap))
              : []
          );
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || "仪表板接口请求失败");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadDashboard();
    const timer = window.setInterval(loadDashboard, 30000);

    return () => {
      ignore = true;
      window.clearInterval(timer);
    };
  }, []);

  const rate = overview ? `${Math.round((overview.success_rate || 0) * 10000) / 100}%` : "--";
  const metrics = [
    { label: "累计任务", value: overview?.total ?? "--", icon: FileText, tone: "yellow" },
    { label: "排队中", value: overview?.pending ?? "--", icon: RefreshCw, tone: "cyan" },
    { label: "解析中", value: overview?.processing ?? "--", icon: Loader2, tone: "amber" },
    { label: "今日解析", value: overview?.today_count ?? "--", icon: BarChart3, tone: "blue" },
    { label: "成功率", value: rate, icon: CheckCircle2, tone: "green" }
  ];

  return (
    <>
      <h1>概览仪表板</h1>
      {error && <div className="dataStatus"><span>{error}</span></div>}
      <section className="metricsGrid" aria-label="统计数据">
        {metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
      </section>
      <TrendChart trend={trend} />
      <section className="workGrid">
        <div className="panel">
          <div className="panelHead">
            <h2>最近任务</h2>
            <button className="textBtn" type="button" onClick={() => navigate("/documents")}>查看全部</button>
          </div>
          <TaskTable tasks={recentTasks} compact />
        </div>
        <div className="panel">
          <div className="panelHead">
            <h2>快捷操作</h2>
          </div>
          <div className="quickActions">
            <button className="primaryBtn" type="button" onClick={() => navigate("/documents")}><Upload size={17} />上传文档</button>
            <button className="ghostBtn" type="button" onClick={() => navigate("/knowledge")}><Plus size={17} />新建知识库</button>
            <button className="ghostBtn" type="button" onClick={() => navigate("/models")}><Settings size={17} />配置模型</button>
          </div>
        </div>
      </section>
    </>
  );
}

export default Dashboard;
