import {
  CloudUpload,
  Database,
  FileText,
  Gauge,
  LayoutGrid,
  List,
  MessageSquare,
  BarChart3,
  Settings
} from "lucide-react";

export const navGroups = [
  { label: "AI 工作台", items: [{ path: "/", label: "概览仪表板", icon: Gauge }] },
  {
    label: "解析中心",
    items: [
      { path: "/documents", label: "文档中心", icon: FileText },
      { path: "/knowledge", label: "知识库", icon: List },
      { path: "/management", label: "文档管理", icon: Database }
    ]
  },
  {
    label: "应用工厂",
    items: [
      { path: "/designer", label: "应用设计", icon: LayoutGrid },
      { path: "/qa", label: "问答测试", icon: MessageSquare },
      { path: "/release", label: "应用发布", icon: CloudUpload }
    ]
  },
  {
    label: "系统",
    items: [
      { path: "/evaluation", label: "评估分析", icon: BarChart3 },
      { path: "/models", label: "模型管理", icon: Settings }
    ]
  }
];

export function getRouteTitle(pathname) {
  return navGroups
    .flatMap((group) => group.items)
    .find((item) => item.path === pathname)?.label || "概览仪表板";
}
