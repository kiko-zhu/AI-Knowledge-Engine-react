import React from "react";
import { Sparkles } from "lucide-react";
import { useStores } from "@/store";

const themeOptions = [
  { key: "amber", label: "暖金版", description: "偏专业、温和、强调重点。", preview: "amber" },
  { key: "blue", label: "清蓝版", description: "偏理性、清爽、适合长时间使用。", preview: "blue" },
  { key: "green", label: "青绿版", description: "偏轻盈、柔和、适合知识工作台。", preview: "green" }
];

function ThemesPage() {
  const { uiTheme, setUiTheme, setNotice } = useStores();

  return (
    <>
      <div className="pageHead">
        <div>
          <h1>主题风格</h1>
          <p>主题切换作用于整个工作台，包括导航、问答、卡片和主要交互控件。</p>
        </div>
      </div>

      <section className="panel themeSettingsPanel">
        <div className="themePanelIntro">
          <Sparkles size={16} />
          <span>选择一套全局主题，用于统一工作台视觉风格。</span>
        </div>
        <div className="themeSettingsGrid">
          {themeOptions.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`qaThemeOption themeSettingsOption${uiTheme === item.key ? " active" : ""}`}
              onClick={() => {
                setUiTheme(item.key);
                setNotice(`已切换到${item.label}`);
              }}
            >
              <span className={`qaThemePreview ${item.preview}`} />
              <strong>{item.label}</strong>
              <span className="themeOptionDesc">{item.description}</span>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

export default ThemesPage;
