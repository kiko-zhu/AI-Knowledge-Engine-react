import React, { createContext, useContext, useEffect, useState } from "react";
import { useStoredState } from "@/utils/storage";
import { createTaskFromFile } from "@/utils/task";
import {
  initialAppConfig,
  initialBases,
  initialModels,
  initialReleaseState,
  initialTasks
} from "./initialData";

const AppStoreContext = createContext(null);

export function AppStoreProvider({ children }) {
  const [language, setLanguage] = useStoredState("kiko-language", "简体中文");
  const [collapsed, setCollapsed] = useStoredState("kiko-sidebar", false);
  const [uiTheme, setUiTheme] = useStoredState("kiko-ui-theme", "amber");
  const [tasks, setTasks] = useStoredState("kiko-tasks", initialTasks);
  const [bases, setBases] = useStoredState("kiko-bases", initialBases);
  const [models, setModels] = useStoredState("kiko-models", initialModels);
  const [appConfig, setAppConfig] = useStoredState("kiko-app-config", initialAppConfig);
  const [releaseState, setReleaseState] = useStoredState("kiko-release-state", initialReleaseState);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 2200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function addTask(file, kb) {
    setTasks((items) => [createTaskFromFile(file, kb), ...items]);
    setNotice("文档已加入队列");
  }

  function runQueue() {
    const next = tasks.find((task) => task.status === "queued" || task.status === "failed");
    if (!next) {
      setNotice("没有待解析任务");
      return;
    }

    setTasks((items) => items.map((task) => (
      task.id === next.id ? { ...task, status: "parsing", progress: 35 } : task
    )));
    setNotice("解析任务已启动");

    window.setTimeout(() => {
      setTasks((items) => items.map((task) => (
        task.id === next.id
          ? { ...task, status: "success", progress: 100, chunks: Math.max(6, task.pages * 3) }
          : task
      )));
      setBases((items) => items.map((base) => (
        base.name === next.kb
          ? { ...base, docs: base.docs + 1, chunks: base.chunks + Math.max(6, next.pages * 3) }
          : base
      )));
    }, 1200);
  }

  function retryTask(id) {
    setTasks((items) => items.map((task) => (
      task.id === id ? { ...task, status: "queued", progress: 0 } : task
    )));
    setNotice("任务已重新排队");
  }

  function removeTask(id) {
    setTasks((items) => items.filter((task) => task.id !== id));
    setNotice("任务已删除");
  }

  const store = {
    appConfig,
    bases,
    collapsed,
    language,
    models,
    notice,
    releaseState,
    tasks,
    uiTheme,
    addTask,
    removeTask,
    retryTask,
    runQueue,
    setAppConfig,
    setBases,
    setCollapsed,
    setLanguage,
    setModels,
    setNotice,
    setReleaseState,
    setTasks,
    setUiTheme
  };

  return <AppStoreContext.Provider value={store}>{children}</AppStoreContext.Provider>;
}

export function useStores() {
  const store = useContext(AppStoreContext);
  if (!store) {
    throw new Error("useStores must be used inside AppStoreProvider");
  }
  return store;
}
