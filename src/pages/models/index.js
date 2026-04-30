import React, { useState } from "react";
import { Play, Plus } from "lucide-react";
import { useStores } from "@/store";

function Models() {
  const { models, setModels, setNotice } = useStores();
  const [prompt, setPrompt] = useState("解析这份合同的关键条款");
  const [result, setResult] = useState("");

  function addModel() {
    setModels((items) => [
      ...items,
      { id: Date.now(), name: `自定义模型 ${items.length + 1}`, provider: "自定义", role: "备用", enabled: false, temperature: 0.3 }
    ]);
  }

  return (
    <>
      <div className="pageHead">
        <div>
          <h1>模型管理</h1>
          <p>启停解析模型、调整温度，并进行前端联调测试。</p>
        </div>
        <button className="primaryBtn" type="button" onClick={addModel}><Plus size={17} />新增模型</button>
      </div>
      <section className="workGrid">
        <div className="panel">
          <div className="modelList">
            {models.map((model) => (
              <article className="modelItem" key={model.id}>
                <div>
                  <h3>{model.name}</h3>
                  <p>{model.provider} / {model.role}</p>
                </div>
                <label>温度<input type="range" min="0" max="1" step="0.1" value={model.temperature} onChange={(event) => setModels((items) => items.map((item) => item.id === model.id ? { ...item, temperature: Number(event.target.value) } : item))} /></label>
                <label className="switch">
                  <input type="checkbox" checked={model.enabled} onChange={() => setModels((items) => items.map((item) => item.id === model.id ? { ...item, enabled: !item.enabled } : item))} />
                  <span />
                </label>
              </article>
            ))}
          </div>
        </div>
        <div className="panel sideForm">
          <h2>测试调用</h2>
          <textarea value={prompt} onChange={(event) => setPrompt(event.target.value)} />
          <button className="primaryBtn" type="button" onClick={() => { setResult(`已使用启用模型生成测试响应：${prompt}`); setNotice("测试调用完成"); }}><Play size={17} />运行测试</button>
          {result && <div className="testResult">{result}</div>}
        </div>
      </section>
    </>
  );
}

export default Models;
