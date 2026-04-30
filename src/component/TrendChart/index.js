import React from "react";

function formatHour(value) {
  if (!value) return "";
  const date = new Date(value.replace(" ", "T"));
  if (Number.isNaN(date.getTime())) {
    return value.slice(11, 16) || value;
  }
  return date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function TrendChart({ trend = [] }) {
  const bars = trend.map((item) => ({
    time: item.time,
    queued: Number(item.queued || 0),
    success: Number(item.success || 0),
    failed: Number(item.failed || 0)
  }));
  const maxValue = Math.max(5, ...bars.flatMap((bar) => [bar.queued, bar.success, bar.failed]));
  const levels = Array.from({ length: 6 }, (_, index) => Math.round(maxValue - (maxValue / 5) * index));
  const scale = 220 / maxValue;
  const labelStep = Math.max(1, Math.ceil(bars.length / 9));

  return (
    <section className="chartPanel">
      <div className="chartTitle">
        <h2>文档解析趋势</h2>
        <span>过去 24 小时</span>
      </div>
      <div className="legend">
        <span><i className="blue" />入队速率</span>
        <span><i className="green" />解析成功</span>
        <span><i className="red" />解析失败</span>
      </div>
      <div className="chart">
        <div className="yAxis">{levels.map((level) => <span key={level}>{level}</span>)}</div>
        <div className="plot">
          <div className="gridLines" aria-hidden="true">{levels.map((level) => <span key={level} />)}</div>
          <div className="bars">
            {bars.map((bar) => (
              <div className="barGroup" key={bar.time} title={`${bar.time} 入队 ${bar.queued} 成功 ${bar.success} 失败 ${bar.failed}`}>
                <span className="bar blue" style={{ height: `${Math.max(2, bar.queued * scale)}px` }} />
                <span className="bar green" style={{ height: `${Math.max(2, bar.success * scale)}px` }} />
                <span className="bar red" style={{ height: `${Math.max(2, bar.failed * scale)}px` }} />
              </div>
            ))}
          </div>
          <div className="xAxis">
            {bars.filter((_, index) => index % labelStep === 0 || index === bars.length - 1).map((bar) => (
              <span key={bar.time}>{formatHour(bar.time)}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default TrendChart;
