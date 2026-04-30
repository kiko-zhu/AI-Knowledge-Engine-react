import React from "react";
import { Navigate } from "react-router-dom";
import QaWorkbench from "@/component/QaWorkbench";
import { useStores } from "@/store";

function PublicQaPage() {
  const { appConfig, releaseState } = useStores();

  if (!releaseState?.published) {
    return <Navigate to="/release" replace />;
  }

  return (
    <div className="publicQaShell">
      <div className="publicQaHero">
        <div className="publicQaIntro">
          <span className="publicBadge">已发布应用</span>
          <h1>{appConfig.name}</h1>
          <p>{appConfig.welcome}</p>
        </div>
      </div>
      <div className="publicQaBody">
        <QaWorkbench
          appConfig={appConfig}
          title="知识库问答"
          description="这是面向最终使用者的问答入口，配置直接继承当前已发布应用。"
          publicMode
          showTopK={false}
        />
      </div>
    </div>
  );
}

export default PublicQaPage;
