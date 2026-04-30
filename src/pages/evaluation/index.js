import React, { useEffect, useMemo, useState } from "react";
import { BarChart3, MessageSquare, Percent, ThumbsDown, ThumbsUp } from "lucide-react";
import { evaluationApi } from "@/utils/http";

const metricCards = [
  { key: "total_qa", label: "问答总数", icon: MessageSquare, tone: "blue" },
  { key: "feedback_count", label: "反馈总数", icon: BarChart3, tone: "cyan" },
  { key: "helpful_count", label: "有帮助", icon: ThumbsUp, tone: "green" },
  { key: "unhelpful_count", label: "没帮助", icon: ThumbsDown, tone: "amber" }
];

function formatPercent(value) {
  const numeric = Number(value || 0);
  return `${(numeric * 100).toFixed(2)}%`;
}

function getAnswerTypeTone(answerType) {
  switch (answerType) {
    case "list":
      return "blue";
    case "file_spec":
      return "cyan";
    case "explanation":
      return "green";
    case "workflow_summary":
      return "violet";
    case "text":
      return "amber";
    default:
      return "slate";
  }
}

function getHelpfulRateTone(rate) {
  const numeric = Number(rate || 0);
  if (numeric >= 0.7) return "good";
  if (numeric >= 0.4) return "mid";
  return "low";
}

function EvaluationPage() {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;

    async function loadMetrics() {
      try {
        setLoading(true);
        setError("");
        const data = await evaluationApi.getMetrics();
        if (!alive) return;
        setMetrics(data || null);
      } catch (err) {
        if (!alive) return;
        setError(err.message || "评估指标加载失败");
      } finally {
        if (alive) {
          setLoading(false);
        }
      }
    }

    loadMetrics();
    return () => {
      alive = false;
    };
  }, []);

  const answerTypes = useMemo(
    () => (Array.isArray(metrics?.answer_type_breakdown) ? metrics.answer_type_breakdown : []),
    [metrics]
  );
  const answerTypeFeedback = useMemo(
    () => (Array.isArray(metrics?.answer_type_feedback_breakdown) ? metrics.answer_type_feedback_breakdown : []),
    [metrics]
  );
  const answerTypeCatalog = useMemo(
    () => (Array.isArray(metrics?.answer_type_catalog) ? metrics.answer_type_catalog : []),
    [metrics]
  );

  return (
    <>
      <div className="pageHead">
        <div>
          <h1>评估分析</h1>
          <p>查看问答系统的反馈效果和答案类型分布，用于后续优化检索与回答策略。</p>
        </div>
      </div>

      {error && <div className="qaError">{error}</div>}

      <section className="metricsGrid">
        {metricCards.map(({ key, label, icon: Icon, tone }) => (
          <article className="metricCard" key={key}>
            <div className={`metricIcon ${tone}`}>
              <Icon size={20} />
            </div>
            <div>
              <div className="metricLabel">{label}</div>
              <div className="metricValue">
                {loading ? "--" : Number(metrics?.[key] || 0)}
              </div>
            </div>
          </article>
        ))}
        <article className="metricCard">
          <div className="metricIcon yellow">
            <Percent size={20} />
          </div>
          <div>
            <div className="metricLabel">有帮助率</div>
            <div className="metricValue">
              {loading ? "--" : formatPercent(metrics?.helpful_rate)}
            </div>
          </div>
        </article>
      </section>

      <div className="workGrid evaluationGrid">
        <section className="panel">
          <div className="panelHead">
            <h2>答案类型分布</h2>
          </div>
          {!answerTypes.length ? (
            <div className="empty">{loading ? "正在加载..." : "暂无统计数据"}</div>
          ) : (
            <div className="answerTypeList">
              {answerTypes.map((item) => {
                const totalQa = Number(metrics?.total_qa || 0);
                const count = Number(item?.count || 0);
                const ratio = totalQa ? `${((count / totalQa) * 100).toFixed(1)}%` : "0.0%";
                return (
                  <article className="answerTypeItem" key={item.answer_type}>
                    <div className="answerTypeTop">
                      <strong>{item.answer_type || "text"}</strong>
                      <span>{count}</span>
                    </div>
                    <div className="progress answerTypeProgress">
                      <span style={{ width: ratio }} />
                    </div>
                    <div className="answerTypeMeta">占总问答比例：{ratio}</div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panelHead">
            <h2>答案类型说明</h2>
          </div>
          <div className="detailGrid">
            <div className="detailItem detailWide">
              <span>当前类型数量</span>
              <strong>{answerTypeCatalog.length} 种</strong>
            </div>
            {answerTypeCatalog.map((item) => (
              <div className="detailItem detailWide" key={item.answer_type}>
                <span>{item.answer_type}</span>
                <strong>{item.label}：{item.description}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="panel">
          <div className="panelHead">
            <h2>类型级效果</h2>
          </div>
          {!answerTypeFeedback.length ? (
            <div className="empty">{loading ? "正在加载..." : "暂无反馈统计"}</div>
          ) : (
            <div className="tableWrap">
              <table>
                <thead>
                  <tr>
                    <th>答案类型</th>
                    <th>问答数</th>
                    <th>有帮助</th>
                    <th>没帮助</th>
                    <th>反馈数</th>
                    <th>有帮助率</th>
                  </tr>
                </thead>
                <tbody>
                  {answerTypeFeedback.map((item) => (
                    <tr key={item.answer_type}>
                      <td>
                        <span className={`typeBadge ${getAnswerTypeTone(item.answer_type)}`}>
                          {item.answer_type || "text"}
                        </span>
                      </td>
                      <td>
                        <span className="countBadge neutral">{Number(item.total_qa || 0)}</span>
                      </td>
                      <td>
                        <span className="countBadge positive">{Number(item.helpful_count || 0)}</span>
                      </td>
                      <td>
                        <span className="countBadge negative">{Number(item.unhelpful_count || 0)}</span>
                      </td>
                      <td>
                        <span className="countBadge neutral">{Number(item.feedback_count || 0)}</span>
                      </td>
                      <td>
                        <div className="rateCell">
                          <span className={`rateText ${getHelpfulRateTone(item.helpful_rate)}`}>
                            {formatPercent(item.helpful_rate)}
                          </span>
                          <div className="progress evaluationRateProgress">
                            <span
                              className={getHelpfulRateTone(item.helpful_rate)}
                              style={{ width: formatPercent(item.helpful_rate) }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel">
          <div className="panelHead">
            <h2>评估说明</h2>
          </div>
          <div className="detailGrid">
            <div className="detailItem">
              <span>问答总数</span>
              <strong>所有被系统记录下来的 QA 轮次总量。</strong>
            </div>
            <div className="detailItem">
              <span>反馈总数</span>
              <strong>用户点击“有帮助 / 没帮助”的累计次数。</strong>
            </div>
            <div className="detailItem">
              <span>有帮助率</span>
              <strong>有帮助反馈数 / 全部反馈数，用来观察回答质量趋势。</strong>
            </div>
            <div className="detailItem detailWide">
              <span>答案类型分布</span>
              <strong>当前已按 `text / list / file_spec / explanation / workflow_summary / teaching` 记录答案类型，并持续用于类型级效果统计。</strong>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

export default EvaluationPage;
