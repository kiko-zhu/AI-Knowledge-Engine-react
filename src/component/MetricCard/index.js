import React from "react";

function MetricCard({ label, value, icon: Icon, tone }) {
  return (
    <article className="metricCard">
      <div className={`metricIcon ${tone}`}>
        <Icon size={21} strokeWidth={1.9} />
      </div>
      <div>
        <div className="metricLabel">{label}</div>
        <div className="metricValue">{value}</div>
      </div>
    </article>
  );
}

export default MetricCard;
