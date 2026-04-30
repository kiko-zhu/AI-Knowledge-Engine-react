export const statusMap = {
  queued: { label: "排队中", tone: "queued" },
  parsing: { label: "解析中", tone: "parsing" },
  success: { label: "已完成", tone: "success" },
  failed: { label: "失败", tone: "failed" },
  pending: { label: "排队中", tone: "queued" },
  processing: { label: "解析中", tone: "parsing" }
};

export function createTaskFromFile(file, kb) {
  const ext = file.name.split(".").pop()?.toUpperCase() || "PDF";

  return {
    id: Date.now() + Math.random(),
    name: file.name,
    type: ext,
    kb,
    status: "queued",
    progress: 0,
    pages: Math.max(1, Math.round((file.size || 18000) / 9000)),
    createdAt: new Date().toLocaleTimeString("zh-CN", {
      hour: "2-digit",
      minute: "2-digit"
    }),
    chunks: 0
  };
}

export function getTaskProgress(status) {
  if (status === "success") return 100;
  if (status === "processing") return 55;
  if (status === "failed") return 72;
  return 0;
}

export function normalizeBackendTask(task, kbMap = {}) {
  const fileName = task.file_name || "-";
  const ext = fileName.includes(".") ? fileName.split(".").pop().toUpperCase() : "FILE";
  const createdAt = task.created_at
    ? new Date(task.created_at).toLocaleTimeString("zh-CN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: false
      })
    : "--:--";

  return {
      id: task.id,
      name: fileName,
      type: ext,
      kb: kbMap[task.knowledge_base_id] || task.knowledge_base_id || "默认知识库",
      kbId: task.knowledge_base_id || "",
      status: task.status,
      progress: typeof task.progress === "number" ? task.progress : getTaskProgress(task.status),
      pages: 0,
    createdAt,
    chunks: 0,
    filePath: task.file_path,
    result: task.result,
    errorMessage: task.error_message,
    updatedAt: task.updated_at
  };
}

export function parseTaskResult(result) {
  if (!result) {
    return null;
  }

  if (typeof result === "object") {
    return result;
  }

  try {
    return JSON.parse(result);
  } catch {
    return null;
  }
}
