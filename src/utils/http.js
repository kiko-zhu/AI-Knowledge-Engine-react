const API_BASE = import.meta.env.VITE_API_BASE || "/api";

export async function request(path, options = {}) {
  const isFormData = options.body instanceof FormData;
  const response = await fetch(`${API_BASE}${path}`, {
    headers: isFormData
      ? { ...options.headers }
      : {
          "Content-Type": "application/json",
          ...options.headers
        },
    ...options
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json();
}

export const dashboardApi = {
  getOverview: () => request("/dashboard"),
  getTrend: () => request("/dashboard/trend")
};

export const tasksApi = {
  uploadFile: (file) => {
    const formData = new FormData();
    formData.append("file", file);

    return request("/upload", {
      method: "POST",
      body: formData
    });
  },
  createTask: (payload) =>
    request("/tasks", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  getManagedDocuments: ({ kbId = "", keyword = "", page = 1, pageSize = 20 } = {}) => {
    const params = new URLSearchParams();
    if (kbId) params.set("kb_id", kbId);
    if (keyword) params.set("keyword", keyword);
    params.set("page", String(page));
    params.set("page_size", String(pageSize));
    return request(`/documents/managed?${params.toString()}`);
  },
  deleteTask: (taskId) =>
    request(`/tasks/${encodeURIComponent(taskId)}`, {
      method: "DELETE"
    }),
  getTask: (taskId) => request(`/tasks/${encodeURIComponent(taskId)}`),
  getTasks: () => request("/tasks"),
  getChunks: (taskId, page = 1, pageSize = 10) =>
    request(`/tasks/${encodeURIComponent(taskId)}/chunks?page=${page}&page_size=${pageSize}`),
  getSummary: (taskId) => request(`/tasks/${encodeURIComponent(taskId)}/summary`),
  regenerateSummary: (taskId) =>
    request(`/tasks/${encodeURIComponent(taskId)}/summary/regenerate`, {
      method: "POST"
    }),
  getKnowledgeCards: (taskId) => request(`/tasks/${encodeURIComponent(taskId)}/knowledge-cards`),
  regenerateKnowledgeCards: (taskId) =>
    request(`/tasks/${encodeURIComponent(taskId)}/knowledge-cards/regenerate`, {
      method: "POST"
    }),
  startQueue: () =>
    request("/tasks/start-queue", {
      method: "POST"
    }),
  stopQueue: () =>
    request("/tasks/stop-queue", {
      method: "POST"
    }),
  getQueueStatus: () => request("/tasks/queue-status"),
  runTask: (taskId) =>
    request(`/tasks/run?task_id=${encodeURIComponent(taskId)}`, {
      method: "PUT"
    })
};

export const knowledgeBaseApi = {
  getAll: () => request("/kbs"),
  getStats: () => request("/kbs/stats"),
  getDocuments: (kbId, page = 1, pageSize = 20) =>
    request(`/kbs/${encodeURIComponent(kbId)}/documents?page=${page}&page_size=${pageSize}`),
  getChunks: (kbId, page = 1, pageSize = 20) =>
    request(`/kbs/${encodeURIComponent(kbId)}/chunks?page=${page}&page_size=${pageSize}`),
  create: (payload) =>
    request("/kbs", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  updateEnabled: (kbId, enabled) =>
    request(`/kbs/${encodeURIComponent(kbId)}/enabled`, {
      method: "PUT",
      body: JSON.stringify({ enabled })
    })
};

export const qaApi = {
  ask: (payload) =>
    request("/qa", {
      method: "POST",
      body: JSON.stringify(payload)
    })
};

export const conversationsApi = {
  create: (payload) =>
    request("/conversations", {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  list: () => request("/conversations"),
  getMessages: (conversationId) => request(`/conversations/${encodeURIComponent(conversationId)}/messages`),
  sendMessage: (conversationId, payload) =>
    request(`/conversations/${encodeURIComponent(conversationId)}/messages`, {
      method: "POST",
      body: JSON.stringify(payload)
    })
};

export const evaluationApi = {
  submitFeedback: (messageId, payload) =>
    request(`/messages/${encodeURIComponent(messageId)}/feedback`, {
      method: "POST",
      body: JSON.stringify(payload)
    }),
  getMetrics: () => request("/evaluation/metrics")
};
