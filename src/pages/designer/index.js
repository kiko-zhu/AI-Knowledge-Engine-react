import React from "react";
import { useStores } from "@/store";

function Designer() {
  const { appConfig, bases, setAppConfig } = useStores();

  return (
    <>
      <div className="pageHead">
        <div>
          <h1>应用设计</h1>
          <p>配置一个可发布的问答应用，包括名称、知识库范围和回答风格。</p>
        </div>
      </div>
      <section className="panel formPanel">
        <label>应用名称<input value={appConfig.name} onChange={(event) => setAppConfig({ ...appConfig, name: event.target.value })} /></label>
        <label>绑定知识库<select value={appConfig.base} onChange={(event) => setAppConfig({ ...appConfig, base: event.target.value })}>{bases.map((base) => <option key={base.id}>{base.name}</option>)}</select></label>
        <label>回答风格<select value={appConfig.tone} onChange={(event) => setAppConfig({ ...appConfig, tone: event.target.value })}><option>严谨</option><option>简洁</option><option>客服</option></select></label>
        <label>欢迎语<textarea value={appConfig.welcome} onChange={(event) => setAppConfig({ ...appConfig, welcome: event.target.value })} /></label>
      </section>
    </>
  );
}

export default Designer;
