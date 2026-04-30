import React from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
import {
  Dashboard,
  Designer,
  Documents,
  EvaluationPage,
  GeekLayout,
  Knowledge,
  KnowledgeChunks,
  KnowledgeDocuments,
  Management,
  Models,
  PublicQaPage,
  QaPage,
  Release,
  TaskChunks,
  ThemesPage
} from "@/pages";
import { AppStoreProvider } from "@/store";

function App() {
  return (
    <AppStoreProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/app" element={<PublicQaPage />} />
          <Route path="/tasks/:taskId/chunks" element={<TaskChunks />} />
          <Route path="/knowledge/:kbId/documents" element={<KnowledgeDocuments />} />
          <Route path="/knowledge/:kbId/chunks" element={<KnowledgeChunks />} />
          <Route path="/" element={<GeekLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="documents" element={<Documents />} />
            <Route path="knowledge" element={<Knowledge />} />
            <Route path="management" element={<Management />} />
            <Route path="designer" element={<Designer />} />
            <Route path="qa" element={<QaPage />} />
            <Route path="release" element={<Release />} />
            <Route path="evaluation" element={<EvaluationPage />} />
            <Route path="themes" element={<ThemesPage />} />
            <Route path="models" element={<Models />} />
            <Route path="*" element={<Dashboard />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppStoreProvider>
  );
}

export default App;
