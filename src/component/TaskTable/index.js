import React from "react";
import { FileText, RefreshCw, Trash2 } from "lucide-react";
import { statusMap } from "@/utils/task";

function TaskTable({
  tasks,
  compact = false,
  retryTask,
  removeTask,
  onSelectTask,
  selectedTaskId
}) {
  return (
    <div className="tableWrap">
      <table>
        <thead>
          <tr>
            <th>文件名</th>
            {!compact && <th>文件路径</th>}
            <th>知识库</th>
            <th>状态</th>
            <th>进度</th>
            {!compact && <th>错误原因</th>}
            {!compact && <th>操作</th>}
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr
              key={task.id}
              className={!compact && selectedTaskId === task.id ? "selectedRow" : ""}
              onClick={!compact && onSelectTask ? () => onSelectTask(task) : undefined}
            >
              <td>
                <div className="fileCell">
                  <FileText size={17} />
                  <div>
                    <strong>{task.name}</strong>
                    <span>{task.type} / {task.pages} 页 / {task.createdAt}</span>
                  </div>
                </div>
              </td>
              {!compact && <td><div className="textCell pathCell" title={task.filePath || "-"}>{task.filePath || "-"}</div></td>}
              <td>{task.kb}</td>
              <td><span className={`badge ${statusMap[task.status].tone}`}>{statusMap[task.status].label}</span></td>
              <td>
                <div className="progress"><span style={{ width: `${task.progress}%` }} /></div>
              </td>
              {!compact && <td><div className="textCell errorCell" title={task.errorMessage || "-"}>{task.errorMessage || "-"}</div></td>}
              {!compact && (
                <td>
                  <div className="rowActions">
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        retryTask(task.id);
                      }}
                      disabled={!["pending", "failed"].includes(task.status)}
                    >
                      <RefreshCw size={15} />{task.status === "pending" ? "开始" : "重试"}
                    </button>
                    <button
                      className="dangerBtn"
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation();
                        removeTask(task.id);
                      }}
                    >
                      <Trash2 size={15} />删除
                    </button>
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
      {tasks.length === 0 && <div className="empty">没有匹配的任务</div>}
    </div>
  );
}

export default TaskTable;
