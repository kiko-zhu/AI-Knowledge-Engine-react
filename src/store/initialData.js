export const initialTasks = [
  { id: 1, name: "招标文件-智能制造园区.pdf", type: "PDF", kb: "企业资料库", status: "success", progress: 100, pages: 32, createdAt: "14:10", chunks: 84 },
  { id: 2, name: "合同模板-采购.docx", type: "DOCX", kb: "合同知识库", status: "success", progress: 100, pages: 12, createdAt: "13:42", chunks: 38 },
  { id: 3, name: "产品手册-2026.xlsx", type: "XLSX", kb: "产品知识库", status: "failed", progress: 71, pages: 8, createdAt: "12:35", chunks: 0 },
  { id: 4, name: "财务报表-Q1.pdf", type: "PDF", kb: "企业资料库", status: "success", progress: 100, pages: 19, createdAt: "11:28", chunks: 56 },
  { id: 5, name: "员工手册.pdf", type: "PDF", kb: "制度知识库", status: "queued", progress: 0, pages: 24, createdAt: "10:46", chunks: 0 }
];

export const initialBases = [
  { id: 1, name: "企业资料库", desc: "内部制度、财务和项目材料", docs: 42, chunks: 1280, enabled: true },
  { id: 2, name: "合同知识库", desc: "采购、销售和法务模板", docs: 18, chunks: 514, enabled: true },
  { id: 3, name: "产品知识库", desc: "产品手册、FAQ、培训资料", docs: 27, chunks: 802, enabled: false },
  { id: 4, name: "制度知识库", desc: "员工手册、流程规范、公告", docs: 13, chunks: 306, enabled: true }
];

export const initialModels = [
  { id: 1, name: "Kiko Parse Pro", provider: "Kiko AI", role: "文档解析", enabled: true, temperature: 0.2 },
  { id: 2, name: "Qwen Long Context", provider: "DashScope", role: "长文理解", enabled: true, temperature: 0.4 },
  { id: 3, name: "Embedding-BGE", provider: "本地服务", role: "向量化", enabled: true, temperature: 0.1 }
];

export const initialAppConfig = {
  name: "企业资料问答助手",
  base: "企业资料库",
  tone: "严谨",
  welcome: "你好，我可以基于企业资料库回答制度、合同和项目问题。"
};

export const initialReleaseState = {
  published: false,
  publishedAt: ""
};
