import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { navigation } from "../config/navigation";
import { Button } from "../components/ui/Button";
import ToastAlert from "../components/Toast";

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(
    () => window.matchMedia("(max-width: 768px)").matches,
  );
  const [dark, setDark] = useState(false);
  const [language, setLanguage] = useState("EN");

  return (
    <div
      className={`sph-shell${dark ? " sph-dark" : ""}${collapsed ? " sidebar-collapsed" : ""}`}
    >
      <a className="ui-skip" href="#workspace-content">
        Skip to content
      </a>
      <aside className="sph-sidebar" id="workspace-navigation">
        <div className="sph-brand">
          <div className="sph-logo-mark">M</div>
          <div>
            <div className="sph-brand-title">System Request</div>
            <div className="sph-brand-sub">Maka Logistic</div>
          </div>
        </div>
        <nav className="sph-nav-wrap" aria-label="Workspace navigation">
          {navigation.map((group) => (
            <details key={group.label} open>
              <summary className="sph-nav-label">{group.label}</summary>
              {group.children.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `sph-nav-item${isActive ? " active" : ""}`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </details>
          ))}
        </nav>
      </aside>
      <div className="sph-main">
        <header className="sph-topbar">
          <div className="sph-controls">
            <Button
              variant="outline"
              aria-label="Toggle navigation"
              aria-controls="workspace-navigation"
              aria-expanded={!collapsed}
              onClick={() => setCollapsed(!collapsed)}
            >
              ?
            </Button>
            <span className="sph-breadcrumb">Workspace / System Request</span>
          </div>
          <div className="sph-controls">
            <Button variant="ghost" onClick={() => setDark(!dark)}>
              {dark ? "Light" : "Dark"}
            </Button>
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option>EN</option>
              <option>ID</option>
            </select>
          </div>
        </header>
        <main className="sph-content" id="workspace-content">
          <Outlet context={{ language }} />
        </main>
      </div>
      <ToastAlert />
    </div>
  );
}
