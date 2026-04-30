import React from "react";
import QaWorkbench from "@/component/QaWorkbench";
import { useStores } from "@/store";

function QaPage() {
  const { appConfig, setNotice } = useStores();

  return (
    <QaWorkbench
      appConfig={appConfig}
      setNotice={setNotice}
      title="问答测试"
      description="直接调用问答链路，并继承应用设计里的知识库、回答风格和欢迎语，用于验证完整问答体验。"
    />
  );
}

export default QaPage;
