import React, { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Languages,
  Palette
} from "lucide-react";
import { useStores } from "@/store";
import { getRouteTitle, navGroups } from "./menu";

const themeOptions = [
  { key: "amber", label: "暖金版" },
  { key: "blue", label: "清蓝版" },
  { key: "green", label: "青绿版" }
];

function Sidebar() {
  const { collapsed, setCollapsed } = useStores();
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <aside className={`sidebar${collapsed ? " collapsed" : ""}`}>
      <div className="brand">
        <button className="brandMark" type="button" onClick={() => navigate("/")} aria-label="返回首页">
          <span />
        </button>
        {!collapsed && (
          <div className="brandText">
            <span className="brandName">雪·知识引擎</span>
            <span className="brandSub">AI Knowledge Engine</span>
          </div>
        )}
      </div>

      <nav className="nav">
        {navGroups.map((group) => (
          <section className="navGroup" key={group.label}>
            {!collapsed && <h2>{group.label}</h2>}
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = location.pathname === item.path;
              return (
                <Link
                  className={`navItem${active ? " active" : ""}`}
                  key={item.path}
                  to={item.path}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              );
            })}
          </section>
        ))}
      </nav>

      <button type="button" className="collapse" onClick={() => setCollapsed((next) => !next)}>
        {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        {!collapsed && <span>收起</span>}
      </button>
    </aside>
  );
}

function Header() {
  const { language, notice, setLanguage, setNotice, uiTheme, setUiTheme } = useStores();
  const location = useLocation();
  const [openTheme, setOpenTheme] = useState(false);
  const [openLang, setOpenLang] = useState(false);
  const [openUser, setOpenUser] = useState(false);
  const title = getRouteTitle(location.pathname);

  return (
    <header className="topbar">
      <div className="breadcrumb">
        <span>首页</span>
        <span className="slash">/</span>
        <strong>{title}</strong>
      </div>
      <div className="topActions">
        {notice && <span className="notice">{notice}</span>}
        <div className="menuWrap">
          <button type="button" className="pill themePill" onClick={() => setOpenTheme((next) => !next)}>
            <Palette size={16} />
            <span>{themeOptions.find((item) => item.key === uiTheme)?.label || "主题"}</span>
            <ChevronDown size={15} />
          </button>
          {openTheme && (
            <div className="dropdown">
              {themeOptions.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`themeMenuItem${uiTheme === item.key ? " active" : ""}`}
                  onClick={() => {
                    setUiTheme(item.key);
                    setOpenTheme(false);
                    setNotice(`已切换到${item.label}`);
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="menuWrap">
          <button type="button" className="pill" onClick={() => setOpenLang((next) => !next)}>
            <Languages size={16} />
            <span>{language}</span>
            <ChevronDown size={15} />
          </button>
          {openLang && (
            <div className="dropdown">
              {["简体中文", "English"].map((item) => (
                <button key={item} type="button" onClick={() => { setLanguage(item); setOpenLang(false); }}>{item}</button>
              ))}
            </div>
          )}
        </div>
        <div className="menuWrap">
          <button type="button" className="userMenu" onClick={() => setOpenUser((next) => !next)}>
            <span className="avatar">A</span>
            <strong>admin</strong>
            <ChevronDown size={15} />
          </button>
          {openUser && (
            <div className="dropdown userDrop">
              <button type="button" onClick={() => setOpenUser(false)}>账号设置</button>
              <button type="button" onClick={() => setOpenUser(false)}>退出登录</button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function GeekLayout() {
  const { collapsed, uiTheme } = useStores();

  return (
    <div className={`appShell${collapsed ? " navCollapsed" : ""}`} data-theme={uiTheme}>
      <Sidebar />
      <main className="main">
        <Header />
        <div className="content">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default GeekLayout;
