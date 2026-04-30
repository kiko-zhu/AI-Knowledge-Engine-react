import React from "react";
import { ExternalLink, Send } from "lucide-react";
import { Link } from "react-router-dom";
import { useStores } from "@/store";

function Release() {
  const { appConfig, releaseState, setNotice, setReleaseState } = useStores();

  function handlePublish() {
    setReleaseState({
      published: true,
      publishedAt: new Date().toLocaleString("zh-CN", { hour12: false })
    });
    setNotice("应用已发布");
  }

  return (
    <>
      <div className="pageHead">
        <div>
          <h1>应用发布</h1>
          <p>检查配置后发布应用，发布状态保留在当前浏览器。</p>
        </div>
        <button
          className="primaryBtn"
          type="button"
          onClick={handlePublish}
        >
          <Send size={17} />发布应用
        </button>
      </div>

      <div className="releaseLayout">
        <section className="panel releaseBox">
          <h2>{appConfig.name}</h2>
          <p>知识库：{appConfig.base}</p>
          <p>回答风格：{appConfig.tone}</p>
          <p>欢迎语：{appConfig.welcome}</p>
          {releaseState?.publishedAt ? <p>发布时间：{releaseState.publishedAt}</p> : null}
          <span className={`badge ${releaseState?.published ? "success" : "queued"}`}>{releaseState?.published ? "已发布" : "待发布"}</span>
        </section>

        <section className="panel releasePreview">
          <div className="panelHead">
            <h2>对外入口</h2>
          </div>
          <p>发布后，这个应用会通过固定路由对外提供问答服务，和测试页使用同一套知识库与回答风格。</p>
          <div className="releaseLinkBox">
            <code>/app</code>
            <Link className={`ghostBtn${releaseState?.published ? "" : " disabledLink"}`} to={releaseState?.published ? "/app" : "/release"}>
              <ExternalLink size={16} />打开应用
            </Link>
          </div>
          <div className="releaseSummary">
            <div className="detailItem">
              <span>应用名称</span>
              <strong>{appConfig.name}</strong>
            </div>
            <div className="detailItem">
              <span>默认知识库</span>
              <strong>{appConfig.base}</strong>
            </div>
            <div className="detailItem detailWide">
              <span>欢迎语预览</span>
              <strong>{appConfig.welcome}</strong>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

export default Release;
